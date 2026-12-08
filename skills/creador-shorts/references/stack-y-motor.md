# Stack Tecnológico y Arquitectura del Motor

## 1. Tecnologías utilizadas

- **Remotion (`@remotion/cli`, `remotion`) + React 18 + TypeScript:** motor de composición por fotogramas (`1080×1920`, `30 FPS`).
- **Three.js + `@react-three/fiber` + `@remotion/three`:** proyección de escenarios 2D sobre malla 3D con desplazamiento por mapa de profundidad (`_prof.png`) y movimientos de cámara controlados (`camaraPushIn`, `camaraPullOut`, `camaraPan`, `camaraTilt`, `camaraDollyParallax`, `camaraEstatica`).
- **Física y Motion (`src/motor/motion.tsx`):** animaciones con `spring()` (`Aparecer`, `Escalonar`, `GanchoCinetico`) y kit de infografía (`TrazoSVG`, `FlechaAnimada`, `ResaltadoMarcador`, `ContadorAnimado`, `BarraComparativa`, `TarjetaDato`, `MaquinaEscribir`, `ReveladoMascara`, `CheckAnimado`).
- **Sistema de Temas (`src/motor/tema.ts`):** presets adaptables (`neon-tech`, `editorial`, `comic`, `documental`, `terror`, `libreta`) que controlan paleta, tipografías, textura, etalonaje y estilo de subtítulos karaoke.
- **Python + `faster-whisper`:** alineación automática palabra por palabra entre el audio de `Audios/` y el texto de `Guiones/<N> - <Título>.txt`, generando `public/voces/<N>/voz.tiempos.json`.
- **FFmpeg (`imageio-ffmpeg`, `av`, `numpy`):** normalización de voz (`highpass=80Hz`, compresión suave, `loudnorm`), *ducking* automático de música sobre voz (`sidechaincompress`), mezcla final a `-14 LUFS`, y preparación de imágenes `1536×2752` con mapas de profundidad suavizados.

## 2. Estructura de carpetas de un proyecto

- `Guiones/<N> - <Título>.txt`: texto exacto del vídeo.
- `Audios/`: archivo de audio grabado o locutado por el creador (si usa voz).
- `public/ideas/<N>/`: escenarios `<nombre>.jpg`, variantes (`-b.jpg`, `-c.jpg`) y mapas de profundidad (`_prof.png`).
- `public/voces/<N>/voz.tiempos.json`: tiempos por palabra (`{ duracion, palabras: [{ p, ini, fin }] }`).
- `public/comun/sfx/`: biblioteca categorizada de SFX (whooshes, risers, impactos/sub-drops, UI/teclas, acierto/error, glitch, obturador) y `public/comun/niveles.json`.
- `src/motor/`: núcleo reutilizable (`video.tsx`, `escena.tsx`, `motion.tsx`, `tema.ts`, `parallax.tsx`, `muneco.tsx`, `cine.tsx`, `voz.tsx`, `variante.tsx`).
- `src/ideas/<N>.tsx` y `src/ideas/lista.ts`: definición de planos, tema, efectos de sonido y registro de cada vídeo.
- `herramientas/shorts.py`: orquestador CLI (`comprobar`, `ideas`, `tsc`, `voz N`, `montar N [--variante S]`).
- `Vídeos listos/`: salida final con `.mp4` y `.txt` de publicación.

## 3. Soporte para modo con voz y modo sin voz

- **Con voz:** se ejecuta `shorts voz N` sobre el audio más reciente en `Audios/` (velocidad natural `1.0` por defecto, configurable con `SHORTS_RITMO`).
- **Sin voz (`sin_voz: True`):** se genera `public/voces/<N>/voz.tiempos.json` con `scripts/generar_tiempos_sin_voz.py` para mantener subtítulos, cortes y efectos sincronizados, y `VideoShort` recibe `sinVoz: true` mientras FFmpeg normaliza música + SFX a `-14 LUFS`.
