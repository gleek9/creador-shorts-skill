// Componentes visuales 2.5D orgánicos (estilo editorial / Kurzgesagt) en 3 capas reales:
// Background (AtmosferaFondo) -> Midground (sujeto protagonista 45-65% flat-shaded) -> Foreground (MarcoOrganico).
// Pensado para rendir rápido en 2D/SVG/CSS sin depender de WebGL ni caer en iconos wireframe planos.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useTema } from "./tema";

export type PaletaAtmosfera = "oceano" | "cosmos" | "celular" | "bosque" | "volcan" | "laboratorio";

export const ATMOSFERAS: Record<PaletaAtmosfera, { grad: [string, string, string]; acento: string; particula: string; marco: string }> = {
  oceano: { grad: ["#062c43", "#0b5269", "#137a8b"], acento: "#38bdf8", particula: "#bae6fd", marco: "#041c2c" },
  cosmos: { grad: ["#140c2b", "#2a1458", "#4c1d95"], acento: "#f472b6", particula: "#fde68a", marco: "#0b061a" },
  celular: { grad: ["#2b0924", "#581343", "#831843"], acento: "#fb7185", particula: "#fbcfe8", marco: "#1a0516" },
  bosque: { grad: ["#06281e", "#0d4a36", "#156f4f"], acento: "#4ade80", particula: "#fef08a", marco: "#041a13" },
  volcan: { grad: ["#270b09", "#5c1710", "#9a2713"], acento: "#fb923c", particula: "#fed7aa", marco: "#170604" },
  laboratorio: { grad: ["#0b1736", "#162d66", "#1d4ed8"], acento: "#22d3ee", particula: "#e0f2fe", marco: "#070e24" },
};

const hashDet = (i: number, k = 1) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

// ---------------------------------------------------------------- Capa 1: Background
export const AtmosferaFondo: React.FC<{
  paleta?: PaletaAtmosfera;
  colores?: [string, string, string];
  colorAcento?: string;
  particulas?: number;
  rayos?: boolean;
  desplazamientoX?: number;
}> = ({ paleta = "oceano", colores, colorAcento, particulas = 24, rayos = true, desplazamientoX = 0.5 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cfg = ATMOSFERAS[paleta];
  const [c1, c2, c3] = colores ?? cfg.grad;
  const ac = colorAcento ?? cfg.acento;
  const dx = f * desplazamientoX * 0.4;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${c1} 0%, ${c2} 52%, ${c3} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Formas ambientales desenfocadas en movimiento */}
      {[0, 1, 2].map((i) => {
        const cx = ((hashDet(i, 1) * 0.8 + 0.1) * width + Math.sin(f * 0.015 + i * 2) * 55 - dx * 0.35) | 0;
        const cy = ((hashDet(i, 2) * 0.75 + 0.12) * height + Math.cos(f * 0.012 + i) * 45) | 0;
        const tam = 460 + i * 140;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: cx - tam / 2,
              top: cy - tam / 2,
              width: tam,
              height: tam,
              borderRadius: "44% 56% 52% 48% / 48% 42% 58% 52%",
              background: `radial-gradient(circle, ${ac}44 0%, ${ac}00 72%)`,
              filter: "blur(36px)",
              transform: `rotate(${f * (0.15 + i * 0.08)}deg)`,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Rayos de luz suaves */}
      {rayos && (
        <div
          style={{
            position: "absolute",
            inset: -200,
            background: `linear-gradient(118deg, transparent 22%, rgba(255,255,255,0.07) 30%, transparent 38%, rgba(255,255,255,0.05) 54%, transparent 62%)`,
            transform: `translateX(${Math.sin(f * 0.018) * 35}px)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Partículas ascendentes deterministas */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: particulas }, (_, i) => {
          const prof = 0.35 + hashDet(i, 3) * 0.65;
          const x = ((hashDet(i, 4) * width + Math.sin(f * 0.03 + i) * 22 * prof - dx * prof) % width + width) % width;
          const y = ((((hashDet(i, 5) * height - f * (1.1 + prof * 1.4)) % (height + 60)) + height + 60) % (height + 60)) - 30;
          const r = 3 + hashDet(i, 6) * 7 * prof;
          return <circle key={i} cx={x} cy={y} r={r} fill={cfg.particula} opacity={0.18 + prof * 0.38} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Capa 3: Foreground (paralaje rápido en esquinas/bordes)
export type TipoMarcoOrganico = "celulas" | "corales" | "rocas" | "vegetacion" | "arquitectura";

export const MarcoOrganico: React.FC<{
  tipo?: TipoMarcoOrganico;
  color?: string;
  opacidad?: number;
  velocidad?: number;
}> = ({ tipo = "celulas", color = "#041c2c", opacidad = 0.88, velocidad = 1.4 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const despX = Math.sin(f * 0.025) * 18 * velocidad;
  const despY = Math.cos(f * 0.02) * 12 * velocidad;

  const forma = (esquina: 0 | 1 | 2 | 3) => {
    const flipX = esquina === 1 || esquina === 3 ? -1 : 1;
    const flipY = esquina === 2 || esquina === 3 ? -1 : 1;
    const x = esquina === 1 || esquina === 3 ? width : 0;
    const y = esquina === 2 || esquina === 3 ? height : 0;

    let d = "M 0 0 L 280 0 C 240 95, 190 120, 145 190 C 95 255, 55 240, 0 320 Z";
    if (tipo === "corales") {
      d = "M 0 0 L 290 0 C 260 65, 220 40, 210 110 C 195 170, 140 130, 130 210 C 115 280, 60 245, 0 330 Z";
    } else if (tipo === "rocas") {
      d = "M 0 0 L 310 0 L 240 110 L 165 145 L 115 245 L 0 300 Z";
    } else if (tipo === "vegetacion") {
      d = "M 0 0 L 280 0 Q 230 120 155 150 Q 120 245 0 320 Z";
    } else if (tipo === "arquitectura") {
      d = "M 0 0 L 240 0 L 240 90 L 140 90 L 140 200 L 70 200 L 70 300 L 0 300 Z";
    }

    return (
      <g
        key={esquina}
        transform={`translate(${x + despX * flipX}, ${y + despY * flipY}) scale(${flipX}, ${flipY})`}
        opacity={opacidad}
      >
        <path d={d} fill={color} />
        <path d={d} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={4} />
      </g>
    );
  };

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {forma(0)}
      {forma(1)}
      {forma(2)}
      {forma(3)}
    </svg>
  );
};

// ---------------------------------------------------------------- Pastilla de datos puntual
export const EtiquetaDato: React.FC<{
  valor: string;
  etiqueta?: string;
  desde?: number;
  x?: number;
  y?: number;
  colorFondo?: string;
  colorTexto?: string;
}> = ({ valor, etiqueta, desde = 0, x = 540, y = 260, colorFondo, colorTexto }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tema = useTema();
  const local = f - desde;
  if (local < 0) return null;
  const p = spring({ frame: local, fps, config: { damping: 14, stiffness: 240, mass: 0.7 } });
  const bg = colorFondo ?? tema.acento;
  const fg = colorTexto ?? "#09090b";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${interpolate(p, [0, 1], [0.8, 1])})`,
        opacity: interpolate(local, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        background: bg,
        color: fg,
        padding: "12px 28px",
        borderRadius: 999,
        fontFamily: tema.fuenteTitulo,
        fontWeight: 900,
        boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      <span style={{ fontSize: 44, lineHeight: 1 }}>{valor}</span>
      {etiqueta && <span style={{ fontSize: 24, fontWeight: 700, opacity: 0.85 }}>{etiqueta}</span>}
    </div>
  );
};

// ---------------------------------------------------------------- Plantilla 1: Pantalla dividida comparativa
export const PantallaDivididaComparativa: React.FC<{
  izquierda: { titulo: string; valor?: string; color: string; acento?: string; contenido?: React.ReactNode };
  derecha: { titulo: string; valor?: string; color: string; acento?: string; contenido?: React.ReactNode };
  centroTexto?: string;
  desde?: number;
}> = ({ izquierda, derecha, centroTexto = "VS", desde = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tema = useTema();
  const local = Math.max(0, f - desde);
  const p = spring({ frame: local, fps, config: { damping: 16, stiffness: 200, mass: 0.8 } });

  return (
    <AbsoluteFill>
      {/* Panel izquierdo */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "50%",
          height: "100%",
          background: izquierda.color,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "160px 36px 420px",
          boxSizing: "border-box",
          transform: `translateX(${(1 - p) * -60}px)`,
        }}
      >
        <div style={{ fontFamily: tema.fuenteTitulo, fontWeight: 900, fontSize: 44, color: "#fff", textAlign: "center" }}>{izquierda.titulo}</div>
        {izquierda.valor && (
          <div style={{ marginTop: 14, fontFamily: tema.fuenteTitulo, fontWeight: 900, fontSize: 72, color: izquierda.acento ?? "#fde047" }}>{izquierda.valor}</div>
        )}
        {izquierda.contenido && <div style={{ marginTop: 28 }}>{izquierda.contenido}</div>}
      </div>

      {/* Panel derecho */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          width: "50%",
          height: "100%",
          background: derecha.color,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "160px 36px 420px",
          boxSizing: "border-box",
          transform: `translateX(${(1 - p) * 60}px)`,
        }}
      >
        <div style={{ fontFamily: tema.fuenteTitulo, fontWeight: 900, fontSize: 44, color: "#fff", textAlign: "center" }}>{derecha.titulo}</div>
        {derecha.valor && (
          <div style={{ marginTop: 14, fontFamily: tema.fuenteTitulo, fontWeight: 900, fontSize: 72, color: derecha.acento ?? "#38bdf8" }}>{derecha.valor}</div>
        )}
        {derecha.contenido && <div style={{ marginTop: 28 }}>{derecha.contenido}</div>}
      </div>

      {/* Línea divisoria limpia + elemento central animado */}
      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 6, marginLeft: -3, background: "#ffffff", opacity: 0.9 }} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "44%",
          transform: `translate(-50%, -50%) scale(${interpolate(p, [0, 1], [0.4, 1])})`,
          width: 112,
          height: 112,
          borderRadius: "50%",
          background: "#09090b",
          border: "5px solid #ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: tema.fuenteTitulo,
          fontWeight: 900,
          fontSize: 38,
          color: "#ffffff",
          boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
        }}
      >
        {centroTexto}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- Plantilla 2: Enjambre / lluvia microscópica
export const EnjambreMicroscopico: React.FC<{
  cantidad?: number;
  colores?: string[];
  semilla?: number;
}> = ({ cantidad = 26, colores = ["#38bdf8", "#f472b6", "#facc15", "#4ade80"], semilla = 1 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: cantidad }, (_, i) => {
        const s = i + semilla * 31;
        const prof = 0.4 + hashDet(s, 1) * 0.8;
        const vx = (hashDet(s, 2) - 0.5) * 2.4 * prof;
        const vy = (0.7 + hashDet(s, 3) * 1.6) * prof;
        const x = ((hashDet(s, 4) * width + f * vx + Math.sin(f * 0.04 + i) * 18) % width + width) % width;
        const y = ((hashDet(s, 5) * height + f * vy) % (height + 120) + (height + 120)) % (height + 120) - 60;
        const rot = hashDet(s, 6) * 360 + f * (hashDet(s, 7) - 0.5) * 2.2;
        const col = colores[i % colores.length];
        const tam = 24 + hashDet(s, 8) * 38 * prof;
        const tipo = i % 4;
        const op = 0.35 + Math.min(0.6, prof * 0.45);

        return (
          <g key={i} transform={`translate(${x}, ${y}) rotate(${rot})`} opacity={op}>
            {tipo === 0 && (
              <>
                <circle r={tam} fill={col} />
                <circle cx={-tam * 0.25} cy={-tam * 0.25} r={tam * 0.22} fill="rgba(255,255,255,0.45)" />
              </>
            )}
            {tipo === 1 && <circle r={tam * 0.85} fill="none" stroke={col} strokeWidth={tam * 0.28} />}
            {tipo === 2 && (
              <>
                <rect x={-tam} y={-tam * 0.42} width={tam * 2} height={tam * 0.84} rx={tam * 0.42} fill={col} />
                <rect x={-tam * 0.7} y={-tam * 0.24} width={tam * 0.7} height={tam * 0.16} rx={6} fill="rgba(255,255,255,0.45)" />
              </>
            )}
            {tipo === 3 && (
              <path
                d={`M ${-tam} 0 A ${tam} ${tam} 0 0 1 ${tam} 0`}
                fill="none"
                stroke={col}
                strokeWidth={tam * 0.32}
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- Helper de volumen flat-shaded + escena inmersiva 3 capas
export const SujetoOrganico: React.FC<{
  x?: number;
  y?: number;
  tam?: number;
  colorBase: string;
  colorSombra: string;
  latido?: number;
  children?: React.ReactNode;
}> = ({ x = 540, y = 780, tam = 520, colorBase, colorSombra, latido = 0.04, children }) => {
  const f = useCurrentFrame();
  const s = 1 + Math.sin(f * 0.09) * latido;
  const r = tam / 2;
  // Curva Bézier orgánica animada
  const rx = r * (1 + Math.sin(f * 0.07) * 0.035);
  const ry = r * (1 + Math.cos(f * 0.07) * 0.035);

  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g transform={`translate(${x}, ${y}) scale(${s})`}>
        {/* Sombra proyectada */}
        <ellipse cx={0} cy={ry * 1.08} rx={rx * 0.72} ry={ry * 0.14} fill="rgba(0,0,0,0.28)" />
        {/* Cuerpo orgánico con curvas Bézier */}
        <path
          d={`M 0 ${-ry} C ${rx * 0.78} ${-ry}, ${rx} ${-ry * 0.52}, ${rx} 0 C ${rx} ${ry * 0.62}, ${rx * 0.68} ${ry}, 0 ${ry} C ${-rx * 0.68} ${ry}, ${-rx} ${ry * 0.62}, ${-rx} 0 C ${-rx} ${-ry * 0.52}, ${-rx * 0.78} ${-ry}, 0 ${-ry} Z`}
          fill={colorBase}
        />
        {/* Sombra interior flat-shaded */}
        <path
          d={`M ${rx * 0.2} ${ry * 0.92} C ${rx * 0.72} ${ry * 0.85}, ${rx * 0.95} ${ry * 0.45}, ${rx * 0.95} ${-ry * 0.1} C ${rx * 0.62} ${ry * 0.45}, ${rx * 0.15} ${ry * 0.72}, ${-rx * 0.45} ${ry * 0.78} C ${-rx * 0.25} ${ry * 0.92}, 0 ${ry * 0.96}, ${rx * 0.2} ${ry * 0.92} Z`}
          fill={colorSombra}
          opacity={0.75}
        />
        {/* Brillo especular blanco */}
        <ellipse cx={-rx * 0.36} cy={-ry * 0.38} rx={rx * 0.22} ry={ry * 0.1} transform={`rotate(-28 ${-rx * 0.36} ${-ry * 0.38})`} fill="rgba(255,255,255,0.48)" />
        {children}
      </g>
    </svg>
  );
};

export const EscenaInmersiva25D: React.FC<{
  paleta?: PaletaAtmosfera;
  tipoMarco?: TipoMarcoOrganico;
  dato?: { valor: string; etiqueta?: string; desde?: number; y?: number };
  sujeto: React.ReactNode;
}> = ({ paleta = "oceano", tipoMarco = "celulas", dato, sujeto }) => {
  const cfg = ATMOSFERAS[paleta];
  return (
    <AbsoluteFill>
      <AtmosferaFondo paleta={paleta} />
      <AbsoluteFill>{sujeto}</AbsoluteFill>
      <MarcoOrganico tipo={tipoMarco} color={cfg.marco} />
      {dato && <EtiquetaDato valor={dato.valor} etiqueta={dato.etiqueta} desde={dato.desde ?? 8} y={dato.y ?? 260} colorFondo={cfg.acento} />}
    </AbsoluteFill>
  );
};
