// Todo lo que hace falta para un plano: el fondo en 3D (imagen + mapa de profundidad), la proyección para colocar
// muñecos y objetos sobre él, movimientos de cámara con intención, transiciones limpias y ambiente.
import React, { createContext, useContext } from "react";
import * as THREE from "three";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Etalonaje, LienzoCine, Toma, V3, aPantalla, camaraDe, respirar, suave } from "./cine";
import { CuadroParallax, EncuadreCuadro, tomaCuadro } from "./parallax";
import { useTema } from "./tema";

export const ASPECTO = 1536 / 2752; // los fondos son 9:16
export const RELIEVE = 0.16; // relieve equilibrado para evitar estiramiento en bordes
const SEGMENTOS = 200;

export const CURVA_CAMARA = Easing.bezier(0.65, 0, 0.35, 1);

// ---------------------------------------------------------------- movimientos de cámara con intención
export const camaraEstatica =
  (x = 0.5, y = 0.5, zoom = 1.03, giro = 0) =>
  (): EncuadreCuadro => ({ x, y, zoom, giro });

export const camaraPushIn =
  (dur: number, desdeZoom = 1.02, hastaZoom = 1.1, x = 0.5, y = 0.48) =>
  (f: number): EncuadreCuadro => {
    const t = suave(f, 0, Math.max(1, dur), CURVA_CAMARA);
    return { x, y, zoom: desdeZoom + (hastaZoom - desdeZoom) * t };
  };

export const camaraPullOut =
  (dur: number, desdeZoom = 1.1, hastaZoom = 1.02, x = 0.5, y = 0.48) =>
  (f: number): EncuadreCuadro => {
    const t = suave(f, 0, Math.max(1, dur), CURVA_CAMARA);
    return { x, y, zoom: desdeZoom + (hastaZoom - desdeZoom) * t };
  };

export const camaraPan =
  (dur: number, desdeX = 0.46, hastaX = 0.54, y = 0.5, zoom = 1.08) =>
  (f: number): EncuadreCuadro => {
    const t = suave(f, 0, Math.max(1, dur), CURVA_CAMARA);
    return { x: desdeX + (hastaX - desdeX) * t, y, zoom };
  };

export const camaraTilt =
  (dur: number, desdeY = 0.46, hastaY = 0.54, x = 0.5, zoom = 1.08) =>
  (f: number): EncuadreCuadro => {
    const t = suave(f, 0, Math.max(1, dur), CURVA_CAMARA);
    return { x, y: desdeY + (hastaY - desdeY) * t, zoom };
  };

export const camaraDollyParallax =
  (dur: number, opts?: { x0?: number; x1?: number; y0?: number; y1?: number; z0?: number; z1?: number }) =>
  (f: number): EncuadreCuadro => {
    const t = suave(f, 0, Math.max(1, dur), CURVA_CAMARA);
    const { x0 = 0.48, x1 = 0.52, y0 = 0.48, y1 = 0.5, z0 = 1.03, z1 = 1.09 } = opts ?? {};
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, zoom: z0 + (z1 - z0) * t };
  };

// ---------------------------------------------------------------- fondos cargados
export type Fondos = Record<string, { mapa: THREE.Texture; prof: THREE.Texture }>;
const FondosCtx = createContext<Fondos>({});
export const FondosProvider = FondosCtx.Provider;
export const useFondo = (nombre: string) => {
  const f = useContext(FondosCtx)[nombre];
  if (!f) throw new Error(`Falta el fondo «${nombre}»`);
  return f;
};

// ---------------------------------------------------------------- de la imagen a la pantalla
const puntoCuadro = (u: number, v: number, d: number, toma0: Toma, relieve = RELIEVE): V3 => {
  const c = new THREE.Vector3(...toma0.pos);
  const p0 = new THREE.Vector3((u - 0.5) * ASPECTO, 0.5 - v, 0);
  const z = d * relieve;
  return p0.sub(c).multiplyScalar((c.z - z) / c.z).add(c).toArray() as V3;
};

export type Proyeccion = (u: number, v: number, d: number) => { x: number; y: number; px: number };

export const useProyeccion = (encuadre: (f: number) => EncuadreCuadro, mano = 0, relieve = RELIEVE): Proyeccion => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const toma0 = tomaCuadro(encuadre(0), ASPECTO, width / height);
  const tomaBase = tomaCuadro(encuadre(f), ASPECTO, width / height);
  const toma = mano > 0 ? respirar(tomaBase, f, mano) : tomaBase;
  const cam = camaraDe(toma, width / height);
  return (u, v, d) => {
    const a = aPantalla(puntoCuadro(u, v, d, toma0, relieve), cam, width, height);
    const b = aPantalla(puntoCuadro(u, v - 0.05, d, toma0, relieve), cam, width, height);
    return { x: a.x, y: a.y, px: (a.y - b.y) / 0.05 };
  };
};

/** Escala de un muñeco de `alto` (en unidades de alto de la imagen) con los pies en el punto proyectado. */
export const escalaMuneco = (p: { px: number }, alto: number) => (p.px * alto) / 430;

export const Fondo: React.FC<{
  nombre: string;
  encuadre: (f: number) => EncuadreCuadro;
  bloom?: number;
  desenfoque?: number;
  relieve?: number;
  etalonaje?: Etalonaje;
}> = ({ nombre, encuadre, bloom = 0.25, desenfoque = 0, relieve = RELIEVE, etalonaje }) => {
  const { mapa, prof } = useFondo(nombre);
  const tema = useTema();
  const filtro = [
    desenfoque ? `blur(${desenfoque}px)` : "",
    tema.escalaGrises ? "grayscale(1) contrast(1.2) brightness(1.08)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: tema.fondo }}>
      <AbsoluteFill style={{ filter: filtro || undefined }}>
        <LienzoCine etalonaje={etalonaje ?? tema.etalonaje} revelado="ninguno" dof={0} bloom={bloom} umbral={0.82} fondo={tema.fondo}>
          <CuadroParallax mapa={mapa} prof={prof} aspecto={ASPECTO} encuadre={encuadre} relieve={relieve} segmentos={SEGMENTOS} />
        </LienzoCine>
      </AbsoluteFill>
      {tema.textura === "libreta" && (
        <>
          <AbsoluteFill
            style={{
              pointerEvents: "none",
              mixBlendMode: "multiply",
              opacity: 0.5,
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0px, transparent 54px, rgba(70,115,190,0.22) 54px, rgba(70,115,190,0.22) 56px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 82,
              top: 0,
              bottom: 0,
              width: 3,
              backgroundColor: "rgba(215, 65, 65, 0.25)",
              mixBlendMode: "multiply",
              pointerEvents: "none",
            }}
          />
        </>
      )}
      {tema.textura === "grilla" && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: 0.14,
            backgroundImage:
              "linear-gradient(to right, rgba(56,189,248,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.25) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
      )}
      {tema.textura === "scanlines" && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            opacity: 0.18,
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, rgba(0,0,0,0.45) 3px, rgba(0,0,0,0.45) 6px)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- transiciones limpias
export type Transicion = "corte" | "whip" | "slide" | "fundido" | "cortinilla" | "glitch" | "nada" | "barrido";
export const SOLAPE = 4; // medio solape de transición en fotogramas

const normalizarTransicion = (t: Transicion): "corte" | "whip" | "slide" | "fundido" | "cortinilla" | "glitch" => {
  if (t === "nada") return "corte";
  if (t === "barrido") return "whip";
  return t;
};

export const Transiciones: React.FC<{
  id: string;
  dur: number;
  entrada: Transicion;
  salida: Transicion;
  enfasisFrames?: number[];
  children: React.ReactNode;
}> = ({ id, dur, entrada, salida, enfasisFrames, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tema = useTema();
  const ent = normalizarTransicion(entrada);
  const sal = normalizarTransicion(salida);
  const O = SOLAPE;

  // Transición lateral limpia (whip o slide), sin zoom mareante ni blur excesivo
  const saleLat = sal === "whip" || sal === "slide" ? suave(f, dur - 2 * O, dur, Easing.in(Easing.cubic)) : 0;
  const entraLat = ent === "whip" || ent === "slide" ? 1 - suave(f, 0, 2 * O, Easing.out(Easing.cubic)) : 0;
  const esWhip = (saleLat > 0 && sal === "whip") || (entraLat > 0 && ent === "whip");

  const desp = saleLat * -180 + entraLat * 180;
  const blur = esWhip ? Math.max(saleLat, entraLat) * 16 : 0;
  const escalaBase = esWhip || saleLat > 0 || entraLat > 0 ? 1.06 : 1;

  // Fundido suave
  let opacidad = 1;
  if (ent === "whip" || ent === "slide") {
    opacidad = f >= O ? 1 : 0;
  } else if (ent === "fundido") {
    opacidad = suave(f, 0, 2 * O + 2);
  }
  if (sal === "fundido") {
    opacidad = Math.min(opacidad, 1 - suave(f, dur - (2 * O + 2), dur));
  }

  // Cortinilla limpia
  const progresoCortinilla = ent === "cortinilla" ? suave(f, 0, 10, Easing.out(Easing.cubic)) : 1;
  const clipPath = ent === "cortinilla" && progresoCortinilla < 1 ? `inset(0 ${(1 - progresoCortinilla) * 100}% 0 0)` : undefined;

  // Glitch breve (solo primeros 6 fotogramas si se elige explícitamente)
  const enGlitch = ent === "glitch" && f < 6;
  const glitchDesp = enGlitch ? Math.sin(f * 13.7) * 18 : 0;

  // Énfasis con spring suave en palabras clave explícitas (sustituye al viejo ACERCON brusco)
  let escalaEnfasis = 1;
  if (enfasisFrames && enfasisFrames.length > 0) {
    for (const fKey of enfasisFrames) {
      if (f >= fKey && f < fKey + 18) {
        const s = spring({ frame: f - fKey, fps, config: { damping: 14, stiffness: 220, mass: 0.7 } });
        const vuelta = interpolate(f - fKey, [8, 18], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        escalaEnfasis = Math.max(escalaEnfasis, 1 + 0.045 * s * vuelta);
      }
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: ent === "fundido" || sal === "fundido" ? tema.fondo : undefined }}>
      <AbsoluteFill style={{ opacity: opacidad, clipPath, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
        {blur > 0.5 && (
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id={id} x="-10%" y="0" width="120%" height="100%">
              <feGaussianBlur stdDeviation={`${blur} 0`} edgeMode="duplicate" />
            </filter>
          </svg>
        )}
        <AbsoluteFill style={{ transform: `translateX(${desp + glitchDesp}px) scale(${escalaBase})` }}>
          <AbsoluteFill style={{ transform: escalaEnfasis !== 1 ? `scale(${escalaEnfasis})` : undefined, transformOrigin: "50% 45%" }}>
            {children}
          </AbsoluteFill>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- ambiente que se mueve
/** Copos, polvo o chispas que caen (o suben con velocidad negativa). Deterministas. */
export const Copos: React.FC<{ n: number; velocidad: number; color: string; tam: number }> = ({ n, velocidad, color, tam }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {Array.from({ length: n }, (_, i) => {
          const s = Math.sin(i * 12.9898) * 43758.5453;
          const a = s - Math.floor(s);
          const b = Math.abs((Math.sin(i * 78.233) * 12345.678) % 1);
          const prof = 0.4 + a * 0.6;
          const y = ((((b * height + f * velocidad * prof * 3) % (height + 40)) + height + 40) % (height + 40)) - 20;
          const x = (a * width + Math.sin(f * 0.04 + i) * 18 * prof + width) % width;
          return <circle key={i} cx={x} cy={y} r={tam * prof} fill={color} opacity={0.35 + prof * 0.45} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Bancos de niebla o vaho que pasan despacio. */
export const Niebla: React.FC<{ y: number; opacidad: number; color?: string }> = ({ y, opacidad, color = "170,180,230" }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: -900 + ((f * (1.2 + i * 0.5) + i * 520) % 2000),
            top: y + i * 120 - 80,
            width: 1300,
            height: 300,
            borderRadius: "50%",
            background: `radial-gradient(ellipse at center, rgba(${color},0.55), rgba(${color},0) 70%)`,
            opacity: opacidad,
            filter: "blur(30px)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Halo de una luz (farola, vela, lámpara) que titila. */
export const Halo: React.FC<{ x: number; y: number; r: number; semilla: number; color?: string }> = ({ x, y, r, semilla, color = "255,200,120" }) => {
  const f = useCurrentFrame();
  const vive = 0.75 + 0.15 * Math.sin(f * 0.9 + semilla) * Math.sin(f * 0.37 + semilla * 2) + 0.1 * Math.sin(f * 2.1 + semilla);
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: 2 * r,
        height: 2 * r,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(${color},0.55), rgba(${color},0.18) 45%, rgba(${color},0) 70%)`,
        mixBlendMode: "screen",
        opacity: vive,
        pointerEvents: "none",
      }}
    />
  );
};

/** Rayitas de impacto adaptadas a la paleta del tema activo. t de 0 a 1. */
export const Impacto: React.FC<{ x: number; y: number; t: number; tam: number; color?: string }> = ({ x, y, t, tam, color }) => {
  const tema = useTema();
  if (t <= 0 || t >= 1) return null;
  const k = Easing.out(Easing.cubic)(t);
  const c1 = color ?? tema.acento;
  const c2 = tema.acento2;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
      {[-60, -20, 20, 60, 160, 200].map((g, i) => {
        const a = (g * Math.PI) / 180 - Math.PI / 2;
        const r0 = tam * (0.35 + k * 0.4);
        const r1 = r0 + tam * 0.45 * (1 - t);
        const x1 = x + Math.cos(a) * r0;
        const y1 = y + Math.sin(a) * r0;
        const x2 = x + Math.cos(a) * r1;
        const y2 = y + Math.sin(a) * r1;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tema.fondo} strokeWidth={tam * 0.11} strokeLinecap="round" opacity={0.75} />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 === 0 ? c1 : c2} strokeWidth={tam * 0.06} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

/** Líneas de velocidad radiales adaptadas al tema activo. t de 0 a 1. */
export const LineasVelocidad: React.FC<{ cx: number; cy: number; t: number; n?: number }> = ({ cx, cy, t, n = 22 }) => {
  const tema = useTema();
  if (t <= 0 || t >= 1) return null;
  const paleta = [tema.texto, tema.acento, tema.acento2];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: Math.sin(t * Math.PI) * 0.75 }}>
      <svg width="100%" height="100%">
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2 + (i % 3) * 0.07;
          const r0 = 380 + ((i * 97) % 160) + t * 60;
          const r1 = r0 + 240 + ((i * 53) % 200);
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * r0}
              y1={cy + Math.sin(a) * r0}
              x2={cx + Math.cos(a) * r1}
              y2={cy + Math.sin(a) * r1}
              stroke={paleta[i % paleta.length]}
              strokeWidth={3 + (i % 3) * 2}
              strokeLinecap="round"
              opacity={0.75}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Texto escrito EN el escenario (cartel, tiza, etiqueta), adaptado al tema activo. */
export const TextoEscena: React.FC<{
  x: number;
  y: number;
  tam: number;
  giro?: number;
  letra?: "tiza" | "cartel";
  color?: string;
  children: React.ReactNode;
  opacidad?: number;
}> = ({ x, y, tam, giro = 0, letra = "cartel", color, children, opacidad = 1 }) => {
  const tema = useTema();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${giro}deg)`,
        fontFamily: letra === "tiza" ? tema.fuenteAcento : tema.fuenteTitulo,
        fontWeight: letra === "tiza" ? 700 : 900,
        fontSize: tam,
        lineHeight: 1,
        color: color ?? (letra === "tiza" ? tema.texto : "#fcfaf2"),
        textAlign: "center",
        whiteSpace: "nowrap",
        opacity: opacidad,
        WebkitTextStroke: letra === "cartel" ? `${Math.max(3, tam * 0.09)}px #18181b` : undefined,
        paintOrder: "stroke fill",
        textShadow: letra === "tiza" ? "0 2px 10px rgba(0,0,0,0.18)" : "0 4px 14px rgba(0,0,0,0.45)",
      }}
    >
      {children}
    </div>
  );
};
