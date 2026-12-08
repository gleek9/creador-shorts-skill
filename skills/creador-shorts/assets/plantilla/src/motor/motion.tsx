// Primitivas de animación con física (spring) y kit de infografía animada para Remotion.
// Todo parte de useCurrentFrame() para garantizar determinismo cuadro por cuadro.
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useTema } from "./tema";

export const SPRING_CONFIG = {
  suave: { damping: 18, stiffness: 140, mass: 0.9 },
  pop: { damping: 12, stiffness: 240, mass: 0.7 },
  firme: { damping: 20, stiffness: 280, mass: 0.8 },
  rebote: { damping: 9, stiffness: 200, mass: 0.65 },
} as const;

export type ModoEntrada = "pop" | "subir" | "bajar" | "izquierda" | "derecha" | "escala" | "desenfoque";

export const Aparecer: React.FC<{
  desde?: number;
  modo?: ModoEntrada;
  distancia?: number;
  config?: keyof typeof SPRING_CONFIG;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ desde = 0, modo = "subir", distancia = 36, config = "pop", style, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = f - desde;
  if (local < 0) return null;

  const p = spring({ frame: local, fps, config: SPRING_CONFIG[config] });
  const op = interpolate(local, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  let transform = "";
  let filter: string | undefined;

  if (modo === "pop" || modo === "escala") {
    const sc = interpolate(p, [0, 1], [modo === "pop" ? 0.72 : 0.88, 1]);
    transform = `scale(${sc})`;
  } else if (modo === "subir") {
    transform = `translateY(${(1 - p) * distancia}px)`;
  } else if (modo === "bajar") {
    transform = `translateY(${(p - 1) * distancia}px)`;
  } else if (modo === "izquierda") {
    transform = `translateX(${(1 - p) * -distancia}px)`;
  } else if (modo === "derecha") {
    transform = `translateX(${(1 - p) * distancia}px)`;
  } else if (modo === "desenfoque") {
    const blur = interpolate(p, [0, 1], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    filter = blur > 0.2 ? `blur(${blur}px)` : undefined;
    transform = `scale(${interpolate(p, [0, 1], [0.96, 1])})`;
  }

  return <div style={{ opacity: op, transform, filter, ...style }}>{children}</div>;
};

export const Escalonar: React.FC<{
  desde?: number;
  paso?: number;
  modo?: ModoEntrada;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ desde = 0, paso = 5, modo = "subir", style, children }) => {
  const items = React.Children.toArray(children);
  return (
    <div style={style}>
      {items.map((child, i) => (
        <Aparecer key={i} desde={desde + i * paso} modo={modo}>
          {child}
        </Aparecer>
      ))}
    </div>
  );
};

export const GanchoCinetico: React.FC<{
  palabras: string[];
  desde?: number;
  paso?: number;
  y?: number;
  tam?: number;
  resaltarIndices?: number[];
}> = ({ palabras, desde = 0, paso = 6, y = 420, tam = 92, resaltarIndices = [] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tema = useTema();
  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: y,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "14px 20px",
        pointerEvents: "none",
      }}
    >
      {palabras.map((pal, i) => {
        const local = f - (desde + i * paso);
        if (local < 0) return null;
        const p = spring({ frame: local, fps, config: SPRING_CONFIG.rebote });
        const destacado = resaltarIndices.includes(i);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily: tema.fuenteTitulo,
              fontWeight: 900,
              fontSize: tam,
              lineHeight: 1.02,
              color: destacado ? tema.acento : "#fcfaf2",
              transform: `translateY(${(1 - p) * 28}px) scale(${interpolate(p, [0, 1], [0.75, 1])})`,
              opacity: interpolate(local, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              WebkitTextStroke: `${Math.max(4, tam * 0.08)}px #18181b`,
              paintOrder: "stroke fill",
              textShadow: "0 8px 24px rgba(0,0,0,0.45)",
            }}
          >
            {pal}
          </span>
        );
      })}
    </div>
  );
};

export const TrazoSVG: React.FC<{
  d: string;
  desde?: number;
  duracion?: number;
  largo?: number;
  color?: string;
  grosor?: number;
}> = ({ d, desde = 0, duracion = 18, largo = 400, color, grosor = 6 }) => {
  const f = useCurrentFrame();
  const tema = useTema();
  const t = interpolate(f - desde, [0, Math.max(1, duracion)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (f < desde) return null;
  return (
    <path
      d={d}
      fill="none"
      stroke={color ?? tema.acento}
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={largo}
      strokeDashoffset={largo * (1 - t)}
    />
  );
};

export const FlechaAnimada: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  desde?: number;
  duracion?: number;
  color?: string;
  grosor?: number;
}> = ({ x1, y1, x2, y2, desde = 0, duracion = 14, color, grosor = 6 }) => {
  const f = useCurrentFrame();
  const tema = useTema();
  const c = color ?? tema.acento;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const t = interpolate(f - desde, [0, Math.max(1, duracion)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (f < desde) return null;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const px = x1 + dx * t;
  const py = y1 + dy * t;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
      <line x1={x1} y1={y1} x2={px} y2={py} stroke={c} strokeWidth={grosor} strokeLinecap="round" strokeDasharray={dist} />
      {t > 0.7 && (
        <polygon
          points="-14,-9 4,0 -14,9"
          fill={c}
          transform={`translate(${px}, ${py}) rotate(${ang}) scale(${interpolate(t, [0.7, 1], [0.3, 1])})`}
        />
      )}
    </svg>
  );
};

export const ResaltadoMarcador: React.FC<{
  desde?: number;
  duracion?: number;
  color?: string;
  children: React.ReactNode;
}> = ({ desde = 0, duracion = 12, color, children }) => {
  const f = useCurrentFrame();
  const tema = useTema();
  const t = interpolate(f - desde, [0, Math.max(1, duracion)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 4,
          height: "42%",
          backgroundColor: color ?? tema.acento,
          opacity: 0.55,
          transformOrigin: "left center",
          transform: `scaleX(${t})`,
          borderRadius: 6,
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

export const ContadorAnimado: React.FC<{
  desdeValor?: number;
  hastaValor: number;
  desdeFrame?: number;
  duracion?: number;
  prefijo?: string;
  sufijo?: string;
  decimales?: number;
  tam?: number;
  color?: string;
}> = ({ desdeValor = 0, hastaValor, desdeFrame = 0, duracion = 24, prefijo = "", sufijo = "", decimales = 0, tam = 76, color }) => {
  const f = useCurrentFrame();
  const tema = useTema();
  const t = interpolate(f - desdeFrame, [0, Math.max(1, duracion)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const val = desdeValor + (hastaValor - desdeValor) * t;
  return (
    <span
      style={{
        fontFamily: tema.fuenteTitulo,
        fontWeight: 900,
        fontSize: tam,
        color: color ?? tema.acento,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {prefijo}
      {val.toFixed(decimales)}
      {sufijo}
    </span>
  );
};

export const BarraComparativa: React.FC<{
  etiqueta: string;
  valorTexto: string;
  porcentaje: number;
  desde?: number;
  duracion?: number;
  color?: string;
}> = ({ etiqueta, valorTexto, porcentaje, desde = 0, duracion = 20, color }) => {
  const f = useCurrentFrame();
  const tema = useTema();
  const t = interpolate(f - desde, [0, Math.max(1, duracion)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const pct = Math.max(0, Math.min(100, porcentaje)) * t;
  return (
    <div style={{ width: "100%", marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontFamily: tema.fuenteCuerpo, fontWeight: 700, fontSize: 26, color: tema.texto }}>
        <span>{etiqueta}</span>
        <span style={{ color: color ?? tema.acento }}>{valorTexto}</span>
      </div>
      <div style={{ width: "100%", height: 22, borderRadius: 999, backgroundColor: "rgba(128,128,128,0.22)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, backgroundColor: color ?? tema.acento }} />
      </div>
    </div>
  );
};

export const TarjetaDato: React.FC<{
  titulo: string;
  subtitulo?: string;
  desde?: number;
  x?: number;
  y?: number;
  ancho?: number;
  children?: React.ReactNode;
}> = ({ titulo, subtitulo, desde = 0, x = 80, y = 260, ancho = 920, children }) => {
  const tema = useTema();
  return (
    <Aparecer desde={desde} modo="subir" config="pop" style={{ position: "absolute", left: x, top: y, width: ancho }}>
      <div
        style={{
          background: tema.superficie,
          border: `2px solid ${tema.borde}`,
          borderRadius: 24,
          padding: "28px 34px",
          boxShadow: "0 18px 44px rgba(0,0,0,0.28)",
          backdropFilter: "blur(10px)",
          color: tema.texto,
          fontFamily: tema.fuenteCuerpo,
        }}
      >
        <div style={{ fontFamily: tema.fuenteTitulo, fontWeight: 900, fontSize: 40, lineHeight: 1.15 }}>{titulo}</div>
        {subtitulo && <div style={{ marginTop: 8, fontSize: 26, opacity: 0.8 }}>{subtitulo}</div>}
        {children && <div style={{ marginTop: 18 }}>{children}</div>}
      </div>
    </Aparecer>
  );
};

export const MaquinaEscribir: React.FC<{
  texto: string;
  desde?: number;
  charsPorSegundo?: number;
  tam?: number;
  color?: string;
}> = ({ texto, desde = 0, charsPorSegundo = 28, tam = 38, color }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tema = useTema();
  const local = Math.max(0, f - desde);
  const n = Math.min(texto.length, Math.floor((local / fps) * charsPorSegundo));
  const cursor = local % 16 < 9 && n < texto.length;
  return (
    <span style={{ fontFamily: tema.fuenteCuerpo, fontWeight: 700, fontSize: tam, color: color ?? tema.texto }}>
      {texto.slice(0, n)}
      {cursor ? "|" : ""}
    </span>
  );
};

export const ReveladoMascara: React.FC<{
  desde?: number;
  duracion?: number;
  direccion?: "izquierda" | "arriba" | "centro";
  children: React.ReactNode;
}> = ({ desde = 0, duracion = 14, direccion = "izquierda", children }) => {
  const f = useCurrentFrame();
  const t = interpolate(f - desde, [0, Math.max(1, duracion)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  let clipPath = "inset(0 0 0 0)";
  if (direccion === "izquierda") clipPath = `inset(0 ${(1 - t) * 100}% 0 0)`;
  else if (direccion === "arriba") clipPath = `inset(0 0 ${(1 - t) * 100}% 0)`;
  else if (direccion === "centro") {
    const m = (1 - t) * 50;
    clipPath = `inset(0 ${m}% 0 ${m}%)`;
  }
  return <div style={{ clipPath }}>{children}</div>;
};

export const CheckAnimado: React.FC<{
  tipo?: "check" | "x";
  desde?: number;
  tam?: number;
  color?: string;
}> = ({ tipo = "check", desde = 0, tam = 72, color }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tema = useTema();
  if (f < desde) return null;
  const p = spring({ frame: f - desde, fps, config: SPRING_CONFIG.rebote });
  const c = color ?? (tipo === "check" ? "#22c55e" : "#ef4444");
  const d = tipo === "check" ? "M 18 40 L 33 55 L 62 24" : "M 22 22 L 58 58 M 58 22 L 22 58";
  return (
    <svg width={tam} height={tam} viewBox="0 0 80 80" style={{ transform: `scale(${interpolate(p, [0, 1], [0.5, 1])})` }}>
      <circle cx={40} cy={40} r={34} fill={c} opacity={0.18} />
      <circle cx={40} cy={40} r={34} fill="none" stroke={c} strokeWidth={5} />
      <TrazoSVG d={d} desde={desde + 2} duracion={12} largo={140} color={c} grosor={7} />
    </svg>
  );
};
