---
name: creador-shorts
description: Crea shorts y vídeos animados verticales u horizontales (30-90 s) adaptados al nicho, estilo visual y voz (o formato sin voz) de cualquier creador usando Remotion, React, TypeScript, escenas 2.5D orgánicas, Three.js, faster-whisper y FFmpeg. Antes de generar nada, realiza una entrevista obligatoria de 10 preguntas más 1 pregunta extra para analizar una URL o vídeo local de referencia.
---

# Creador de Shorts Animados Adaptables

Esta skill convierte cualquier tema en un vídeo animado con escenas 2.5D en 3 capas (o parallax 3D), animaciones con física (`spring`), sombreado flat-shaded, música con *ducking*, efectos de sonido acordes al tono y subtítulos tipo karaoke — **totalmente adaptado al estilo, audiencia y formato de cada creador**.

## Regla de comunicación con el usuario

- Habla siempre en el idioma del usuario, con lenguaje claro, frases cortas y pasos numerados.
- Si el usuario no es técnico, no le pidas ejecutar comandos ni editar código: encarga tú la instalación, alineación de voz, generación de escenas, control de calidad y renderizado.

---

## Fase 1 (OBLIGATORIA): Entrevista de adaptación (10 preguntas + 1 referencia)

**NUNCA escribas el guion, generes imágenes ni programes escenas sin haber hecho primero estas 11 preguntas y recibido respuesta del usuario** (si el usuario ya respondió algunas en su primer mensaje, confírmalas y pide solo las que falten).

Presenta las preguntas de forma ordenada y fácil de responder:

1. **Nicho y tema del vídeo:** ¿De qué trata tu canal y cuál es la idea exacta que quieres explicar en este vídeo?
2. **Público y objetivo:** ¿A quién va dirigido (principiantes, entusiastas, clientes, niños, profesionales) y qué quieres que aprenda o sienta al verlo?
3. **Plataforma y duración:** ¿Es para YouTube Shorts, Reels, TikTok u otro formato, y cuánto quieres que dure (30 s rápido, 45 s equilibrado, 60 s detallado o hasta 90 s tipo mini-documental)?
4. **Estilo visual general:** ¿Qué estética prefieres para las escenas? (Ej. divulgación 2.5D orgánica tipo Kurzgesagt, oscuro/tech neón, editorial moderno, documental cinematográfico, cómic, terror/misterio, o boceto en libreta)
5. **Paleta de colores y tipografía:** ¿Qué 2 o 3 colores definen tu marca y qué vibra de letras prefieres (gruesa moderna, manuscrita, elegante, gamer)?
6. **Personaje o presentador:** ¿Quieres un personaje animado en pantalla (indica edad aproximada, ropa, gafas, accesorios o estilo) o prefieres explicar con sujetos orgánicos 2.5D, objetos y gráficas animadas?
7. **Escenarios clave:** ¿En qué 2 a 4 lugares o ambientes debería ocurrir la historia? (Ej. océano, espacio, célula/laboratorio, escritorio, ciudad, bosque)
8. **Narración y audio:** ¿Usarás tu voz real grabada (puedes subir un audio pregrabado aunque no tengas guion escrito todavía), una locución externa, o prefieres un **vídeo sin voz** (solo música, efectos y subtítulos/textos en pantalla)?
9. **Subtítulos, textos y música:** ¿Quieres subtítulos tipo karaoke con palabra activa resaltada, pastillas puntuales con datos clave (`EtiquetaDato`), y qué estilo de música va mejor (neutra explicativa, energética, humorística, lo-fi, épica)?
10. **Tono y cierre:** ¿Qué tono debe tener el texto (cercano, serio, humorístico, sarcástico; tú/vos/usted) y cómo quieres cerrar (frase memorable, pregunta para comentarios o llamado a la acción)?

**Pregunta extra (11) — Referencia por URL o vídeo local:**
11. **Referencia visual:** ¿Tienes algún enlace (URL) de un vídeo, canal, imagen o página web, o un archivo `.mp4` colocado en la carpeta `Referencia/` cuyo estilo visual, ritmo o diseño quieras tomar como inspiración? *(Pega la URL o indica el archivo en `Referencia/`; si no tienes ninguno ahora, responde «ninguna»).*

### Análisis de la referencia (URL o `.mp4` local)
- **Si entrega una URL:** analízala con tus herramientas web o de navegador antes de diseñar el guion y las escenas. Si está bloqueada o no carga, infórmalo claramente al usuario y pídele una breve descripción o captura de pantalla.
- **Si coloca un `.mp4` en `Referencia/`:** **OBLIGATORIO** extraer fotogramas reales con PyAV (`av.open(...)`) e inspeccionarlos visualmente con `read_file` antes de diseñar cualquier escena.
- Extrae: estructura del gancho, ritmo de cortes, paleta de colores, composición de capas (fondo/sujeto/primer plano) y tipo de texto en pantalla.

### Generación obligatoria de `AGENTS.md` del canal
- Tras completar la entrevista de 11 preguntas y analizar la referencia, **guarda un `AGENTS.md` en la raíz del proyecto** con la identidad visual del canal, paleta cromática, reglas de ritmo, tipografía y prohibiciones explícitas para mantener consistencia en todos los vídeos futuros.

---

## Fase 2: Preparación del entorno y recursos reales

Este flujo combina cinco piezas incluidas en `assets/plantilla/` (consulta `references/stack-y-motor.md` para detalles técnicos):
1. **Remotion + React + TypeScript:** renderizado cuadro por cuadro (`1080×1920`, 30 FPS), animaciones con física (`spring()` en `src/motor/motion.tsx`), temas (`src/motor/tema.ts`) y subtítulos karaoke.
2. **Módulo 2.5D orgánico (`src/motor/escena25d.tsx`):** `AtmosferaFondo` (degradados multi-color + formas ambientales + rayos + partículas), `MarcoOrganico` (capa *Foreground* rápida en las 4 esquinas), `SujetoOrganico` (sombreado flat-shaded + curvas Bézier), `EtiquetaDato`, `PantallaDivididaComparativa`, `EnjambreMicroscopico` y `EscenaInmersiva25D`.
3. **Three.js + React Three Fiber (`@remotion/three`):** opcional para fondos de imagen con mapa de profundidad (`_prof.png`) y movimientos de cámara intencionales (`camaraPushIn`, `camaraPullOut`, `camaraPan`, `camaraTilt`, `camaraDollyParallax`, `camaraEstatica`).
4. **Python + `faster-whisper`:** alinea palabra por palabra el audio en `Audios/` o `Audios shorts/` con `Guiones/<N> - <Título>.txt`. Si aún no existe el `.txt`, `shorts voz <N>` transcribe el audio automáticamente y crea el guion sin fallar. En modo **sin voz**, usa `scripts/generar_tiempos_sin_voz.py`.
5. **FFmpeg (`imageio-ffmpeg` / `av`):** limpia la voz (`highpass=80Hz`, compresión), mezcla voz + música con *ducking* (`sidechaincompress`) + SFX y normaliza el audio final a `-14 LUFS`.

### Recursos de audio reales incluidos en `public/comun/`
- **SFX (`public/comun/sfx/`, TODOS son `.wav`, NUNCA `.mp3`):**
  - Transiciones/movimiento: `whoosh_corto.wav`, `whoosh_medio.wav`, `whoosh_suave.wav`, `whoosh.wav`, `whoosh2.wav`, `swish_texto.wav`
  - Impactos/tensión: `sub_drop.wav`, `boom.wav`, `riser.wav`, `impacto.wav`, `golpe.wav`
  - UI/aciertos/alertas: `pop_suave.wav`, `pop.wav`, `click_ui.wav`, `tecla.wav`, `ding.wav`, `ding_acierto.wav`, `error_buzz.wav`, `glitch_sfx.wav`, `obturador.wav`
  - Otros (solo humor/narrativa específica): `aplausos.wav`, `balon.wav`, `chapuzon.wav`, `claxon.wav`, `despertador.wav`, `monedas.wav`, `paso_1.wav`, `paso_2.wav`, `silbato.wav`, `tictac.wav`, `tok.wav`
- **Música (`public/comun/musica/`):** `lobby-time.mp3`, `local-forecast-elevator.mp3`, `marty-gots-a-plan.mp3`, `mischief-maker.mp3`, `sneaky-snitch.mp3`.

### Comprobación inicial del proyecto
- Si el workspace actual todavía no tiene el motor (`src/motor/`, `package.json`, `herramientas/`), copia la base desde `assets/plantilla/` al workspace del proyecto.
- Comprueba la instalación ejecutando `./shorts.cmd comprobar` (Windows) o `./shorts comprobar` (Mac/Linux), o instala dependencias con `instalar/instalar.ps1` / `instalar/instalar.sh`.

---

## Fase 3: Guion, Shot List y Producción

1. **Guion (`Guiones/<N> - <Título>.txt`) y *Shot List*:**
   - Si el usuario ya subió un audio pregrabado sin guion, ejecuta primero `shorts voz <N>` para transcribirlo y generar el `.txt` base.
   - Por cada plano del *Shot List* define: frase ancla de entrada, intención narrativa, paleta atmosférica, movimiento de cámara/paralaje, transición (`corte`, `whip`, `slide`, `fundido`, `cortinilla`, `glitch`), composición 2.5D y SFX `.wav` acorde al tono.
2. **Reglas obligatorias de calidad visual y técnica:**
   - **Prohibido "diapositivas vacías" e iconos wireframe:** nunca dejes más del 50 % del encuadre vacío ni uses iconos geométricos de un solo trazo (`strokeWidth` plano sin volumen). En escenas 2.5D, el sujeto protagonista debe ocupar **45–65 % del encuadre** con sombreado *flat-shaded* (color base + sombra interior + brillo especular blanco) y capas *Background / Midground / Foreground* (`escena25d.tsx`).
   - **Densidad mínima y variación cromática:** exige **12–18 escenas completamente distintas** para Shorts de 60–90 s (~3.5–5.5 s por escena), cambiando la atmósfera cromática entre bloques narrativos (sin repetir el mismo fondo oscuro ni la misma ilustración recoloreada).
   - **Anclaje seguro de `empieza`:** ancla `empieza` en `PlanoDef` con **frases únicas de 2–3 palabras** (ej. `"pero bajo el"`). **NUNCA** uses palabras sueltas repetibles como `"En"` o `"Y"`, ni números con punto decimal como `"4.5"`, para evitar cortes desordenados o `durationInFrames` negativos.
   - **Cero zooms molestos:** no escales escenas completas ni metas zooms bruscos; aplica énfasis únicamente en subtítulos o animaciones internas de los objetos (`spring()`).
   - **SFX acordes y espaciados:** usa nombres exactos en `.wav` y evita sonidos cómicos en temas serios o de divulgación. Respeta ≥ 0,4 s entre SFX automáticos.
3. **Programación y validación:**
   - Selecciona el `tema` en `IdeaDef` (`"neon-tech"`, `"editorial"`, `"comic"`, `"documental"`, `"terror"`, `"libreta"` o personalizado) y registra la idea en `src/ideas/lista.ts` y `herramientas/shorts.py` (con `titulo`, `subir`, `tags`, `musica`).
   - Valida con `python herramientas/shorts.py tsc`.

---

## Fase 4 (OBLIGATORIA): Control de calidad automático antes de entregar

**NUNCA entregues un `.mp4` al usuario sin haber ejecutado y superado estas dos verificaciones:**

1. **Verificación de audio con PyAV:**
   - Abre el `.mp4` final con `av.open(...)`, confirma que existe una pista de audio y calcula su **RMS medio** para garantizar que la voz original está presente y audible (y que el vídeo no quedó mudo).
2. **Inspección visual de fotogramas + Agente Crítico (`video-critic`):**
   - Extrae al menos **4 fotogramas reales** del `.mp4` renderizado (inicio, 25 %, 50 %, 85 %) con PyAV o `remotion still`.
   - Evalúalos (y compáralos contra la referencia si existe) usando un subagente crítico (`video-critic`), **rechazando automáticamente el render** si detecta:
     - zooms bruscos o saltos de escala en planos completos,
     - fondos planos o más del 50 % del encuadre vacío,
     - iconos *wireframe* sin volumen,
     - plantillas o atmósferas cromáticas repetidas,
     - textos ilegibles o tapados por subtítulos/UI de la plataforma.
   - Si falla, corrige las escenas afectadas y vuelve a renderizar hasta aprobar la revisión.
