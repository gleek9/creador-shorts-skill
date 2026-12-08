// Un short = una lista de planos (cada uno empieza en una palabra de la voz) + sonidos anclados a palabras + música.
// Monta las secuencias, los subtítulos tipo karaoke adaptados al tema y el audio con transiciones limpias.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { cargarTextura, clamp, useRecursos } from "./cine";
import { Fondos, FondosProvider, SOLAPE, Transicion, Transiciones } from "./escena";
import { Tema, TemaId, TemaProvider, resolverTema, useTema } from "./tema";
import { Palabra, Tiempos, VozProvider, FPS, segundoDe } from "./voz";
import { VarianteProvider, azar, elige, versionFondo } from "./variante";
import niveles from "../../public/comun/niveles.json";

export type PlanoDef = {
  C: React.FC<{ dur: number }>;
  empieza: string | null; // palabra(s) de la voz donde empieza el plano (null = el primero)
  vez?: number; // si la palabra se repite: 0 = la primera vez, 1 = la segunda…
  entrada: Transicion;
  enfasis?: string[]; // palabras clave opcionales donde aplicar micro-énfasis con spring
};
export type SonidoDef = { archivo: string; en: string; vez?: number; retraso?: number; vol?: number; corta?: number };
export type IdeaDef = {
  id: string;
  tema?: TemaId | Partial<Tema>;
  fondos: string[]; // public/ideas/<id>/<nombre>.jpg y <nombre>_prof.png
  planos: PlanoDef[];
  sonidos: SonidoDef[];
  musica: string; // public/comun/musica/<archivo>
};

const NIVEL = niveles as Record<string, number>;
const vol = (ruta: string) => NIVEL[ruta] ?? 0.3;

// ---------------------------------------------------------------- letras (embebidas: no hace falta internet)
let letras: Promise<void> | null = null;
const cargarLetras = () => {
  if (!letras) {
    letras = Promise.all([
      new FontFace("Montserrat", `url(${staticFile("comun/fuentes/Montserrat-Variable.ttf")})`, { weight: "100 900" }).load(),
      new FontFace("Caveat", `url(${staticFile("comun/fuentes/Caveat-Variable.ttf")})`, { weight: "400 700" }).load(),
    ]).then((fs) => fs.forEach((f) => document.fonts.add(f)));
  }
  return letras;
};
const useLetras = () => {
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (lista) return;
    const h = delayRender("Letras");
    cargarLetras()
      .then(() => {
        setLista(true);
        continueRender(h);
      })
      .catch((e) => cancelRender(e));
  }, [lista]);
  return lista;
};

// ---------------------------------------------------------------- subtítulos tipo karaoke (1-3 palabras, pop con spring, adaptados al Tema)
type GrupoSub = { palabras: Palabra[]; ini: number; fin: number };

const grupos = (t: Tiempos): GrupoSub[] => {
  const ps = t.palabras;
  const out: GrupoSub[] = [];
  let i = 0;
  while (i < ps.length) {
    const grupo = [ps[i]];
    let len = ps[i].p.length;
    const ini = ps[i].ini;
    let fin = ps[i].fin;
    let j = i + 1;
    while (j < ps.length && j - i < 3) {
      const prevTermina = /[.,?!:;]$/.test(ps[j - 1].p);
      const cortaPrev = ps[j - 1].p.replace(/[¿?¡!.,:;]/g, "").length <= 3 || fin - ini < 0.24;
      const cortaSig = ps[j].p.replace(/[¿?¡!.,:;]/g, "").length <= 3 || ps[j].fin - ps[j].ini < 0.18;
      const cabe = len + 1 + ps[j].p.length <= 16;
      if (prevTermina || !cabe || (!cortaPrev && !cortaSig)) break;
      grupo.push(ps[j]);
      len += 1 + ps[j].p.length;
      fin = ps[j].fin;
      j++;
    }
    out.push({ palabras: grupo, ini, fin });
    i = j;
  }
  return out;
};

const Subtitulos: React.FC<{ tiempos: Tiempos }> = ({ tiempos }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tema = useTema();
  const t = f / FPS;
  const gs = grupos(tiempos);
  let actual: GrupoSub | null = null;
  for (const g of gs) if (t >= g.ini - 0.03) actual = g;
  const ultima = tiempos.palabras[tiempos.palabras.length - 1];
  if (!actual || t > ultima.fin + 0.45) return null;

  const edadFrames = Math.max(0, (t - (actual.ini - 0.03)) * FPS);
  const pop = spring({ frame: edadFrames, fps, config: { damping: 14, stiffness: 260, mass: 0.6 } });
  const escala = interpolate(pop, [0, 1], [0.88, 1]);
  const s = tema.subtitulo;
  const llevaTrazo = tema.id === "comic" || tema.id === "libreta";

  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1380,
          padding: "8px 24px 10px",
          background: s.fondo,
          border: s.borde !== "none" ? s.borde : undefined,
          borderRadius: s.radio,
          transform: `rotate(${s.rotacion}deg) scale(${escala})`,
          boxShadow: s.sombra,
          fontFamily: tema.fuenteTitulo,
          fontWeight: 900,
          fontSize: 64,
          letterSpacing: -0.5,
          whiteSpace: "nowrap",
          display: "flex",
          gap: 14,
        }}
      >
        {actual.palabras.map((pal, idx) => {
          const activa = t >= pal.ini - 0.02 && t <= pal.fin + 0.06;
          return (
            <span
              key={idx}
              style={{
                color: activa ? s.activo : s.texto,
                WebkitTextStroke: llevaTrazo ? "9px #18181b" : undefined,
                paintOrder: llevaTrazo ? "stroke fill" : undefined,
                textShadow: llevaTrazo ? "0 4px 0 rgba(24,24,27,0.5)" : "0 2px 10px rgba(0,0,0,0.45)",
              }}
            >
              {pal.p}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- el vídeo
export const duracionDe = (t: Tiempos) => Math.ceil((t.duracion + 0.6) * FPS);

const MUSICAS = ["local-forecast-elevator.mp3", "lobby-time.mp3", "marty-gots-a-plan.mp3"];
const WHOOSHES = ["whoosh_corto.wav", "whoosh_medio.wav", "whoosh_suave.wav"];

export const VideoShort: React.FC<{ idea: IdeaDef; tiempos: Tiempos; sinVoz?: boolean; variante?: number }> = ({ idea, tiempos, sinVoz, variante = 0 }) => {
  const letrasListas = useLetras();
  const tema = resolverTema(idea.tema);
  const fondos = useRecursos<Fondos>(`fondos-${idea.id}-${variante}`, async () => {
    const pares = await Promise.all(
      idea.fondos.map(async (n) => {
        const v = versionFondo(variante, idea.id, n);
        const [mapa, prof] = await Promise.all([
          cargarTextura(staticFile(`ideas/${idea.id}/${n}${v}.jpg`), true, true),
          cargarTextura(staticFile(`ideas/${idea.id}/${n}${v}_prof.png`), false, true),
        ]);
        return [n, { mapa, prof }] as const;
      }),
    );
    return Object.fromEntries(pares);
  });
  if (!fondos || !letrasListas) return null;

  const total = duracionDe(tiempos);
  const cortes = idea.planos.map((p) => (p.empieza === null ? 0 : Math.round(segundoDe(tiempos, p.empieza, 0, p.vez ?? 0) * FPS) - 2));
  cortes.push(total);
  const O = SOLAPE;
  const pista = variante ? elige(MUSICAS, variante, "musica", idea.id) : idea.musica;
  const musica = `comun/musica/${pista}`;
  const volMusica = vol(`musica/${pista}`);
  const fin = Math.round(tiempos.palabras[tiempos.palabras.length - 1].fin * FPS);
  const f0 = Math.max(13, Math.min(fin, total - 35));

  // Control de densidad para SFX automáticos de transición (mínimo 12 frames = 0.4s entre disparos)
  let ultimoSfxAuto = -999;

  return (
    <TemaProvider value={tema}>
      <FondosProvider value={fondos}>
        <AbsoluteFill style={{ backgroundColor: tema.fondo }}>
          {idea.planos.map((p, i) => {
            const desde = cortes[i] - (i > 0 ? O : 0);
            const hasta = cortes[i + 1] + (i < idea.planos.length - 1 ? O : 0);
            const salida = i < idea.planos.length - 1 ? idea.planos[i + 1].entrada : "corte";
            const enfasisFrames = p.enfasis?.map((pal) => Math.round(segundoDe(tiempos, pal, Math.max(0, desde / FPS)) * FPS) - desde);
            return (
              <Sequence key={i} from={desde} durationInFrames={hasta - desde}>
                <VozProvider tiempos={tiempos} desde={desde}>
                  <VarianteProvider value={{ semilla: variante, plano: i }}>
                    <Transiciones id={`t${i}`} dur={hasta - desde} entrada={i === 0 ? "corte" : p.entrada} salida={salida} enfasisFrames={enfasisFrames}>
                      <p.C dur={hasta - desde} />
                    </Transiciones>
                  </VarianteProvider>
                </VozProvider>
              </Sequence>
            );
          })}
          <Subtitulos tiempos={tiempos} />
          {!sinVoz && <Audio src={staticFile(`voces/${idea.id}/voz.mp3`)} />}
          <Audio
            src={staticFile(musica)}
            loop
            volume={(g) =>
              total >= 48
                ? interpolate(g, [0, 12, f0, f0 + 24, total - 10, total], [0, volMusica, volMusica, volMusica * 2.1, volMusica * 2.1, 0], clamp)
                : interpolate(g, [0, Math.max(1, total - 1)], [volMusica, 0], clamp)
            }
          />
          {idea.planos.map((p, i) => {
            if (i === 0) return null;
            const fCorte = Math.max(0, cortes[i] - 4);
            if (fCorte - ultimoSfxAuto < 12) return null;
            if (p.entrada === "whip" || p.entrada === "barrido" || p.entrada === "slide") {
              ultimoSfxAuto = fCorte;
              const archivo = WHOOSHES[i % WHOOSHES.length];
              const varVol = 0.85 + azar(i + 1, "vol", idea.id) * 0.2;
              return (
                <Sequence key={`w${i}`} from={fCorte} durationInFrames={22}>
                  <Audio src={staticFile(`comun/sfx/${archivo}`)} volume={vol(`sfx/${archivo}`) * varVol} />
                </Sequence>
              );
            }
            if (p.entrada === "glitch") {
              ultimoSfxAuto = fCorte;
              return (
                <Sequence key={`g${i}`} from={Math.max(0, cortes[i] - 2)} durationInFrames={16}>
                  <Audio src={staticFile("comun/sfx/glitch_sfx.wav")} volume={vol("sfx/glitch_sfx.wav")} />
                </Sequence>
              );
            }
            return null;
          })}
          {idea.sonidos.map((s, i) => {
            const ruta = `comun/sfx/${s.archivo}`;
            const f0 = Math.round((segundoDe(tiempos, s.en, 0, s.vez ?? 0) + (s.retraso ?? 0)) * FPS);
            return (
              <Sequence key={`s${i}`} from={Math.max(0, f0)} durationInFrames={s.corta}>
                <Audio src={staticFile(ruta)} volume={vol(`sfx/${s.archivo}`) * (s.vol ?? 1)} />
              </Sequence>
            );
          })}
        </AbsoluteFill>
      </FondosProvider>
    </TemaProvider>
  );
};
