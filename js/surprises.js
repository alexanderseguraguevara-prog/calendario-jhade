/* ============================================================
   SORPRESAS DEL CALENDARIO
   ------------------------------------------------------------
   Aquí puedes editar TODO el contenido de las 24 puertas.
   Cada objeto representa un día y su tipo de sorpresa.

   Tipos disponibles:
   - letter   : carta romántica (paragraphs)
   - poem     : poema (lines)
   - photo    : fotografía / ilustración (image, caption)
   - reasons  : lista de razones (reasons)
   - coupon   : cupón de cita (description, terms, code)
   - memory   : recuerdo especial (date, text, image opcional)
   - song     : melodía con dedicatoria (melody, lyrics)
   - video    : dedicatoria cinematográfica (frames o video)
   - finale   : sorpresa final del día 24

   Para usar tus propias fotos:
   1. Guarda tus imágenes en assets/images/
   2. Cambia el valor de "image" por la ruta, por ejemplo:
      image: "assets/images/nuestra-foto.jpg"
   ============================================================ */

window.SURPRISES = [
  {
    day: 1,
    type: "letter",
    eyebrow: "Día 1 · Una carta para ti",
    title: "El día que llegaste",
    subtitle: "Hay días que no sabes que van a cambiarlo todo... y luego llegas tú.",
    paragraphs: [
      "Jhade, antes de ti yo pensaba que la Navidad era luces, nieve y regalos. Ahora sé que la Navidad también eres tú: la forma en que te ríes, cómo se te iluminan los ojos cuando algo te emociona y esa manera tan tuya de hacer que cualquier lugar se sienta como casa.",
      "Quería empezar este calendario recordándote algo sencillo: me alegra muchísimo que existas. Me alegra que el mundo te haya puesto en mi camino. Y me alegra poder decirte, un día más, que te elijo."
    ],
    signature: "Con todo mi amor, para ti."
  },
  {
    day: 2,
    type: "poem",
    eyebrow: "Día 2 · Un poema",
    title: "Tus ojos",
    subtitle: "Para la persona que convirtió lo cotidiano en magia.",
    lines: [
      "En tus ojos aprendí",
      "que la calma también tiene color,",
      "que un instante puede durar toda la vida",
      "si lo miro contigo.",
      "",
      "Y si el mundo se apaga,",
      "yo sé dónde encontrar la luz:",
      "en esa forma tan tuya de mirarme,",
      "como si yo fuera tu lugar favorito."
    ],
    signature: "Siempre tuyo."
  },
  {
    day: 3,
    type: "photo",
    eyebrow: "Día 3 · Un recuerdo",
    title: "Nuestra primera foto juntos",
    subtitle: "El frío se vuelve bonito cuando tengo tu mano para calentarla.",
    image: "assets/images/photo-juntos.jpg",
    alt: "Foto de nosotros dos juntos, sonriendo.",
    caption: "Tú y yo, juntos ❤",
    note: "Nuestra primera foto juntos, guardada para siempre."
  },
  {
    day: 4,
    type: "reasons",
    eyebrow: "Día 4 · Razones",
    title: "Cinco razones (de mil)",
    subtitle: "Podría escribir un libro entero, pero empecemos por estas.",
    reasons: [
      "Porque tu risa es mi sonido favorito del mundo.",
      "Porque me haces querer ser una mejor persona sin pedírmelo.",
      "Porque contigo hasta un día gris tiene luz.",
      "Porque tus abrazos son el único lugar donde el tiempo se detiene.",
      "Porque eres tú. Y con eso me basta y me sobra."
    ]
  },
  {
    day: 5,
    type: "coupon",
    eyebrow: "Día 5 · Cupón de amor",
    title: "Un abrazo de 20 segundos",
    subtitle: "De esos que curan cualquier día difícil.",
    description: "Canjeable a cualquier hora, en cualquier lugar. Incluye apretar fuerte, respirar hondo y no soltarte hasta que el mundo vuelva a estar en calma.",
    terms: "Válido para un uso ilimitado. No caduca nunca. Se recomienda canjear con frecuencia.",
    code: "ABRAZO-20"
  },
  {
    day: 6,
    type: "memory",
    eyebrow: "Día 6 · Un recuerdo",
    title: "La risa que se volvió mi lugar favorito",
    subtitle: "No recuerdo qué era tan gracioso. Sí recuerdo que no podía dejar de mirarte.",
    date: "Un día cualquiera que se volvió inolvidable",
    text: "Nos reímos hasta que nos dolió la barriga y, en medio de todo, pensé: ojalá esta sea mi vida para siempre. Tú, riéndote sin control, y yo sin poder creer la suerte que tengo.",
    note: "Los mejores recuerdos no siempre tienen fecha. Tienen tu nombre."
  },
  {
    day: 7,
    type: "song",
    eyebrow: "Día 7 · Nuestra canción",
    title: "Nuestra melodía",
    subtitle: "Dale play, cierra los ojos y piensa en nosotros.",
    melody: "nuestra",
    lyrics: [
      "Si la noche se hace larga,",
      "tu nombre es mi canción.",
      "Si el invierno se vuelve frío,",
      "tu abrazo es mi rincón.",
      "",
      "Y aunque cambie el mundo entero,",
      "yo te vuelvo a elegir.",
      "Cada diciembre, cada invierno,",
      "cada latido de mí."
    ],
    note: "Puedes añadir tu propia canción en assets/music y reproducirla aquí si lo deseas."
  },
  {
    day: 8,
    type: "poem",
    eyebrow: "Día 8 · Un poema",
    title: "Contigo",
    subtitle: "La palabra más bonita que he aprendido.",
    lines: [
      "Contigo los domingos saben a hogar,",
      "las tardes a aventura",
      "y los silencios a conversación.",
      "",
      "Contigo no necesito que el mundo sea perfecto:",
      "me basta con que estés tú,",
      "con esa sonrisa que me desarma",
      "y ese corazón que me hace bien."
    ],
    signature: "Te quiero, Jhade."
  },
  {
    day: 9,
    type: "photo",
    eyebrow: "Día 9 · Una noche especial",
    title: "Nuestra noche",
    subtitle: "Hay fotos que no solo guardan un momento: guardan una promesa.",
    image: "assets/images/nosotros-formal.jpg",
    alt: "Nosotros dos, elegantes, sonriendo juntos.",
    caption: "Tú y yo, listos para todo ❤",
    note: "No importa la ocasión: si es contigo, cualquier noche se vuelve especial."
  },
  {
    day: 10,
    type: "letter",
    eyebrow: "Día 10 · Una carta para ti",
    title: "Lo que admiro de ti",
    subtitle: "Hay cosas de ti que quiero que nunca olvides.",
    paragraphs: [
      "Admiro tu forma de cuidar a los que quieres, incluso cuando estás cansada. Admiro que seas fuerte sin dejar de ser tierna, que tengas opiniones propias y que defiendas lo que sientes con esa mezcla de dulzura y carácter que solo tú tienes.",
      "Admiro que me escuches de verdad, que recuerdes los detalles pequeños y que hagas que las cosas ordinarias se sientan especiales. Y admiro, sobre todo, que sigas eligiéndome incluso en mis días más torpes.",
      "Eres la persona más increíble que conozco, Jhade. No lo digo para quedar bien: lo digo porque es la verdad."
    ],
    signature: "Orgulloso de ti, siempre."
  },
  {
    day: 11,
    type: "coupon",
    eyebrow: "Día 11 · Cupón de amor",
    title: "Cena a la luz de las velas",
    subtitle: "Tú, yo, comida rica y cero prisa.",
    description: "Una noche para nosotros: tu comida favorita, velas, música suave y postre. Sin teléfonos en la mesa, sin reloj, sin prisa.",
    terms: "Incluye mirarte como si fuera la primera vez y recordarte lo mucho que te amo. Reserva con un beso.",
    code: "CENA-11"
  },
  {
    day: 12,
    type: "video",
    eyebrow: "Día 12 · Un recuerdo en movimiento",
    title: "Un beso en movimiento",
    subtitle: "Dale play y recibe este beso cada vez que quieras.",
    video: "assets/videos/nuestro-video.mp4",
    vertical: true,
    poster: "assets/images/video-poster.jpg",
    note: "No es una película larga, pero es de mis videos favoritos tuyos."
  },
  {
    day: 13,
    type: "reasons",
    eyebrow: "Día 13 · Razones",
    title: "Diez cosas que me enamoran de ti",
    subtitle: "Y me quedaría corto.",
    reasons: [
      "Tu sonrisa cuando te da vergüenza sonreír.",
      "Cómo te brillan los ojos cuando hablas de lo que amas.",
      "Tu voz cuando estás medio dormida.",
      "Que siempre encuentras la manera de hacerme reír.",
      "Lo mucho que quieres a tu gente.",
      "Tu forma de abrazar, como si no quisieras soltarme.",
      "Que seas tan tú, sin pedir permiso.",
      "Nuestras conversaciones largas sin importar la hora.",
      "Cómo me miras cuando crees que no me doy cuenta.",
      "Que, aun con todo, sigues siendo mi persona favorita."
    ]
  },
  {
    day: 14,
    type: "photo",
    eyebrow: "Día 14 · Nuestro lugar",
    title: "Mi lugar favorito",
    subtitle: "No es un sitio. Es donde estás tú.",
    image: "assets/images/jhade-selfie.jpg",
    alt: "Jhade sonriendo, con su camiseta de Baby Yoda.",
    caption: "Mi lugar favorito tiene tu cara ❤",
    note: "No importa dónde estemos: si estás tú, estoy en casa."
  },
  {
    day: 15,
    type: "poem",
    eyebrow: "Día 15 · Un poema",
    title: "Invierno contigo",
    subtitle: "El frío de afuera no tiene nada que hacer contra nosotros.",
    lines: [
      "Que caiga la nieve,",
      "que el viento sople sin parar.",
      "Yo tengo tu mano",
      "y un corazón que no se va a mover.",
      "",
      "Que pase diciembre,",
      "que pasen los años también.",
      "Mientras sigas aquí,",
      "cada invierno será mi verano."
    ],
    signature: "Contigo, siempre."
  },
  {
    day: 16,
    type: "letter",
    eyebrow: "Día 16 · Una carta para ti",
    title: "Gracias por existir",
    subtitle: "A veces el universo acierta de una forma increíble.",
    paragraphs: [
      "Gracias por los buenos días que empiezan con tu mensaje. Gracias por las noches en las que me quedo pensando en ti con una sonrisa tonta. Gracias por tu paciencia, por tu cariño y por todas esas pequeñas cosas que haces sin darte cuenta y que me hacen quererte más.",
      "No sé qué hice para merecerte, pero pienso aprovecharlo todos los días. Quiero estar ahí en tus logros, en tus días difíciles, en tus planes raros y en tus sueños más grandes.",
      "Gracias por existir, Jhade. De verdad."
    ],
    signature: "Gracias por ser mi persona."
  },
  {
    day: 17,
    type: "coupon",
    eyebrow: "Día 17 · Cupón de amor",
    title: "Tarde de películas y mimos",
    subtitle: "Manta, palomitas y tú pegada a mí.",
    description: "Elige la película (sí, incluso esa que has visto mil veces). Yo me encargo de las mantas, las palomitas y de abrazarte durante toda la película.",
    terms: "No se permite mirar el teléfono. Sí se permite quedarse dormido en mi hombro.",
    code: "MIMOS-17"
  },
  {
    day: 18,
    type: "memory",
    eyebrow: "Día 18 · Un recuerdo",
    title: "La noche que bailamos",
    subtitle: "Sin música, sin público, sin nada más que nosotros.",
    date: "Una noche que se quedó conmigo",
    text: "Bailamos en medio de la cocina, riéndonos de nuestros propios pasos. No había luces de colores ni nieve cayendo, pero juro que en ese momento todo brillaba. Así se siente quererte: como bailar sin saber los pasos y aun así no querer que termine.",
    image: "assets/images/photo-coffee.svg",
    alt: "Ilustración de dos tazas de café humeantes con corazones.",
    note: "Nuestros momentos favoritos nunca fueron los planeados."
  },
  {
    day: 19,
    type: "song",
    eyebrow: "Día 19 · A bailar",
    title: "Cascabel, versión Jhade",
    subtitle: "Porque contigo hasta la canción más tonta es nuestra.",
    melody: "jingle",
    lyrics: [
      "Cascabel, cascabel,",
      "tú eres mi regalo fiel.",
      "Si me das un beso,",
      "yo te doy dos,",
      "y bailamos los dos.",
      "",
      "Navidad, Navidad,",
      "qué bonita es tu risa.",
      "Si me das la mano,",
      "yo te doy mi vida,",
      "y bailamos los dos."
    ],
    note: "Si te ríes escuchándola, misión cumplida."
  },
  {
    day: 20,
    type: "photo",
    eyebrow: "Día 20 · Tu sonrisa",
    title: "Mi atardecer favorito",
    subtitle: "El sol se pone, pero tú sigues brillando.",
    image: "assets/images/jhade-cafe.jpg",
    alt: "Jhade sonriendo en una cafetería, con su té y un postre.",
    caption: "Esa sonrisa que me alegra hasta los días grises ☕",
    note: "Y sí, también me encanta verte feliz con un café y un postre."
  },
  {
    day: 21,
    type: "poem",
    eyebrow: "Día 21 · Un poema",
    title: "Eres mi hogar",
    subtitle: "No el lugar. La persona.",
    lines: [
      "Hogar no es una dirección,",
      "ni una puerta, ni un tejado.",
      "Hogar es esa calma",
      "que aparece cuando llegas.",
      "",
      "Es tu risa en la mañana,",
      "tu mano buscando la mía,",
      "tu voz diciendo mi nombre",
      "como si fuera una canción.",
      "",
      "Y si alguna vez me pierdo,",
      "ya sé dónde volver:",
      "a ti, mi Jhade,",
      "mi lugar en el mundo."
    ],
    signature: "Mi hogar eres tú."
  },
  {
    day: 22,
    type: "letter",
    eyebrow: "Día 22 · Una carta para ti",
    title: "Nuestro futuro",
    subtitle: "Todavía nos quedan muchísimos diciembres por vivir.",
    paragraphs: [
      "Me imagino un futuro con muchas cosas: una casa que se sienta nuestra, mañanas sin prisa, planes improvisados, canciones que se vuelvan nuestras y una mesa donde siempre haya un sitio para ti y otro para mí.",
      "No sé exactamente cómo será todo, pero sí sé con quién quiero descubrirlo. Quiero seguir construyendo recuerdos contigo, seguir aprendiendo a quererte mejor y seguir eligiéndote cuando sea fácil y cuando no lo sea.",
      "Lo que viene no me asusta si estás tú. Al contrario: me emociona."
    ],
    signature: "Contigo, todo lo que viene."
  },
  {
    day: 23,
    type: "coupon",
    eyebrow: "Día 23 · Cupón de amor",
    title: "Una cita sorpresa",
    subtitle: "Yo me encargo de todo. Tú solo tienes que llegar.",
    description: "Un día entero pensado para ti: un plan que no te esperas, tu comida favorita y un recuerdo nuevo para nuestra colección. Solo necesito que te pongas guapa (aunque siempre lo estás).",
    terms: "Canjeable cualquier fin de semana. No se revela el destino hasta el último momento.",
    code: "SORPRESA-23"
  },
  {
    day: 24,
    type: "finale",
    eyebrow: "Día 24 · La sorpresa más grande",
    title: "Feliz Navidad, mi Jhade",
    subtitle: "24 días después, sigo eligiéndote con la misma emoción del primer día.",
    paragraphs: [
      "Llegaste al final de este calendario, pero en realidad esto es solo el principio. Cada puerta que abriste fue una excusa para recordarte algo que ya sabes, pero que nunca me cansaré de decir: te amo.",
      "Te amo en las mañanas tranquilas y en las noches largas. Te amo cuando ríes y cuando estás seria. Te amo en tus mejores días y en los que no lo son tanto. Te amo por todo lo que eres y por todo lo que todavía vamos a ser.",
      "Gracias por este año, por tu paciencia, por tu cariño y por hacerme sentir que el amor de verdad existe. Eres mi regalo favorito, Jhade. No solo en Navidad: todos los días del año.",
      "Y si algún día dudas de algo, vuelve a este calendario y recuerda que hay alguien que te elige, te admira y te ama más de lo que sabe decir con palabras."
    ],
    signature: "Te amo hoy, mañana y siempre.",
    ps: "P.D. El día 24 no era el final. Era la promesa de todos los días que nos faltan."
  }
];
