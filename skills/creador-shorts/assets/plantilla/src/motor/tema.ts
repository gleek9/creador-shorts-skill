// Sistema de temas visuales: adapta paleta, tipografías, textura, etalonaje y subtítulos
// a las respuestas de la entrevista (preguntas 4, 5, 9 y 11) en lugar de forzar un único look.
import React, { createContext, useContext } from "react";
import { ETALONAJES, Etalonaje } from "./cine";

export type TemaId = "neon-tech" | "editorial" | "comic" | "documental" | "terror" | "libreta";

export type EstiloSubtitulo = {
  fondo: string;
  texto: string;
  activo: string;
  borde: string;
  radio: number;
  rotacion: number;
  sombra: string;
};

export type Tema = {
  id: TemaId;
  fondo: string;
  texto: string;
  acento: string;
  acento2: string;
  superficie: string;
  borde: string;
  fuenteTitulo: string;
  fuenteCuerpo: string;
  fuenteAcento: string;
  textura: "ninguna" | "libreta" | "grilla" | "scanlines";
  escalaGrises: boolean;
  etalonaje: Etalonaje;
  subtitulo: EstiloSubtitulo;
};

const ETALONAJE_NEUTRO: Etalonaje = {
  sombras: [0.0, 0.005, 0.015],
  luces: [0.02, 0.02, 0.02],
  saturacion: 1.05,
  contraste: 1.08,
  negros: 0.0,
  exposicion: 1.02,
  vineta: 0.28,
  aberracion: 0.4,
  grano: 0.025,
};

const ETALONAJE_LIBRETA: Etalonaje = {
  sombras: [0.01, 0.01, 0.012],
  luces: [0.03, 0.024, 0.015],
  saturacion: 0,
  contraste: 1.18,
  negros: 0,
  exposicion: 1.14,
  vineta: 0.24,
  aberracion: 0,
  grano: 0.035,
};

export const TEMAS: Record<TemaId, Tema> = {
  "neon-tech": {
    id: "neon-tech",
    fondo: "#09090b",
    texto: "#f8fafc",
    acento: "#38bdf8",
    acento2: "#a855f7",
    superficie: "rgba(15, 23, 42, 0.86)",
    borde: "rgba(56, 189, 248, 0.45)",
    fuenteTitulo: "Montserrat",
    fuenteCuerpo: "Montserrat",
    fuenteAcento: "Montserrat",
    textura: "grilla",
    escalaGrises: false,
    etalonaje: {
      sombras: [-0.01, 0.01, 0.04],
      luces: [0.01, 0.03, 0.06],
      saturacion: 1.1,
      contraste: 1.12,
      negros: -0.01,
      exposicion: 1.04,
      vineta: 0.35,
      aberracion: 0.7,
      grano: 0.025,
    },
    subtitulo: {
      fondo: "rgba(9, 9, 11, 0.82)",
      texto: "#f8fafc",
      activo: "#38bdf8",
      borde: "1px solid rgba(56, 189, 248, 0.4)",
      radio: 16,
      rotacion: 0,
      sombra: "0 12px 32px rgba(0, 0, 0, 0.55)",
    },
  },
  editorial: {
    id: "editorial",
    fondo: "#faf8f5",
    texto: "#18181b",
    acento: "#2563eb",
    acento2: "#e11d48",
    superficie: "rgba(255, 255, 255, 0.92)",
    borde: "rgba(24, 24, 27, 0.16)",
    fuenteTitulo: "Montserrat",
    fuenteCuerpo: "Montserrat",
    fuenteAcento: "Caveat",
    textura: "ninguna",
    escalaGrises: false,
    etalonaje: ETALONAJE_NEUTRO,
    subtitulo: {
      fondo: "rgba(24, 24, 27, 0.9)",
      texto: "#fafaf9",
      activo: "#fde047",
      borde: "none",
      radio: 14,
      rotacion: 0,
      sombra: "0 10px 28px rgba(0, 0, 0, 0.28)",
    },
  },
  comic: {
    id: "comic",
    fondo: "#fffdf7",
    texto: "#18181b",
    acento: "#facc15",
    acento2: "#ef4444",
    superficie: "#ffffff",
    borde: "#18181b",
    fuenteTitulo: "Montserrat",
    fuenteCuerpo: "Montserrat",
    fuenteAcento: "Caveat",
    textura: "ninguna",
    escalaGrises: false,
    etalonaje: { ...ETALONAJE_NEUTRO, saturacion: 1.15, contraste: 1.12 },
    subtitulo: {
      fondo: "linear-gradient(177deg, rgba(253,224,71,0.96) 0%, rgba(250,204,21,0.94) 100%)",
      texto: "#fcfaf2",
      activo: "#ef4444",
      borde: "3px solid #18181b",
      radio: 12,
      rotacion: -1,
      sombra: "0 6px 0 rgba(24,24,27,0.28)",
    },
  },
  documental: {
    id: "documental",
    fondo: "#0c0a09",
    texto: "#f5f5f4",
    acento: "#eab308",
    acento2: "#d97706",
    superficie: "rgba(28, 25, 23, 0.85)",
    borde: "rgba(234, 179, 8, 0.35)",
    fuenteTitulo: "Montserrat",
    fuenteCuerpo: "Montserrat",
    fuenteAcento: "Caveat",
    textura: "ninguna",
    escalaGrises: false,
    etalonaje: ETALONAJES.historia,
    subtitulo: {
      fondo: "rgba(12, 10, 9, 0.72)",
      texto: "#f5f5f4",
      activo: "#eab308",
      borde: "none",
      radio: 10,
      rotacion: 0,
      sombra: "0 8px 24px rgba(0, 0, 0, 0.6)",
    },
  },
  terror: {
    id: "terror",
    fondo: "#050507",
    texto: "#f4f4f5",
    acento: "#ef4444",
    acento2: "#991b1b",
    superficie: "rgba(9, 9, 11, 0.88)",
    borde: "rgba(239, 68, 68, 0.45)",
    fuenteTitulo: "Montserrat",
    fuenteCuerpo: "Montserrat",
    fuenteAcento: "Montserrat",
    textura: "scanlines",
    escalaGrises: false,
    etalonaje: ETALONAJES.crimen,
    subtitulo: {
      fondo: "rgba(5, 5, 7, 0.84)",
      texto: "#f4f4f5",
      activo: "#ef4444",
      borde: "1px solid rgba(239, 68, 68, 0.4)",
      radio: 8,
      rotacion: 0,
      sombra: "0 10px 30px rgba(0, 0, 0, 0.75)",
    },
  },
  libreta: {
    id: "libreta",
    fondo: "#faf6ec",
    texto: "#18181b",
    acento: "#facc15",
    acento2: "#ef4444",
    superficie: "#fcfaf2",
    borde: "#18181b",
    fuenteTitulo: "Montserrat",
    fuenteCuerpo: "Montserrat",
    fuenteAcento: "Caveat",
    textura: "libreta",
    escalaGrises: true,
    etalonaje: ETALONAJE_LIBRETA,
    subtitulo: {
      fondo: "linear-gradient(177deg, rgba(253,224,71,0.94) 0%, rgba(250,204,21,0.9) 100%)",
      texto: "#fcfaf2",
      activo: "#ef4444",
      borde: "none",
      radio: 12,
      rotacion: -1,
      sombra: "0 6px 0 rgba(24,24,27,0.22)",
    },
  },
};

export const resolverTema = (tema?: TemaId | Partial<Tema>): Tema => {
  if (!tema) return TEMAS["editorial"];
  if (typeof tema === "string") return TEMAS[tema];
  const base = TEMAS[tema.id ?? "editorial"];
  return {
    ...base,
    ...tema,
    subtitulo: { ...base.subtitulo, ...(tema.subtitulo ?? {}) },
    etalonaje: tema.etalonaje ?? base.etalonaje,
  };
};

const TemaCtx = createContext<Tema>(TEMAS["editorial"]);
export const TemaProvider = TemaCtx.Provider;
export const useTema = () => useContext(TemaCtx);
