# Guía Adaptable de Guion, Ritmo y Estilo Visual

## 1. Estructura recomendada de 5 actos (30–60 segundos)

1. **Gancho (0–3 s):** abre con pregunta directa, contraste o dato inesperado usando `GanchoCinetico`. Nunca empieces con saludos genéricos.
2. **Contexto / Analogía (3–12 s):** introduce el tema con una imagen cotidiana o diagrama claro (`TarjetaDato`, `ReveladoMascara`).
3. **Conflicto o giro (12–22 s):** muestra qué sale mal, cuál es el error común o el misterio central (`CheckAnimado` tipo `"x"`, `error_buzz.wav`).
4. **Desarrollo paso a paso (22–48 s):** 2 a 4 transformaciones visuales acumulativas (`Escalonar`, `BarraComparativa`, `ContadorAnimado`, `FlechaAnimada`, `TrazoSVG`). Una idea nueva por frase.
5. **Cierre (48–60 s):** cumple la intención elegida en la pregunta 10 (remate memorable, pregunta o llamado a la acción) con rampa musical suave.

## 2. Longitud según duración pedida

- **30 segundos:** ~75–90 palabras.
- **45 segundos:** ~100–125 palabras.
- **60 segundos:** ~130–155 palabras.

## 3. Reglas de lectura, cámara y sincronización

- Frases de **8 a 15 palabras** con puntuación natural para respirar al grabar o leer subtítulos sin prisa.
- Anclas únicas en cada transición (`Imagina`, `Primero`, `¡Espera!`, `Después`, `Por último`) para que `useVoz()` encuentre cada corte sin ambigüedad.
- **Movimientos de cámara con intención:** elige un movimiento por plano según lo que cuenta (`camaraPushIn` para foco/revelación, `camaraPullOut` para contexto, `camaraPan`/`camaraTilt` para recorrido, `camaraDollyParallax` para profundidad 3D, `camaraEstatica` cuando hay mucha infografía en pantalla).
- **Transiciones limpias:** prioriza `corte` seco al ritmo de la voz; usa `whip` o `slide` para cambios de escena o lugar, `fundido` para pausas dramáticas y `glitch` solo en estilos `neon-tech` o `terror`.
- **Zona segura vertical:** mantén textos y gráficos principales entre `y = 180` y `y = 1280`; reserva `y >= 1340` para los subtítulos karaoke y los botones de la plataforma.

## 4. Presets de `Tema` disponibles (`src/motor/tema.ts`)

- **`neon-tech`:** fondo `#09090b`, grilla sutil, acentos `#38bdf8` y `#a855f7`, subtítulos oscuros de alto contraste.
- **`editorial`:** fondo `#faf8f5`, tinta `#18181b`, acentos `#2563eb` y `#e11d48`, tipografía limpia y tarjetas traslúcidas.
- **`comic`:** colores vivos, bordes marcados, subtítulos en píldora amarilla con trazo negro.
- **`documental`:** tono cálido cinematográfico (`historia`), acentos `#eab308`, subtítulos sobrios.
- **`terror`:** sombras frías (`crimen`), *scanlines* sutiles, acento `#ef4444`.
- **`libreta`:** papel `#faf6ec` con renglones azules, margen rojo y escala de grises.
- **Sin personaje:** sustituye `Muneco` por componentes de `src/motor/motion.tsx` (diagramas, comparativas, contadores, tarjetas e iconos SVG).
