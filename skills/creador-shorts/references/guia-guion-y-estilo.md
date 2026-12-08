# Guía Adaptable de Guion, Ritmo y Estilo Visual

## 1. Estructura recomendada de 5 actos (30–90 segundos)

1. **Gancho (0–3 s):** abre con pregunta directa, contraste o dato inesperado usando `GanchoCinetico` o una `EscenaInmersiva25D` de impacto. Nunca empieces con saludos genéricos.
2. **Contexto / Analogía (3–15 s):** introduce el tema con composición visual rica (`EscenaInmersiva25D`, `EnjambreMicroscopico` o `TarjetaDato`).
3. **Conflicto o giro (15–35 s):** muestra contraste o problema (`PantallaDivididaComparativa`, `CheckAnimado` tipo `"x"`, `error_buzz.wav`).
4. **Desarrollo paso a paso (35–75 s):** cambia la atmósfera cromática entre bloques narrativos (`oceano` -> `celular` -> `volcan` -> `cosmos`...) manteniendo 3.5–5.5 s por escena (12–18 escenas distintas en 60–90 s).
5. **Cierre (75–90 s):** cumple la intención elegida en la pregunta 10 con rampa musical suave.

## 2. Longitud y densidad de escenas

- **30 segundos:** ~75–90 palabras · 6–9 escenas distintas.
- **45 segundos:** ~100–125 palabras · 9–12 escenas distintas.
- **60–90 segundos:** ~130–220 palabras · **12–18 escenas completamente distintas** (~3.5–5.5 s por escena).

## 3. Reglas obligatorias de composición, anclaje y sincronización

- **Prohibido "diapositivas vacías":** nunca dejes más del 50 % del encuadre vacío. Usa 3 capas reales (*Background* con `AtmosferaFondo`, *Midground* con sujeto del 45–65 % del encuadre con sombreado flat-shaded, *Foreground* con `MarcoOrganico`).
- **Prohibido iconos *wireframe* planos:** todo objeto protagonista debe tener volumen (color base + sombra interior + brillo especular blanco + animación interna con curvas Bézier).
- **Anclaje seguro de `empieza`:** usa **frases únicas de 2–3 palabras** (nunca palabras sueltas como `"En"` o `"Y"`, ni números con punto como `"4.5"`).
- **Pastillas de datos puntuales:** usa `EtiquetaDato` solo en escenas con cifras, fechas o términos clave en lugar de repetir un cartel grande arriba en todos los planos.
- **Transiciones limpias (sin zooms):** prioriza `corte` seco al ritmo de la voz; usa `whip`, `slide` o `cortinilla` sin saltos de escala; `fundido` para pausas y `glitch` solo en `neon-tech` o `terror`.
- **Zona segura vertical:** mantén textos y gráficos principales entre `y = 180` y `y = 1280`; reserva `y >= 1340` para los subtítulos karaoke y los botones de la plataforma.

## 4. Presets de `Tema` disponibles (`src/motor/tema.ts`)

- **`neon-tech`:** fondo `#09090b`, grilla sutil, acentos `#38bdf8` y `#a855f7`, subtítulos oscuros de alto contraste.
- **`editorial`:** fondo `#faf8f5`, tinta `#18181b`, acentos `#2563eb` y `#e11d48`, tipografía limpia y tarjetas traslúcidas.
- **`comic`:** colores vivos, bordes marcados, subtítulos en píldora amarilla con trazo negro.
- **`documental`:** tono cálido cinematográfico (`historia`), acentos `#eab308`, subtítulos sobrios.
- **`terror`:** sombras frías (`crimen`), *scanlines* sutiles, acento `#ef4444`.
- **`libreta`:** papel `#faf6ec` con renglones azules, margen rojo y escala de grises.
