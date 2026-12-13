# Para Jhade ❤️ Eres mi persona favorita

Página romántica hecha a mano para recordarle a Jhade cuánto la amo. Tiene una carta, la historia de nuestros anillos de promesa, razones para amarla, nuestras canciones, nuestros recuerdos y un video de ella, porque me encanta verla feliz.

**Página en vivo:**  
https://alexanderseguraguevara-prog.github.io/para-jhade/

No necesita instalación ni conexión a internet: todo funciona en local.

## Secciones

1. **Portada** — «Te amo, Jhade» y la foto juntos.
2. **Mi carta** — lo que siento por ella, para releerlo cuando quiera.
3. **Anillos de promesa** — la foto de los anillos y el texto con su nombre completo.
4. **Razones para amarte** — un corazón que muestra una razón distinta cada vez.
5. **Canciones** — «Mi Persona Favorita» (Río Roma) y «Adore You» (Harry Styles), con reproductor propio.
6. **Recuerdos** — galería de fotos.
7. **Verte feliz** — el video de ella y la promesa de buscar su sonrisa.
8. **Promesas** — lo que quiero darle siempre.
9. **El único fin** — recordarle cuánto la amo y que ese amor crece cada día.
10. **Final** — un botón que lanza corazones.

## Cómo abrirlo

### Opción recomendada: VS Code + Live Server

1. Abre la carpeta `Calendario-Jhade` en VS Code.
2. Instala la extensión **Live Server** si no la tienes.
3. Haz clic derecho sobre `index.html` y elige **Open with Live Server**.
4. Se abrirá en el navegador. Para cerrarlo, detén el servidor desde VS Code.

### Opción rápida

Haz doble clic en `index.html`. También funciona, pero Live Server evita restricciones del navegador con algunos archivos locales.

> Usa Chrome, Edge, Firefox o Safari actualizados.

## Estructura

```
Calendario-Jhade/
├── index.html              Página principal
├── css/
│   └── amor.css            Estilos, animaciones y responsive
├── js/
│   └── amor.js             Corazoncitos, razones, reproductores y confeti
├── assets/
│   ├── images/             Fotos, anillos y poster del video
│   ├── music/              mi-persona-favorita.mp3 y adore-you.mp3
│   └── videos/             nuestro-video.mp4
└── README.md
```

## Cómo personalizar

### Textos

Todo el contenido está en `index.html`. Busca la sección que quieras cambiar (`#carta`, `#anillos`, `#video`, etc.) y edita el texto directamente.

Las 12 razones están en el arreglo `reasons` dentro de `js/amor.js`.

### Fotos

Están en `assets/images/`:

| Archivo | Uso |
| --- | --- |
| `photo-juntos.jpg` | Portada y galería |
| `nosotros-formal.jpg` | Galería |
| `jhade-cafe.jpg` | Galería |
| `jhade-selfie.jpg` | Galería |
| `anillos-promesa.jpg` | Sección de los anillos |
| `video-poster.jpg` | Imagen previa al video |

Puedes reemplazarlas por otras con el mismo nombre (JPG, PNG o WebP) sin tocar el código. Idealmente que pesen menos de 1 MB.

### Canciones

Están en `assets/music/`:

- `mi-persona-favorita.mp3`
- `adore-you.mp3`

Para cambiarlas, reemplaza los archivos o actualiza la ruta en el `src` del `<audio>` correspondiente en `index.html`.

Los navegadores no permiten reproducir audio automáticamente sin un clic, así que las canciones empiezan cuando se pulsa play.

### Video

Está en `assets/videos/nuestro-video.mp4`, en formato vertical (720×1280) y MP4 H.264 para que funcione en cualquier navegador. Para cambiarlo, reemplaza el archivo y, si quieres, actualiza `assets/images/video-poster.jpg` con un fotograma del nuevo video.

### Colores y estilo

Los colores principales están al inicio de `css/amor.css`:

```css
--pink: #ff9ec7;
--cream: #fff6ec;
--gold: #f7c873;
--red: #c73b5a;
```

## Publicación en GitHub Pages

El repositorio es **público** y GitHub Pages publica automáticamente la rama `main`:

```powershell
git add .
git commit -m "Actualización de la página"
git push
```

En unos minutos los cambios aparecen en la página en vivo.

## Nota sobre las canciones

Las canciones pertenecen a sus artistas y sellos. Aquí se usan únicamente como dedicatoria personal. Si el repositorio se comparte masivamente, conviene reemplazarlas por música libre de derechos o enlazar a un servicio de streaming.

Hecha con amor para Jhade. ❤️
