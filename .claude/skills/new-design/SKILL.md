---
name: new-design
description: Sistema de diseño minimalista estilo Apple para React + Tailwind v4 + framer-motion, con modales y popovers "morph" que nacen del botón que los abre, se pueden arrastrar de vuelta a su origen y nunca cambian de golpe. Úsala para crear o cambiar cualquier pantalla o componente con este estilo, en este proyecto (frontend/src/design, frontend/src/app, Storybook) o en cualquier otra app (copia reference/design).
---

# Sistema de diseño estilo Apple, minimalista, con morph

Cómo se ve y se comporta la interfaz, cómo construir pantallas nuevas sin romper el estilo y
cómo llevarlo a otra app. Todo lo de aquí es genérico; lo propio de este proyecto (un
generador de horarios) está al final, en el apéndice §12.

- **Componentes portables:** `reference/design/` (copia completa: tokens, componentes, morph,
  avisos, íconos). En este proyecto viven en `frontend/src/design` y se importan desde
  `@/design`.
- **Patrones reutilizables:** `reference/patterns/` (buscador que filtra en el sitio, piezas
  de paneles, colores de acento, debounce).
- **Laboratorio:** Storybook (`npm run storybook`). Toda pieza nueva se prueba ahí primero.

Si algo no está aquí, copia el patrón de un componente existente antes de inventar uno.

---

## 1. Principios

1. **Simple, estilo Apple.** Fondo claro, grises fríos, un solo color de acento. Nada de
   brillos, neones, degradados de texto ni sombras de color.
2. **Menos es más.** Cada fila, tarjeta o encabezado muestra solo lo que ayuda a decidir. Si
   un dato no cambia lo que la persona hace (totales, conteos acumulados), no va.
3. **Una sola acción principal por pantalla** (`Button` primary). El resto: secondary, ghost,
   un menú o un botón de ícono.
4. **El movimiento explica.** Un modal nace del botón que lo abre; un indicador se desliza a la
   opción activa; un estado cambia de forma en su sitio. Nunca animamos para decorar.
5. **Nada aparece ni desaparece de golpe.** Lo que entra o sale se funde, crece o se desliza;
   lo que cambia (un número, una forma, un alto) se anima en su sitio (§7.5–§7.7).
6. **Rápido siempre.** Si una animación se siente pesada o "salta", se simplifica (§6, §7).
7. **Pensar en pantallas pequeñas.** Todo panel o modal debe caber en una laptop de 768 px de
   alto (mejor en 600) sin desplazarse. Si no cabe, se divide (pestañas, pasos) o se recorta
   texto. Prueba en 1024×600 y en 375 de ancho.
8. **Accesible.** Todo se usa con teclado; todo botón de ícono tiene tooltip y `aria-label`.

## 2. Colores (tokens)

Fuente única: `design/design.css`. Las variables se exponen a Tailwind con `@theme inline`,
así que se usan como clases. **Nunca escribas hex sueltos en componentes** (excepciones: datos
con color propio, como categorías, y los acentos de `patterns/accents.js`).

| Uso | Clase | Claro | Oscuro |
|---|---|---|---|
| Fondo de página | `bg-background` | `#ffffff` | `#1b1b1d` |
| Superficie gris (inputs, filas activas, tarjetas suaves) | `bg-surface-muted` | `#f5f5f7` | `#2a2a2d` |
| Tarjetas, modales, popovers | `bg-surface-raised` | `#ffffff` | `#262629` |
| Menús flotantes y avisos en oscuro | `dark:bg-[#2c2c2e]` | — | `#2c2c2e` |
| Texto principal | `text-foreground` | `#1d1d1f` | `#f5f5f7` |
| Texto secundario | `text-text-secondary` | `#424245` | `#c7c7cc` |
| Ayudas, metadatos | `text-text-muted` | `#86868b` | `#98989d` |
| Bordes / divisores | `border-border` / `border-border-subtle` | `#e3e3e8` / `#ededf0` | `#3d3d40` / `#313134` |
| Acento | `bg-brand` / `text-brand` | `#0071e3` | `#2997ff` |
| Fondo de selección | `bg-brand-subtle` | acento al 10 % | — |
| Texto sobre acento | `text-on-brand` | `#fff` | `#fff` |
| Hover sobre cualquier superficie | `hover:bg-hover` | negro 5 % | blanco 7 % |
| Velo de modal | `bg-overlay` | negro 28 % | negro 40 % |
| Error | `text-destructive` / `bg-destructive` | `#e30000` | `#ff453a` |

- Modo oscuro con la clase `.dark` en `<html>` (`@custom-variant dark`). **Nada de negro
  puro:** el fondo oscuro es un gris con algo de luz y cada capa sube un escalón. El negro
  puro cansa y hunde todo.
- **Tema** claro / oscuro / automático (sigue al sistema y cambia en vivo). Aplícalo antes de
  pintar: un script en `index.html` lee la preferencia guardada y pone `.dark`, y la app lo
  mantiene con un `useLayoutEffect`.
- **Color de acento elegible** (`patterns/accents.js`): azul, morado, rosa, naranja, verde,
  grafito, cada uno con tono claro y oscuro. Se aplica como `--brand` en `<html>`
  (`applyAccent`); el estilo en línea gana a `:root`/`.dark`, así que hay que volver a
  aplicarlo al cambiar de tema. Pinta solo lo que ya usa el acento.

## 3. Tipografía

- Pila de sistema de Apple con **Inter** de respaldo (`--font-apple`). Cuerpo a 15 px y
  `letter-spacing: -0.01em`. No agregues otras fuentes.
- Títulos: `font-semibold` + tracking negativo. Números: `tabular-nums`.

| Nivel | Clases |
|---|---|
| Hero | `text-[clamp(2.4rem,7vw,3.25rem)] font-bold tracking-[-0.035em] leading-[1.05]` |
| Página | `text-[28px] font-semibold tracking-tight` |
| Barra / cabecera de panel | `text-[17px] font-semibold tracking-tight` |
| Cuerpo | `text-[15px]` |
| Título de sección en un panel | `text-[12px] font-medium uppercase tracking-wide text-text-muted` |
| Etiqueta de campo | `text-[13px] font-medium text-text-secondary` |
| Ayuda / metadatos | `text-xs text-text-muted` |

## 4. Forma, espacio y sombras

| Elemento | Radio |
|---|---|
| Botones con texto, chips, controles segmentados | `rounded-full` |
| Filas de lista, botones de ícono, inputs | `rounded-lg` / `rounded-xl` |
| Tarjetas, paneles | `rounded-[22px]` |
| Menús y listas flotantes | `rounded-[14px]` |
| Modales y popovers morph | 20–26 px (prop `radius`) |
| Botón con texto que abre un popover | el **mismo** radio en botón y panel (ej. 14 px): el morph no cambia de forma en las esquinas |

- Botón de ícono: `size-8`/`size-9`, ícono `size-4`/`size-[18px]`, fondo solo al hover.
- Sombras: solo `--shadow-resting`, `--shadow-raised`, `--shadow-floating`.
- Separación con espacio y tamaño de letra, no con cajas. Bordes solo como divisores finos.
- Barra lateral de 360 px; contenido principal con 16–24 px de margen.

## 5. Componentes (`@/design`)

| Necesito… | Usa | Notas |
|---|---|---|
| Botón con texto | `Button` | `variant`: primary, secondary, ghost, destructive. `loading`, `fullWidth`, `size` |
| Botón de ícono | `IconButton` | `label` obligatorio: es tooltip y `aria-label` |
| Tooltip | `Tip` | Nunca el `title` nativo. Sale **debajo** (`side="top"` solo si no hay espacio). Con foco solo aparece si es de teclado (`:focus-visible`). Envuelve en un `span` propio; `disabled` lo apaga y `className` cambia ese `span` |
| Búsqueda | `SearchField` | Gris, sin borde, con botón de limpiar. Para buscar dentro de una barra, `patterns/InlineSearch` (§7.2) |
| Selector | `Select` | Menú propio estilo macOS (no `<select>` nativo), 44 px de alto. Teclado ↑↓ Enter Esc; buscador con más de 8 opciones |
| Menú de acciones | `Menu` | `trigger` recibe `{ ref, props, open }`; `items` con `icon`, `description` |
| 2–4 opciones excluyentes | `SegmentedControl` | Un único indicador que se desliza (`layoutId` único por montaje; §6.3 regla 15) |
| Interruptor | `Switch` | Con `label` y `description` se dibuja como fila |
| Tarjeta | `Panel` | `tone="raised"` o `"muted"` |
| Carga / vacío / error | `Skeleton`, `EmptyState` | Siempre los tres estados |
| Avisos | `Toaster` + `notify` | `<Toaster />` una vez en la raíz. `notify("…")`, `.success`, `.error`, `.undo(msg, fn)` (con "Deshacer", 5 s). Píldora arriba al centro, ícono en círculo, acción con el acento; entra con un resorte |
| Modal o popover | `MorphDialog` y piezas | §6 |
| Íconos | `Icon*` de `design/icons.jsx` | Trazo 1.75, estilo SF Symbols, siempre decorativos |

## 6. Morph: modales y popovers que nacen del botón

Archivo: `design/components/MorphDialog.jsx` (+ `morphState.js`).

### 6.1 Anatomía

```jsx
<MorphDialog open={open} onOpenChange={setOpen}>         {/* o sin props: no controlado */}
  <div className="relative">                              {/* contenedor de la fila */}
    <MorphDialogTrigger unstyled radius={12} className="…">
      <MorphShared name="icon">…</MorphShared>            {/* viaja al panel */}
      <MorphDialogTitle>{nombre}</MorphDialogTitle>       {/* viaja y es el título */}
      <MorphShared name="meta">{detalle}</MorphShared>    {/* viaja (subtítulo) */}
    </MorphDialogTrigger>
    <MorphAfterClose className="absolute …">              {/* NO viaja (punto, flecha) */}
      …
    </MorphAfterClose>
  </div>

  <MorphDialogContent
    title={nombre}
    subtitle={<MorphShared name="meta">{detalle}</MorphShared>}
    leading={<MorphShared name="icon">…</MorphShared>}
    placement="side"                                      {/* "center" | "side" | "below" */}
  >
    <MorphSettledGate>{/* lista que reacciona al cursor */}</MorphSettledGate>
  </MorphDialogContent>
</MorphDialog>
```

| Pieza | Para qué |
|---|---|
| `MorphDialogTrigger` | El botón. Comparte `layoutId` con la caja del panel. `unstyled` quita el fondo gris |
| `MorphDialogTitle` | Texto del botón que viaja y se convierte en el título del panel (el título del botón **es** el del panel) |
| `MorphShared name` | Cualquier otra pieza que viaja (ícono, detalle, avatar). Mismo `name` en ambos lados. `onArrive` avisa cuando termina su viaje |
| `MorphDialogContent` | El panel. Props: `title`, `subtitle`, `leading`, `placement`, `radius`, `sideWidth`, `bare`, `label`, `draggable` (activado por defecto) |
| `MorphFade` | Texto que **no** viaja. En el panel aparece con opacidad |
| `MorphAfterClose` | Algo junto al botón que **no** debe moverse. Va **fuera** del trigger, en posición absoluta. Se oculta al abrir y reaparece cuando el cierre casi termina |
| `MorphSettledGate` | No reacciona al cursor hasta que el panel termina de crecer |
| `MorphDialogClose` | La X: solo ícono, sin fondo |

- `placement="center"`: modal centrado con velo. Para secciones secundarias (ajustes, perfil,
  detalle de un elemento).
- `placement="side"`: popover a la derecha del botón, sin velo (ves la página mientras eliges,
  ej. una vista previa). Si no cabe, se centra.
- `placement="below"`: popover debajo del botón, alineado a su borde derecho. Para los
  botones de una barra.
- `bare`: panel sin encabezado ni relleno; da nombre accesible con `label`.
- Botón solo con ícono: el ícono viaja al encabezado (`MorphShared` en el trigger y en
  `leading`).

### 6.2 Arrastrar para cerrar (activado por defecto)

Todo `MorphDialogContent` con encabezado se puede arrastrar desde él (cursor de mano).
`draggable={false}` lo apaga. Un panel sin botón de origen (se abre solo) solo se mueve.

- **Empieza al tocar el origen.** Mientras el panel, a tamaño completo, no toca su botón de
  origen, se mueve libre a cualquier lado. Desde que **su borde toca el botón**, el progreso
  `p` va de 0 (al tocar) a 1 (el punto agarrado sobre el punto equivalente del botón), con
  una curva suave al empezar. La distancia de toque se calcula en cada movimiento, en la
  dirección en que vas (`touchDistance`, búsqueda binaria). Si ya se tocan al empezar, el
  progreso se cuenta desde ahí. (Descartado: "cualquier avance hacia el origen" obligaba a
  llevarlo hasta el botón para moverlo; un círculo fijo empezaba antes o después del
  contacto visible.)
- **Con `p`, el panel se convierte en el botón:**
  - se encoge hasta su tamaño **alrededor del punto agarrado**, que sigue bajo el puntero
    (si se encogiera desde el centro, el encabezado se escaparía y el recorrido se vería
    curvo); el origen lo **atrae** hasta quedar exactamente encima;
  - toma su radio y su relleno; el título pasa a la posición, tamaño, peso y espaciado de
    letra del título del botón (`data-morph-title`). Si el botón es **solo un ícono**, el
    título y el subtítulo se desvanecen y solo queda el ícono;
  - el contenido y la X se desvanecen (`data-drag-fade`), se oculta el desplazamiento;
  - pierde la sombra; el fondo pasa al **color del botón** si tiene uno propio (mezclado
    sobre el fondo de la página, opaco y exacto) o se desvanece si es transparente;
  - en un modal con velo, el velo se va con `1 - p`.
- **Dónde soltar:** desde el primer movimiento, un borde del color de acento (2 px más un halo
  `--brand-subtle`) rodea el botón de origen, detrás del panel. Se desvanece al soltar.
- **Al soltar:** con `p ≥ 0,35` se cierra y el morph de cierre sigue desde esa forma. Tocando
  pero lejos, sale justo hasta dejar de tocar y recupera su forma (resorte 0,4 s). Sin tocar,
  se queda donde está.
- **Cómo está hecho** (`useDragToOrigin`):
  - el desplazamiento va en una capa `div` normal que envuelve al panel, no en el
    `motion.div` con `layoutId` (framer mide con `getBoundingClientRect`, que incluye las
    transformaciones de los ancestros: el cierre parte de donde está el panel);
  - tamaño, radio, colores y opacidades se escriben directo en el DOM durante el gesto: nada
    re-renderiza; al terminar se restauran;
  - el rectángulo y el aspecto del botón se miden **en el clic** (`readTriggerLook`). Con el
    panel abierto, framer proyecta el botón oculto sobre la caja del panel y mediría eso;
  - en un modal centrado, en el primer arrastre la capa se fija (`position: fixed`), porque
    flexbox lo recentraría al encogerse; el velo va en su propia capa (`data-drag-veil`).

### 6.3 Reglas (cada una corrige un error real)

1. **Lo que viaja, igual en los dos lados.** Mismo texto, tamaño de letra y caja. Si el tamaño
   cambia, Motion lo escala y se deforma.
2. **Lo que no viaja, fuera del botón**, en posición absoluta y dentro de `MorphAfterClose`.
   Esconderlo dentro del trigger con un retraso no sirve: si aparece antes de que la fila
   llegue, "sube" con ella.
3. **Medir solo al abrir y cerrar.** Trigger, panel y piezas compartidas llevan
   `layoutDependency`. Sin eso, un re-render a mitad del morph (ej. una vista previa) lo
   reinicia y salta.
4. **Nada reacciona al cursor durante el morph** (`MorphSettledGate`).
5. **Devolver el foco sin desplazar:** `focus({ preventScroll: true })`. Si no, el navegador
   desplaza la lista para "mostrar" el botón y todas las filas barren de lado.
6. **Listas con scroll:** `overflow-y-auto overflow-x-hidden`.
7. **Arrastrar y soltar (HTML5)** en un `div` que envuelve al trigger, nunca en el
   `motion.button` (Motion usa `onDragStart`). Imagen de arrastre propia (§7.8).
8. **Abrir un morph recién creado** con un `setTimeout` de ~80 ms, para que el botón ya esté
   pintado; si no, el panel aparece sin título.
9. **Fundidos pequeños con CSS, no con Motion**, cuando deben coincidir con el final de otra
   animación: Motion arranca tarde si el hilo principal está ocupado.
10. **Solo `transform` y `opacity`.** Excepciones: el gesto de arrastrar para cerrar (el tamaño
    sigue al dedo) y los bloques que entran o salen (§7.5), donde animar el hueco evita que
    lo de alrededor salte.
11. **`onOpenChange` puede ser una función nueva en cada render**: `MorphDialog` la guarda en
    un ref para que `setOpen` sea estable (si no, el efecto del panel roba el foco al teclear).
12. **No llames `setState` dentro de un efecto** para medir (lo prohíbe el lint): mide en el
    `onClick`, o en la devolución de llamada de un `ResizeObserver`.
13. **Listas de filas** (menús, opciones, resultados): filas pegadas (sin `gap`) y hover
    **instantáneo** (sin `transition-colors`). Con hueco y fundido, el resaltado parpadea.
14. **Listas desplazables con morph: sin `layoutScroll`.** Hace que framer le sume el scroll
    al panel: nace y vuelve desde más abajo, y el error sigue en las demás filas.
15. **Piezas con `layoutId` propio dentro de un panel** (indicador de `SegmentedControl`):
    activan su `layoutId` solo cuando el panel terminó de crecer (`MorphSettledContext`) y
    usan un id **único por montaje** (no `useId`). Si no, llegan desplazándose al abrir.
16. **Los eventos de un portal suben por el árbol de React.** Un clic en el velo de un modal
    llega a los `onPointerDown` de sus ancestros de React. Esos manejadores deben ignorar lo
    que no está en su DOM: `if (!e.currentTarget.contains(e.target)) return;`.
17. **Trabajo pesado después del cierre.** Si elegir una opción dispara algo pesado (exportar,
    capturar, cargar), arráncalo cuando el popover ya volvió al botón (`onArrive` de su
    `MorphShared`, con un tiempo de respaldo). Si empieza al instante, traba el morph de cierre
    y el botón cambia su contenido (ej. un indicador de carga) a mitad del viaje, estirado
    sobre el panel. Lo que viaja (`MorphShared`) queda siempre montado; solo cambia lo de dentro.
18. **Llenar el alto disponible:** al medir con `clientHeight`, descuenta el relleno del
    contenedor y vuelve a medir cuando cambien las piezas fijas (ej. un encabezado que crece al
    cargar la fuente). Si no, el contenido queda unos px más alto y aparece una barra de
    desplazamiento sin motivo.

### 6.4 Tiempos

| Qué | Dónde | Valor |
|---|---|---|
| Viaje de la caja y piezas compartidas | `morphTransition` | resorte, `duration: 0.55`, `bounce: 0.12` |
| Aparición del contenido del panel | `fadeIn.animate` | `delay: 0.18`, `duration: 0.24` |
| Salida del contenido al cerrar | `fadeIn.exit` | `duration: 0.08` |
| Cuándo reaparece lo que no viaja | `setTimeout(… setReturning(false), 240)` | 240 ms tras cerrar |
| Fundido de `MorphAfterClose` | CSS | 150 ms |
| Arrastrar: umbral de cierre / volver a su forma | `DRAG_CLOSE_AT` / resorte | 0,35 / 0,4 s, `bounce: 0.15` |

Si cambias la duración del viaje, ajusta los 240 ms para que lo que no viaja aparezca justo
cuando la caja llega.

## 7. Patrones de pantalla

### 7.1 Estructura

- **Pantalla de entrada con identidad:** si la marca tiene una imagen o fondo propio (ej. un
  fondo animado), va a un lado ocupando el espacio libre y el formulario en un panel fijo al
  otro (480 px, fondo de página, borde fino), con el estilo de este sistema. En móvil, solo el
  panel. El fondo propio puede salirse de la paleta: es contenido, no interfaz.

- **Barra lateral + contenido.** La barra (360 px, borde derecho fino) lleva la lista y sus
  acciones; el contenido ocupa el resto, directo sobre la página (sin tarjeta).
- **Cabeceras alineadas:** la barra de la lateral y la del contenido miden lo mismo (`h-14`) y
  sus títulos van a 17 px semibold, en la misma línea. La del contenido usa tres columnas
  (`grid-cols-[1fr_auto_1fr]`): título, control central (ej. paginador) y acción a la derecha.
- **Contenido sin marco:** si va directo sobre la página, usa el mismo fondo que ella (si no,
  en oscuro se ve un recuadro de otro color) y deja margen a los lados.
- **Móvil:** una vista a la vez, con un control segmentado flotante abajo (píldora sobre la
  superficie elevada, sombra flotante); deja espacio abajo para que no tape el contenido.
- **Teléfono (< 768 px), contenido ancho como una semana o una tabla:** no lo encojas; muestra
  una parte a la vez. Ej.: pestañas de días arriba (indicador deslizante y un punto en los
  días con algo) y un solo día debajo; se cambia tocando o **deslizando a los lados**. Es un
  **carrusel**: todos los días van uno al lado del otro en una tira que sigue al dedo 1:1,
  así el día siguiente se ve entrar desde el otro lado mientras arrastras (solo mover el día
  actual con resistencia se siente como si no cambiara). Al soltar, termina de pasar por
  distancia (~60 px) o velocidad (~0,4 px/ms) o vuelve con un resorte; en el primer o último
  día cede poco. Los días van fijos (`left: i·100%`) y la posición de la
  tira es un valor en días (`translateX(-pos·100%)`): cambiar de día solo anima `pos` al
  nuevo índice. No recoloques los días al cambiar y compenses la tira: React cambia el DOM
  en un cuadro y framer la transformación en el siguiente, y se ve un rebote al terminar.
  Una pestaña lejana desliza pasando por los días intermedios. La tira es un `div` normal con la
  transformación puesta a mano (`pos.on("change")`, sin `style` en el JSX), **no** un
  `motion.div`: framer quita la transformación de los `motion.div` de arriba al medir un
  `layoutId`, y el morph de lo que está dentro saldría desde otro lado. Eventos de puntero propios, no el `drag` de framer (con el dedo
  no respondía): tras ~10 px decide la dirección; el toque que llega al final de un
  deslizamiento se descarta. **Claves:** `touch-action: pan-y` en el contenedor que se
  desplaza más cercano al dedo (si queda en `auto`, el navegador se queda con el gesto
  horizontal y lo cancela), e ignora `pointerdown` que no salga de la tira
  (`!e.currentTarget.contains(e.target)`): los eventos de React de un modal en portal suben
  igual y arrastrarlo movería la semana de atrás.
- **Arrastrar un panel en el teléfono:** no se convierte en su botón de origen; siempre sigue
  siendo un modal y solo se mueve (sin anillo ni cierre al soltarlo encima). En una pantalla
  chica el origen suele quedar debajo del panel y cualquier arrastre lo encogía.
- **Cambiar de opción en el teléfono (modo automático):** como solo se ve un día, al pasar a
  otra opción sale ~2 s una miniatura de la semana completa encima del selector ("Opción 2 de
  10"); sus bloques se identifican por materia y orden, así se deslizan (`layout`) de la
  opción anterior a la nueva y se ve qué cambió. Tocarla la oculta.
- **Miniatura flotante en el teléfono:** mientras eliges en la lista, una tarjeta pequeña con
  el resultado en miniatura (ej. la semana con un bloque de color por clase) flota encima;
  se arrastra a cualquier lado sin tapar el selector de abajo, recuerda su posición y al
  tocarla (sin arrastrar) abre la vista completa. Entra y sale con un resorte.
- **Controles secundarios en el teléfono** (ej. "Opción 1 de 10"): si no caben en la
  cabecera junto al título y la acción, van en una píldora flotante sobre el selector de
  abajo, y el contenido gana espacio abajo para que no la tape.
- **Exportar en el teléfono:** exporta la vista completa desde una copia oculta (fuera de
  pantalla, `inert`), no la parcial que se ve.
- **Secciones secundarias como modal**, no como página (ajustes, perfil, detalle).

### 7.2 Barra de una lista

Orden: título · buscar · opciones · acción destructiva. Pocos íconos: si son demasiados, se
agrupan en "Opciones".

- **Buscar** (`patterns/InlineSearch.jsx`) no abre otro panel: filtra la lista en el sitio.
  - Una sola caja que siempre existe (`motion.div layout`): cerrada mide `w-9`, abierta
    crece en el espacio libre (`flex-1`); los otros íconos siguen visibles. La lupa es el mismo
    elemento en los dos estados (`layout="position"`); no intercambies dos elementos con
    `layoutId` (el texto y la X se deforman).
  - El input y la X aparecen con opacidad (~160 ms) cuando la caja ya casi se estiró. El
    título queda detrás, en posición absoluta, y solo se desvanece.
  - Esc o la X cierran, limpian y devuelven el foco a la lupa. Enter actúa sobre el primer
    resultado con un clic real sobre su botón.
- **Opciones** (morph `placement="below"`, el ícono viaja): agrupa los ajustes de la vista
  (modo, preferencias, interruptores) y los filtros. Si no cabe en una pantalla baja, se
  divide en **pestañas** con un control segmentado arriba ("Filtros · 2" con filtros activos).
  El contenido va en `AutoHeight` (§7.4): al cambiar de pestaña se funde y el panel anima su
  alto. Los cambios se aplican al momento; el panel no se cierra al elegir. Con filtros
  activos, el ícono lleva un punto de acento fuera del trigger (`MorphAfterClose`).
- **Acción destructiva** (ej. "Limpiar selección"): botón de ícono propio, a la derecha, con
  hover rojo; solo existe si hay algo que limpiar; entra y sale animando opacidad y ancho
  (0 ↔ 36 px) para que la barra no salte. Siempre con "Deshacer" (§7.9).

### 7.3 Lista que se filtra

- **Filtra con espera** (debounce de 250 ms, `patterns/useDebouncedValue.js`), nunca con cada
  letra. Al borrar todo, vuelve sin esperar.
- Un `ul` normal (relativo) con `AnimatePresence mode="popLayout"`; cada fila,
  `motion.li layout="position"`, con tres tiempos para que nada se cruce:
  1. Lo que no coincide se desvanece en 80 ms y sale del flujo.
  2. Lo que coincide espera esos 80 ms y **sube desde donde estaba** con un resorte (0,42 s).
  3. Lo que reaparece al borrar espera ~400 ms, a que las filas movidas lleguen.
- Sin resultados: una línea gris y, si hay filtros activos, "Restablecer filtros".
- **Listas largas (cientos de filas) sin trabar los morph.** Cada `motion.li` que se vuelve a
  dibujar cuesta; con 196 filas, abrir un popover o elegir algo hacía tareas de ~110 ms y el
  morph arrancaba trabado. Reglas:
  - la lista va en un componente `memo` que solo recibe lo que cambia la lista (filas
    visibles, modo, acciones estables), no el estado de cada fila;
  - lo de cada fila (abierta, valor elegido, marcada) y los datos que solo usa la fila abierta
    viven en un almacén pequeño; cada fila se suscribe solo a lo suyo con
    `useSyncExternalStore`, así un cambio vuelve a dibujar una fila, no la lista;
  - las acciones que llegan a las filas son estables (leen las props más recientes de un ref);
  - el contenido pesado de un popover (opciones, estados, choques) solo se calcula abierto;
  - mide con datos reales y un `PerformanceObserver` de `longtask`: abrir, cerrar, elegir y la
    vista previa deben quedar sin tareas largas.

### 7.4 Paneles de ajustes (`patterns/PanelParts.jsx`)

| Qué | Medida |
|---|---|
| Entre secciones (`PanelBody`) | 24 px |
| Título de sección (`Section`) | 12 px, mayúsculas, gris; a 8 px del contenido |
| Entre controles de una sección | 16 px |
| Ayuda (`Hint`) | `text-xs` gris, pegada a 8 px del control que explica |
| Control segmentado y pastillas (`Chip`) | mismo alto (2rem + 6 px), 14 px de letra, `gap-2` en rejilla |
| `Select` | 44 px (campo de formulario) |
| Texto suelto (títulos, ayudas, filas de `Switch`) | sangría `px-1`, igual que las etiquetas |

- Sin divisores: el espacio y el título separan las secciones.
- `AutoHeight`: anima su alto cuando cambia lo de dentro; su **primera medición se aplica sin
  animación** (si no, el panel aparece a medias al abrir).
- **Perfil al pie de la barra lateral:** la fila (nombre y, debajo, un detalle; sin avatar) es
  el trigger; el modal nace de ella con el mismo título y subtítulo, y trae lo de la cuenta o
  el contexto (ej. organización, apariencia: tema y acento).

### 7.5 Algo que aparece o desaparece

- **Bloques que entran o salen** dentro de un panel o barra: `AnimatePresence` con un
  envoltorio que anima `height` 0 ↔ `auto` y `overflow-hidden`; lo de alrededor se mueve
  solo. Si el padre usa `gap`, el envoltorio lleva `-mt-4` y un relleno interno `pt-4` (a 0 de
  alto no deja el hueco). Deja `-mx-1 px-1` para no cortar el anillo de foco.
- **Orden:** al irse, primero el contenido (opacidad rápida) y después el hueco; al entrar,
  primero el hueco y después el contenido.
- **Un botón que nace de la nada:** se abre su espacio, un punto del centro se estira hasta el
  botón con `clip-path: inset(… round 999px)` y el texto entra al final. Recorte y no
  `scale`, para que el texto no se deforme.
- **`clip-path` (y cualquier valor compuesto) con la misma forma en los dos extremos**
  (mismos números y unidades, ej. todo en %): framer interpola número a número.

### 7.6 Indicador que cambia de forma

Un estado que se ve como punto (sin valor) o como cuadro con un número (con valor) es **un
solo elemento**: un cuadro de 32 px que, como punto, se escala a `0.25` con radio 16 px
(círculo de 8 px). Al cambiar, se anima `scale` + `borderRadius` con un resorte; el número
entra o sale con un fundido (al quitar, el viejo se mantiene mientras se encoge).

- **Cambio de un valor a otro:** el número rueda (el actual sube y sale, el nuevo entra desde
  abajo): `AnimatePresence mode="popLayout"` con `key` = valor, variantes con `custom={roll}`
  y el cuadro con `overflow-hidden`.
- Si el cambio ocurre con un popover abierto, la animación espera a que cierre (~0,28 s): si
  no, ocurriría oculta.
- Si además el cuadro viaja al panel: una copia dentro del trigger (`MorphShared`) solo se ve
  **mientras vuelve**, y el relevo al indicador fijo se hace **al llegar** (`onArrive`), no
  con un temporizador (el cuadro desaparecía a mitad de camino).

### 7.7 Vista previa al pasar el cursor

- Se activa con **movimiento real** del cursor (`onPointerMove`), no con `onPointerEnter`:
  un panel que crece bajo el cursor quieto da un "enter" falso. Con foco, solo de teclado.
- Nunca de golpe: entra con un fundido y crece apenas (97 % → 100 %); al irse, se desvanece.
- Claves por **posición** (no por elemento): al pasar de un elemento a otro, la vista previa
  del mismo sitio se **desliza** a su nuevo lugar en vez de desaparecer y aparecer otra.

### 7.8 Arrastrar y soltar

- **Imagen de arrastre propia:** una tarjeta compacta y sólida (superficie elevada, sombra,
  su marca de color y el nombre), creada fuera de pantalla y pasada a `setDragImage`. La "foto"
  por defecto de una fila transparente se ve casi invisible. Pequeña: Chrome desvanece los
  bordes de las imágenes grandes.
- **Destinos:** contornos punteados con el color del elemento donde se puede soltar; si un
  destino admite varias opciones, al soltar pregunta cuál (modal).
- **Crear arrastrando** sobre un espacio libre (ej. reservar un bloque): el detalle se abre
  solo (§6.3 regla 8).
- Interruptores en Opciones para activar o desactivar cada arrastre.

### 7.9 Avisos y deshacer

- Siempre con `notify` y el `Toaster` del diseño. Mensajes cortos que dicen qué pasó
  ("Encontramos 7 opciones", "Bloque eliminado").
- **Acciones destructivas:** se hacen al momento y el aviso ofrece volver atrás
  (`notify.undo(mensaje, deshacer)`). No preguntes antes.

### 7.10 Estados

Siempre tres: cargando (`Skeleton`), vacío (`EmptyState` con ícono y frase corta que dice qué
hacer) y error (mensaje + "Reintentar").

## 8. Flujo de trabajo: primero Storybook

1. Toda pieza nueva o rediseño se prueba primero en Storybook, por separado.
2. Las ideas van en historias de exploración con una historia **Comparar** (versiones lado a
   lado) y controles (`argTypes`). Cada versión recibe las mismas props que el componente
   real, así se intercambia sin tocar la página. Cuando una se elige, se lleva a la app y la
   exploración se borra.
3. Historias por capa: Fundamentos (tokens, tipografía) → Componentes → piezas del dominio →
   Páginas (la app real, con el store con datos de prueba).
4. El tema claro/oscuro se cambia desde la barra de Storybook (decorador en `preview.jsx`).

## 9. Accesibilidad

- `aria-label` en todo botón de ícono; `role="dialog"` + `aria-modal` en modales; Esc cierra.
- `role="radiogroup"`/`radio` para elegir una opción, `role="checkbox"` para marcar,
  `role="combobox"`/`listbox` en `Select`, `role="menu"` en `Menu`, `aria-pressed` en chips.
- Foco visible con teclado (`:focus-visible` en `@layer base`).
- **Cursor de mano en todo lo clicable** (`button`, `a[href]`, `label[for]` y roles `button`,
  `option`, `radio`, `checkbox`, `switch`, `tab`, `combobox`…), con una regla en
  `@layer base` de `design.css`: Tailwind v4 ya no la pone en los botones. Lo desactivado,
  `not-allowed`. Las utilidades (`cursor-grab` en los agarres, `cursor-crosshair` para crear
  arrastrando) ganan porque están en una capa posterior. No pongas `cursor-pointer` a mano.
- Lo que solo se ve por color lleva texto `sr-only`.

## 10. Checklist antes de entregar

- [ ] Solo tokens; ningún hex suelto salvo colores de datos y acentos.
- [ ] Una sola acción principal; sin metadatos que no ayuden a decidir.
- [ ] Botones de ícono con `label`; ningún `title=` nativo.
- [ ] Modales con `MorphDialog`; lo que viaja es idéntico en ambos lados; lo que no viaja está
      fuera del trigger.
- [ ] Sin saltos: abre y cierra con la lista desplazada (también la última fila) y con el
      cursor sobre el panel.
- [ ] Nada cambia de golpe (formas, números, botones que entran y salen, vistas previas).
- [ ] Arrastra cada panel hacia su origen: va recto, toma su aspecto, cae exacto y aparece el
      borde de acento.
- [ ] Cabe en 1024×600 y en 375 de ancho; probado en claro y oscuro.
- [ ] Estados de carga, vacío y error.
- [ ] Historia en Storybook; lint y build sin errores.

## 11. Llevar este diseño a otra app

Requisitos: React 18/19, Tailwind CSS v4, `framer-motion` 11+ (o `motion`, importando desde
`motion/react`) y `react-hot-toast` (avisos).

1. **Copia `reference/design/` a `src/design/`** y crea el alias `@/design` (Vite:
   `resolve.alias`; `jsconfig.json`: `paths`). Trae tokens, componentes, morph, avisos e
   íconos; no depende de nada más.
2. **Importa `design/design.css` una vez** en la entrada (ya incluye `@import "tailwindcss"`).
   Si el proyecto ya tiene su CSS, deja solo los bloques `:root`, `.dark` y `@theme inline`.
3. **Monta `<Toaster />`** una vez en la raíz.
4. **Tema:** guarda la preferencia (claro / oscuro / automático) y aplícala con un script en
   `index.html` (antes de pintar) y un `useLayoutEffect` que siga al sistema en automático.
   Acento opcional con `patterns/accents.js`.
5. **Patrones:** copia de `reference/patterns/` lo que necesites (`InlineSearch`,
   `PanelParts`, `useDebouncedValue`, `accents`).
6. **Storybook** (React + Vite): `npm i -D storybook @storybook/react-vite
   @storybook/addon-docs @storybook/addon-a11y`; `.storybook/main.js` apuntando a
   `src/stories/**`; `preview.jsx` importa el CSS y aplica `dark` desde la barra; en ESLint,
   apaga `react-refresh/only-export-components` para `.storybook/**` y `src/stories/**`.
7. Sigue §1–§10 para cada pantalla.

## 12. Apéndice: este proyecto (generador de horarios UdeA)

Ejemplo completo de todo lo anterior, en `frontend/src`:

| Qué | Dónde |
|---|---|
| Entrada (`/`) y tema | `main.jsx`, `app/App.jsx`, script de `index.html` |
| Inicio: fondo animado con dither a la izquierda (desde tablet; en móvil solo el panel) y panel de 480 px a la derecha con facultad y programa | `app/Onboarding.jsx`, `app/onboarding/DitherBackground.jsx` (+ `dither.js`; la firma "UdeA" usa Dancing Script, cargada en `index.html`) |
| Espacio de trabajo: barra lateral + semana, móvil con selector flotante | `app/Workspace.jsx` |
| Teléfono: semana de un día con pestañas y deslizamiento, miniatura flotante | `app/mobile/MobileWeek.jsx`, `MiniWeek.jsx`, `useMediaQuery.js`; `WeekGrid` con `days` y `showDayHeader={false}` |
| Barra lateral: buscar, opciones (Horario / Filtros), limpiar, perfil | `app/sidebar/Sidebar.jsx`, `OptionsMorph.jsx`, `ProfileMorph.jsx`, `InlineSearch.jsx`, `PanelParts.jsx`, `filters.js` |
| Materia en modo manual (fila → popover de grupos, arrastrable) | `app/sidebar/ManualSubject.jsx`, `design/schedule/SubjectGroupsMorph.jsx` (indicador punto ↔ cuadro, §7.6) |
| Semana | `design/schedule/WeekGrid.jsx`: `fill` (las horas llenan el alto, mínimo 40 px), línea y etiqueta de la última hora con 12 px de margen, `tone="page"`, `dayLines={false}`, vista previa animada (§7.7), huecos para soltar, crear bloques arrastrando |
| Exportar (PNG/PDF) | `app/ExportMorph.jsx` + `useExportSchedule` en `app/hooks.js` |
| Lógica pura (eventos, choques, huecos) | `app/scheduleLogic.js` |
| Estado | `store/` (zustand persistido: selección, modo, horarios, bloques, tema, acento, arrastre). Con `version` + `migrate` para cambiar valores guardados una sola vez (ej. la v2 deja el arrastre de materias y los bloques personales apagados por defecto) |
| Historias | `stories/` (Fundamentos, Componentes, Horario, Páginas/App) |
