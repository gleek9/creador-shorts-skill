# Stack Tecnológico y Arquitectura del Motor

## 1. Tecnologías utilizadas

- **Remotion (`@remotion/cli`, `remotion`) + React 18 + TypeScript:** motor de composición por fotogramas (`1080×1920`, `30 FPS`).
- **Escenas 2.5D orgánicas (`src/motor/escena25d.tsx`):** `AtmosferaFondo`, `MarcoOrganico`, `EtiquetaDato`, `PantallaDivididaComparativa`, `EnjambreMicroscopico`, `SujetoOrganico` y `EscenaInmersiva25D` en 3 capas (*Background / Midground / Foreground*) sin depender de WebGL lento.
- **Three.js + `@react-three/fiber` + `@remotion/three`:** proyección 3D opcional con mapa de profundidad (`_prof.png`) y movimientos de cámara controlados (`camaraPushIn`, `camaraPullOut`, `camaraPan`, `camaraTilt`, `camaraDollyParallax`, `camaraEstatica`), sin zooms bruscos en transiciones ni en énfasis.
- **Física y Motion (`src/motor/motion.tsx`):** animaciones con `spring()` (`Aparecer`, `Escalonar`, `GanchoCinetico`) y kit de infografía (`TrazoSVG`, `FlechaAnimada`, `ResaltadoMarcador`, `ContadorAnimado`, `BarraComparativa`, `TarjetaDato`, `MaquinaEscribir`, `ReveladoMascara`, `CheckAnimado`).
- **Sistema de Temas (`src/motor/tema.ts`):** presets adaptables (`neon-tech`, `editorial`, `comic`, `documental`, `terror`, `libreta`).
- **Python + `faster-whisper`:** alineación automática palabra por palabra entre el audio de `Audios/` (o `Audios shorts/`, o `--audio`) y el texto de `Guiones/<N> - <Título>.txt`. Si aún no existe el `.txt`, transcribe el audio automáticamente y crea el guion. Admite hasta 95 s sin alertas.
- **FFmpeg (`imageio-ffmpeg`, `av`, `numpy`):** normalización de voz (`highpass=80Hz`, compresión suave, `loudnorm`), *ducking* automático de música sobre voz (`sidechaincompress`), mezcla final a `-14 LUFS`, y verificación de RMS/fotogramas con PyAV.

## 2. Estructura de carpetas de un proyecto

- `AGENTS.md`: identidad visual, paleta, ritmo y prohibiciones del canal (generado tras la entrevista).
- `Referencia/`: vídeos `.mp4` locales de referencia para inspección visual con PyAV.
- `Guiones/<N> - <Título>.txt`: texto exacto del vídeo (o transcripción automática).
- `Audios/` o `Audios shorts/`: grabaciones de voz del creador.
- `public/ideas/<N>/`: escenarios `<nombre>.jpg`, variantes (`-b.jpg`, `-c.jpg`) y mapas de profundidad (`_prof.png`).
- `public/voces/<N>/voz.tiempos.json`: tiempos por palabra (`{ duracion, palabras: [{ p, ini, fin }] }`).
- `public/comun/sfx/`: archivos **`.wav`** categorizados (`whoosh_corto.wav`, `whoosh_medio.wav`, `whoosh_suave.wav`, `riser.wav`, `sub_drop.wav`, `boom.wav`, `swish_texto.wav`, `pop_suave.wav`, `click_ui.wav`, `tecla.wav`, `ding.wav`, `ding_acierto.wav`, `error_buzz.wav`, `glitch_sfx.wav`, `obturador.wav`, etc.) y `public/comun/niveles.json`.
- `public/comun/musica/`: pistas `.mp3` (`lobby-time.mp3`, `local-forecast-elevator.mp3`, `marty-gots-a-plan.mp3`, `mischief-maker.mp3`, `sneaky-snitch.mp3`).
- `src/motor/`: núcleo reutilizable (`video.tsx`, `escena.tsx`, `escena25d.tsx`, `motion.tsx`, `tema.ts`, `parallax.tsx`, `muneco.tsx`, `cine.tsx`, `voz.tsx`, `variante.tsx`).
- `src/ideas/<N>.tsx` y `src/ideas/lista.ts`: definición de planos, tema, efectos de sonido y registro de cada vídeo.
- `herramientas/shorts.py`: orquestador CLI (`comprobar`, `ideas`, `tsc`, `voz N [--audio RUTA]`, `montar N [--variante S]`).
- `Vídeos listos/`: salida final con `.mp4` y `.txt` de publicación.
