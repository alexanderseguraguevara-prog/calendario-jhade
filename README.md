# Para Jhade ❤️ Eres mi persona favorita

Una página romántica y sencilla para recordarle a Jhade cuánto la amo: una carta, la historia de nuestros anillos de promesa, razones para amarla, nuestras canciones, nuestras fotos y un video de ella, porque me encanta verla feliz.

La página principal es `index.html`. El calendario de Adviento anterior quedó guardado como respaldo en `calendario.html` (sigue funcionando con `css/styles.css` y `js/script.js`).

No necesita instalación ni conexión a internet. Todo funciona en local. En GitHub Pages se publica automáticamente desde la rama `main`.

## Cómo abrirlo

### Opción recomendada: VS Code + Live Server

1. Abre la carpeta `Calendario-Jhade` en VS Code.
2. Instala la extensión **Live Server** si no la tienes.
3. Haz clic derecho sobre `index.html` y elige **Open with Live Server**.
4. Se abrirá en el navegador. Para cerrarlo, detén el servidor desde VS Code.

### Opción rápida

Haz doble clic en `index.html`. También funciona, pero Live Server evita restricciones del navegador con algunos archivos locales.

> Usa Chrome, Edge, Firefox o Safari actualizados. El escenario 3D necesita WebGL.

## Estructura

```
Calendario-Jhade/
├── index.html              Página principal para Jhade (carta, canciones, fotos y video)
├── calendario.html         Calendario de Adviento anterior (respaldo)
├── css/
│   ├── amor.css            Estilos de la página principal
│   └── styles.css          Estilos del calendario anterior
├── js/
│   ├── amor.js             Corazoncitos, razones, reproductores y confeti
│   ├── script.js           Escena 3D del calendario anterior
│   └── surprises.js        Las 24 sorpresas del calendario (editable)
├── assets/
│   ├── images/             Fotos reales e ilustraciones
│   ├── libs/
│   │   └── three.min.js    Three.js r128 local (para el calendario)
│   ├── music/              Canciones: mi-persona-favorita.mp3 y adore-you.mp3
│   └── videos/             nuestro-video.mp4
└── README.md
```

## Controles de la página principal

- **Botón de la portada**: reproduce «Mi Persona Favorita» y baja a la sección de canciones.
- **Reproductores**: play/pausa y barra de progreso en cada canción; solo suena una a la vez.
- **Corazón de las razones**: muestra otra razón para amarla.
- **Botón final**: lanza corazones de confeti.

## Controles del calendario (`calendario.html`)

- **Nota musical**: activa o pausa la música navideña generada con Web Audio.
- **Modo prueba**: desbloquea las 24 puertas para revisar todo el calendario.
- **Flecha circular**: borra el progreso guardado y reinicia el calendario.
- **Toca una puerta iluminada**: abre la sorpresa del día.
- **Esc** o la **X**: cierra la sorpresa.

El progreso se guarda en `localStorage`, separado por temporada. Si el calendario se abre en enero, sigue contando como diciembre del año anterior.

## Cómo personalizar las sorpresas

Todo el contenido está en `js/surprises.js`. Cada objeto es un día:

```js
{
  day: 1,
  type: "letter",
  eyebrow: "Día 1 · Una carta",
  title: "El día que llegaste",
  subtitle: "Una pequeña historia para empezar.",
  paragraphs: ["Primer párrafo...", "Segundo párrafo..."],
  signature: "Con todo mi amor."
}
```

Tipos disponibles:

| Tipo | Campos principales |
| --- | --- |
| `letter` | `paragraphs`, `signature` |
| `poem` | `lines`, `signature` |
| `photo` | `image`, `alt`, `caption`, `note` |
| `reasons` | `reasons` |
| `coupon` | `description`, `terms`, `code` |
| `memory` | `date`, `text`, `image`, `note` |
| `song` | `melody`, `lyrics`, `note` |
| `video` | `frames` o `video`, `note` |
| `finale` | `paragraphs`, `signature`, `ps` |

Puedes cambiar textos, títulos, firmas y el orden de los días sin tocar `script.js`.

### Fotos

Sustituye las ilustraciones de `assets/images/` por tus propias fotos (JPG, PNG o WebP) y actualiza la ruta en `surprises.js`:

```js
image: "assets/images/nuestra-foto.jpg",
alt: "Nosotros en el primer invierno"
```

Las imágenes actuales combinan fotos reales e ilustraciones. Las fotos están en:

| Archivo | Día |
| --- | --- |
| `photo-juntos.jpg` | 3 |
| `nosotros-formal.jpg` | 9 |
| `jhade-selfie.jpg` | 14 |
| `jhade-cafe.jpg` | 20 |

Los SVG que quedan (`photo-coffee.svg`, etc.) son ilustraciones de apoyo. Se recomienda que las fotos no pesen demasiado (idealmente menos de 1 MB) para que el calendario siga ligero; las incluidas pesan entre 80 y 215 KB.

### Música

La música de fondo y las melodías de las canciones son generadas por el navegador con Web Audio; no dependen de archivos. Si quieres usar una canción real:

1. Copia tu archivo en `assets/music/`.
2. Añade un reproductor de audio propio o modifica `MusicEngine` en `js/script.js` para reproducir ese archivo.
3. Ten en cuenta que algunos navegadores bloquean el audio automático hasta que la persona hace clic.

### Videos

El día 12 ya usa un video real en formato vertical: `assets/videos/nuestro-video.mp4`. Para cambiarlo:

1. Copia tu video en `assets/videos/`.
2. En `js/surprises.js`, dentro del día 12, actualiza la propiedad `video`:

```js
video: "assets/videos/nuestro-video.mp4",
vertical: true,
poster: "assets/images/video-poster.jpg"
```

Usa `vertical: true` si el video es de teléfono en vertical; así la pantalla del cine se adapta. `poster` es la imagen que se ve antes de dar play (opcional). Si el navegador no puede reproducirlo, se muestra un aviso en lugar del reproductor.

El video actual está en MP4 H.264, vertical (720×1280) y dura unos segundos, así que funciona en prácticamente cualquier navegador. También puedes volver a la dedicatoria animada quitando `video` y añadiendo de nuevo `frames`.

### Fecha de desbloqueo

Las puertas se desbloquean según el día del mes de diciembre. La temporada se calcula en `getSeasonYear()` dentro de `js/script.js`. El modo prueba sirve para ver todo sin esperar a diciembre.

### Colores y estilo

Los colores principales están en `css/styles.css`:

```css
--pink: #ff9ec7;
--cream: #fff6ec;
--gold: #f7c873;
--red: #c73b5a;
--green: #2f6b52;
```

Cambia esos valores para adaptar el ambiente. La escena 3D también tiene colores propios dentro de `js/script.js` (casa, tejado, luces).

## Antes de regalarlo

- [ ] Revisar los 24 textos de `js/surprises.js`.
- [ ] Revisar que las fotos y el video se vean bien en el teléfono donde se va a abrir.
- [ ] Cambiar las ilustraciones por fotos reales si se desea.
- [ ] Probar en el mismo navegador y dispositivo donde se va a abrir.
- [ ] Probar el botón de música y el modo prueba.
- [ ] Comprobar que las puertas del 1 al 24 abren y cierran bien.
- [ ] Revisar el día 24: confeti, carta final y botón de repetir.
- [ ] Borrar el progreso con el botón de reinicio antes de entregarlo.

## Solución de problemas

- **No se ve la casita**: comprueba que `assets/libs/three.min.js` existe y que el navegador tiene WebGL activo. Prueba con Chrome o Edge actualizado.
- **No suena la música**: los navegadores exigen una interacción. Pulsa el botón de música o el botón de inicio.
- **Una foto no aparece**: revisa que la ruta en `surprises.js` coincide exactamente con el nombre y la extensión del archivo.
- **El video no se reproduce**: usa MP4 H.264 y comprueba que la ruta es correcta.
- **Quiero empezar de cero**: pulsa el botón de flecha circular o borra las claves `jhade-advent-*` de `localStorage`.

Hecho con amor para Jhade. ❤️
