const lessonTabs = [
  `G|----------------|
D|------------0---|
A|--------0-------|
E|----0-----------|`,
  `G|----------------|
D|----------------|
A|----------------|
E|0---0---0---0---|`,
  `G|----------------|
D|----------------|
A|-----2-3-4-------|
E|-1-2-3-4---------|`,
  `G|----------------|
D|----------------|
A|----------------|
E|0-0-0-0-0-0-0-0-|`,
  `G|----------------2-4-|
D|------------2-4-----|
A|----2-3-5-----------|
E|-3------------------|`,
  `G|----------------|
D|----0-------0---|
A|--------2-------|
E|-3------0-------|`,
  `G|----------------|
D|----------2-2---|
A|--2-2-2-2-------|
E|----------------|`,
  `G|----------------|
D|----------------|
A|------0---------|
E|0---x---0---x---|`,
  `G|----------------|
D|--------5-7-----|
A|----5-7---------|
E|-5-8------------|`,
  `G|----------------|
D|------2-----2---|
A|--2-------2-----|
E|0-----0---------|`,
  `G|----------------|
D|----2-4---------|
A|2-4-------------|
E|----------------|`,
  `G|----------------|
D|------2-4-2-----|
A|--2-4-------4-2-|
E|0---------------|`,
  `G|----------------|
D|--------7-------|
A|----7-----------|
E|0-------0-------|`,
  `G|----------------|
D|------x-----x---|
A|--5-------5-----|
E|----x-----x-----|`,
  `G|----------------|
D|--------2-3-5---|
A|----3-5---------|
E|-5--------------|`,
  `G|----------------|
D|----5-------4---|
A|--------3-------|
E|-3------3-------|`,
  `G|----------------|
D|----------------|
A|----------------|
E|0-0-0-0-0-0-0-0-|`,
  `G|----------------|
D|--------7-------|
A|----7-----------|
E|0-------0-------|`,
  `G|----------------|
D|----------2-3-5-|
A|------2-3-------|
E|-3-5------------|`,
  `G|----------------|
D|------2---2-----|
A|--0-0---0---0---|
E|----------------|`,
  `G|----------------|
D|------2-----4---|
A|--2-2---2-2-----|
E|----------------|`,
  `G|----------------|
D|------2-4-2-----|
A|--2-4-------4-2-|
E|0---------------|`
];

const lessonFingerings = [
  "Mano izquierda libre. Toca cuerdas al aire con indice y medio de la mano derecha.",
  "Mano izquierda libre. Mano derecha alternada: i-m-i-m.",
  "Usa 1-2-3-4 por traste: indice, medio, anular y menique.",
  "Mano derecha alternada constante: i-m-i-m en corcheas.",
  "Digitacion sugerida: 2 en G, 4 en A/B, 1 en C, 3 en D, 1 en E, 3 en F#.",
  "G mayor: 2-4-1. E menor: 1-3-0 o 1-3-4 segun posicion.",
  "Usa la digitacion mas estable posible y prioriza continuidad sobre velocidad.",
  "Apoya y levanta con izquierda; derecha descansa sobre cuerda vecina para mutear.",
  "A menor pentatonica: 1-4 en E, 1-3 en A, 1-3 en D.",
  "Mantene la raiz con dedo 1 y resoluciones con 3 o 4.",
  "Canta primero y busca la posicion mas corta antes de tocar.",
  "Elegi digitacion que minimice saltos y mantenga el pulso.",
  "Raiz con 1, octava con 3 o 4 segun apertura.",
  "Raiz con 1 o 2, ghost notes con mano relajada y apagado rapido.",
  "A menor: 1-3-4 en E y A, luego 1-3-4 en D.",
  "Triadas con 1-2-4 o 1-3-4 segun comodidad.",
  "Usa alternancia fija de mano derecha; izquierda relajada sobre una sola nota.",
  "Slap con pulgar relajado, pop con indice y muting con palma.",
  "Planea posiciones por acorde para no correr atras de la linea.",
  "Cuenta en voz alta y prepara dedos antes de cada ataque.",
  "Repite un motivo con una digitacion constante entre secciones.",
  "Conserva la digitacion que te deje sonar mas limpio de principio a fin."
];

const lessonRhythms = [
  "Pulso: negras. Conteo: 1 2 3 4.",
  "Pulso: negras. Conteo: 1 2 3 4 | 1 2 3 4.",
  "Pulso: negras lentas. Una nota por pulso.",
  "Pulso: corcheas. Conteo: 1 y 2 y 3 y 4 y.",
  "Pulso: negras parejas. Sube y baja sin cortar el tempo.",
  "Pulso: negras. Cada arpegio ocupa un compas.",
  "Pulso libre segun la cancion. Prioriza entrar en el 1.",
  "Pulso: negras con silencios controlados. Conta el corte.",
  "Pulso: corcheas y negras mezcladas sobre 2 compases.",
  "Pulso: groove de 2 compases. Repeticion estable.",
  "Pulso: el de la referencia. Frases cortas de 1 compas.",
  "Pulso segun la obra elegida. Mantene forma completa.",
  "Pulso: negras y corcheas. Deja sonar la octava completa.",
  "Pulso: corcheas con ghost notes entre ataques fuertes.",
  "Pulso: negras. Busca continuidad en ascenso y descenso.",
  "Pulso: negras. Un cambio armonico por compas.",
  "Pulso: semicorcheas. Conteo: 1 e y a 2 e y a.",
  "Pulso: corcheas y negras. Ataque corto y controlado.",
  "Pulso: walking en negras. Una nota por tiempo.",
  "Pulso: figuras mixtas. Conta subdivisiones antes de tocar.",
  "Pulso: verso y estribillo con motivo repetible.",
  "Pulso: el de tu performance final. Sin cortar la forma."
];

const lessonDevelopments = [
  {
    summary: "Entender el rol del bajo como puente entre batería y armonía, y encontrar una nota limpia sin tensión.",
    steps: ["Afina cuerda por cuerda.", "Toca una nota por pulso con alternancia i-m.", "Escucha el ataque y deja respirar entre notas."],
    mistakes: ["Apretar de mas la mano izquierda.", "Golpear la cuerda sin controlar el volumen.", "Cortar el sonido demasiado pronto."],
    criteria: ["Reconoce las cuerdas al aire.", "Sostiene 4 pulsos sin acelerar.", "Mantiene volumen parejo y afinacion estable."]
  },
  {
    summary: "Construir pulso interno y aprender a entrar y salir del sonido con control.",
    steps: ["Cuenta en voz alta antes de entrar.", "Toca negras en E con un corte claro al final.", "Alterna compases con sonido y silencio."],
    mistakes: ["Empezar sin contar.", "Dejar notas demasiado largas.", "Perder el pulso al callar."],
    criteria: ["Entra en el 1 sin dudar.", "Corta limpio cuando toca silencio.", "No cambia el tempo entre compases."]
  },
  {
    summary: "Ubicar semitonos en el mastil y leer una tab simple sin perder la digitacion.",
    steps: ["Recorre 1-2-3-4 en E y A.", "Nombra cada nota antes de tocarla.", "Usa 1-2-3-4 para no saltar de posicion."],
    mistakes: ["Mirar solo la tab y no escuchar.", "Confundir un traste con otro.", "Mover la mano de forma innecesaria."],
    criteria: ["Lee la tab sin detenerse.", "Identifica notas y trastes básicos.", "Mantiene la digitacion 1-2-3-4."]
  },
  {
    summary: "Sostener corcheas estables y sentir el flujo del ostinato sin acelerar.",
    steps: ["Cuenta 1 y 2 y 3 y 4 y.", "Alterna indice y medio en cada corchea.", "Mantene la misma fuerza durante todo el compas."],
    mistakes: ["Acentuar todo por igual.", "Apretar la mano derecha.", "Apurarse en el segundo compas."],
    criteria: ["Las corcheas suenan parejas.", "No hay cambios bruscos de velocidad.", "La alternancia de dedos es constante."]
  },
  {
    summary: "Usar la escala mayor como mapa y no como ejercicio mecánico.",
    steps: ["Toca la escala completa y vuelve a la raiz.", "Arma una linea de 2 compases con llegada a tiempo fuerte.", "Escucha qué nota define mejor la frase."],
    mistakes: ["Subir y bajar sin intención.", "Terminar lejos de la raiz.", "Dejar la frase sin cierre."],
    criteria: ["Reconoce la sonoridad mayor.", "Cierra en una nota clara.", "La raiz aparece al inicio o al final."]
  },
  {
    summary: "Relacionar raiz, quinta y triada para construir armonia audible en el bajo.",
    steps: ["Toca raiz y quinta primero.", "Después agrega tercera para definir mayor o menor.", "Conecta ambos acordes sin saltos bruscos."],
    mistakes: ["Tocar notas fuera del acorde.", "Olvidar resolver en la raiz.", "Hacer los cambios demasiado tarde."],
    criteria: ["Se escucha el acorde correcto.", "La linea acompaña el cambio armonico.", "La digitacion se mantiene limpia."]
  },
  {
    summary: "Aplicar lo aprendido a una forma simple con introduccion, verso y cierre.",
    steps: ["Divide la cancion por secciones.", "Marca dónde cambia la energia.", "Ensaya cada parte por separado y luego seguida."],
    mistakes: ["Practicar toda la cancion como un bloque.", "Ignorar la entrada de cada seccion.", "Perderse en los cambios."],
    criteria: ["Puede nombrar las secciones.", "Entra en cada parte en el lugar correcto.", "No se cae cuando cambia la forma."]
  },
  {
    summary: "Controlar duración y apagado para limpiar el sonido entre notas.",
    steps: ["Toca una nota y apagala con intencion.", "Prueba con ambas manos.", "Escucha el silencio como parte del ritmo."],
    mistakes: ["Dejar cuerdas resonando.", "Cortar con violencia.", "Apagar demasiado pronto y perder la nota."],
    criteria: ["Las notas duran lo que deben.", "No quedan ruidos extra.", "El silencio también queda controlado."]
  },
  {
    summary: "Improvisar con vocabulario de blues y rock usando pregunta-respuesta.",
    steps: ["Usa la pentatonica menor como base.", "Haz una frase de 2 compases.", "Responde con otra frase que cierre la idea."],
    mistakes: ["Tocar escalas sin fraseo.", "Repetir siempre lo mismo.", "No dejar espacio entre ideas."],
    criteria: ["La frase tiene comienzo y cierre.", "La respuesta contesta a la pregunta.", "La escala suena musical, no mecánica."]
  },
  {
    summary: "Alinear el bajo con el bombo y dejar espacio para que la bateria respire.",
    steps: ["Escucha el bombo antes de tocar.", "Repite el mismo groove dos vueltas seguidas.", "Haz pequeñas variaciones sin perder la base."],
    mistakes: ["Cambiar el patrón en cada compás.", "Tocar demasiado encima de la bateria.", "Adelantarse al pulso."],
    criteria: ["El groove se sostiene igual en ambas vueltas.", "Los acentos encajan con el bombo.", "Hay espacio entre notas."]
  },
  {
    summary: "Sacar una frase corta de oído, cantarla primero y luego tocarla.",
    steps: ["Canta la primera nota.", "Repite por bloques de 1 o 2 compases.", "Compara lo tocado con la referencia."],
    mistakes: ["Empezar a tocar sin escuchar.", "Adivinar notas al azar.", "No corregir los errores de ritmo."],
    criteria: ["Puede cantar la idea antes de tocarla.", "Reconoce el contorno melódico.", "La frase queda completa y reconocible."]
  },
  {
    summary: "Integrar técnica, tiempo y forma en una ejecución larga sin perder el hilo.",
    steps: ["Separa la cancion en partes.", "Ensaya transiciones.", "Toca toda la forma de principio a fin."],
    mistakes: ["Quedarse trabado en una parte.", "No planear los cambios.", "Desarmar la continuidad por tocar demasiado fuerte."],
    criteria: ["La forma completa sale sin detenerse.", "Los cambios de seccion son claros.", "El sonido se mantiene estable."]
  },
  {
    summary: "Moverte por el mastil usando octavas para ampliar el registro sin cambiar la idea.",
    steps: ["Toca una raiz y su octava.", "Prueba distintas posiciones.", "Vuelve al centro tonal sin saltos innecesarios."],
    mistakes: ["Moverse sin plan.", "Dejar huecos entre raiz y octava.", "Perder la referencia de la nota original."],
    criteria: ["Identifica la octava con seguridad.", "Mantiene el pulso durante los saltos.", "El registro suena intencional."]
  },
  {
    summary: "Agregar ghost notes y articulacion para hacer mas groovy la linea.",
    steps: ["Toca una nota real y una fantasma.", "Mantene la mano relajada.", "Deja que el silencio forme parte del patrón."],
    mistakes: ["Golpear los fantasma demasiado fuerte.", "No apagar a tiempo.", "Tensionar la muñeca."],
    criteria: ["Se distingue nota real de ghost note.", "El patrón sigue siendo estable.", "No aparecen ruidos innecesarios."]
  },
  {
    summary: "Construir una sonoridad menor natural y usarla como recurso funcional.",
    steps: ["Recorre la escala en una sola posición.", "Vuelve a la raiz en un tiempo fuerte.", "Arma una línea de 4 compases con sentido."],
    mistakes: ["Subir y bajar sin frase.", "Terminar en una nota inestable.", "Perder la sensación de centro tonal."],
    criteria: ["La menor suena clara.", "La línea tiene dirección.", "La raiz vuelve con autoridad."]
  },
  {
    summary: "Usar triadas diatónicas y notas objetivo para seguir la armonía con precisión.",
    steps: ["Identifica I-IV-V.", "Toca raiz-tercera-quinta de cada acorde.", "Elige una nota de paso que conecte los cambios."],
    mistakes: ["Ignorar el acorde que suena.", "Saltarse la tercera.", "Resolver siempre por inercia en la misma nota."],
    criteria: ["Cada acorde queda definido.", "Los cambios se oyen con claridad.", "Hay dirección armónica."]
  },
  {
    summary: "Mejorar la subdivisión interna para que la mano derecha no se desarme.",
    steps: ["Cuenta semicorcheas en voz alta.", "Mantén el dedo relajado y repetitivo.", "Acentúa solo una de cada cuatro notas."],
    mistakes: ["Apretar por querer ir rápido.", "Perder la cuenta interna.", "Acentuar todo por igual."],
    criteria: ["La subdivisión es constante.", "Los acentos caen donde corresponde.", "No se acelera en los extremos."]
  },
  {
    summary: "Introducir slap y pop con control del ruido, no como golpe aislado.",
    steps: ["Practica el slap en cuerda grave.", "Añade pop en la octava.", "Apaga las cuerdas que no deben sonar."],
    mistakes: ["Hacer demasiado ataque.", "Olvidar el muting.", "Forzar el pulgar."],
    criteria: ["El ataque es claro y controlado.", "El pop suena limpio.", "No quedan ruidos de cuerdas sueltas."]
  },
  {
    summary: "Construir walking bass conectando acordes con notas de paso y dirección.",
    steps: ["Mira la raiz de cada compás.", "Conecta con tercera o quinta.", "Usa notas de paso para llegar al siguiente acorde."],
    mistakes: ["Caminar sin plan armónico.", "Repetir siempre la misma figura.", "No aterrizar en el nuevo acorde."],
    criteria: ["Cada compás apunta al siguiente.", "La progresión se reconoce.", "La línea avanza con naturalidad."]
  },
  {
    summary: "Leer figuras mixtas sin perder el conteo ni la subdivisión interna.",
    steps: ["Lee antes de tocar.", "Marca silencios y ligaduras.", "Canta la grilla rítmica antes de ejecutar."],
    mistakes: ["Saltar silencios.", "Ignorar ligaduras.", "Tocar todo como negras."],
    criteria: ["La lectura coincide con la grilla.", "Los silencios están en su lugar.", "El tempo se mantiene estable."]
  },
  {
    summary: "Diseñar una línea propia con motivo, repetición y variación controlada.",
    steps: ["Crea un motivo corto.", "Repítelo con una sola variación.", "Haz que el verso y el estribillo se distingan."],
    mistakes: ["Inventar demasiado y perder la forma.", "Repetir sin cambios.", "No dejar espacio al resto de la banda."],
    criteria: ["La línea tiene identidad.", "La variación no rompe el groove.", "La forma completa se entiende."]
  },
  {
    summary: "Cerrar el curso con una interpretación completa, musical y segura.",
    steps: ["Prepara el mapa de la canción.", "Ensaya el sonido y la entrada.", "Toca toda la pieza de principio a fin."],
    mistakes: ["Correr para terminar.", "Descuidar el sonido por la emoción.", "Olvidar la forma global."],
    criteria: ["La performance completa sale estable.", "Hay control de tiempo y timbre.", "Se percibe intención musical."]
  }
];

const FULL_SONG_REPEATS = 4;
const COUNT_IN_BEATS = 4;
const DEFAULT_SONG_TIMING = {
  beatsPerBar: 4,
  subdivisionsPerBeat: 4
};
const ALPHATAB_SCRIPT_URL = "https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/alphaTab.min.js";
const ALPHATAB_FONT_URL = "https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/font/";
const ALPHATAB_SOUNDFONT_URL = "https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/soundfont/sonivox.sf2";

const lessonSongTimings = [
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming(),
  createSongTiming()
];

const lessonSongsBase = [
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Seven Nation Army — White Stripes", "Smoke on the Water — Deep Purple", "For Whom the Bell Tolls — Metallica"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Another One Bites the Dust — Queen", "Blitzkrieg Bop — Ramones", "Should I Stay or Should I Go — The Clash"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Smoke on the Water — Deep Purple", "Iron Man — Black Sabbath", "In the Air Tonight — Phil Collins"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Come As You Are — Nirvana", "Lithium — Nirvana", "Money for Nothing — Dire Straits"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Stand By Me — Ben E. King", "No Woman No Cry — Bob Marley", "With or Without You — U2"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Wish You Were Here — Pink Floyd", "Losing My Religion — R.E.M.", "Zombie — The Cranberries"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Blitzkrieg Bop — Ramones", "Wild Thing — The Troggs", "Louie Louie — The Kingsmen"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Sunshine of Your Love — Cream", "Money — Pink Floyd", "Paranoid — Black Sabbath"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Boom Boom — John Lee Hooker", "The Thrill Is Gone — B.B. King", "Red House — Jimi Hendrix"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Billie Jean — Michael Jackson", "Superstition — Stevie Wonder", "Good Times — Chic"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Iron Man — Black Sabbath", "Satisfaction — Rolling Stones", "La Grange — ZZ Top"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Should I Stay or Should I Go — The Clash", "Breed — Nirvana", "Highway to Hell — AC/DC"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Higher Ground — Red Hot Chili Peppers", "Sir Duke — Stevie Wonder", "Portrait of Tracy — Jaco Pastorius"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Give It Away — Red Hot Chili Peppers", "Chameleon — Herbie Hancock", "Peg — Steely Dan"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Money — Pink Floyd", "Roundabout — Yes", "Orion — Metallica"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["La Bamba — Ritchie Valens", "Brown Eyed Girl — Van Morrison", "Twist and Shout — The Beatles"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Under Pressure — Queen / David Bowie", "Schism — Tool", "YYZ — Rush"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Thank You — Sly & The Family Stone", "Aeroplane — Red Hot Chili Peppers", "Dani California — Red Hot Chili Peppers"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Autumn Leaves — estándar jazz", "All of Me — estándar jazz", "Fly Me to the Moon — estándar jazz"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["25 or 6 to 4 — Chicago", "Tom Sawyer — Rush", "Everlong — Foo Fighters"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Superstition — Stevie Wonder", "What Is Hip — Tower of Power", "Cissy Strut — The Meters"], tab: "" },
  { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: ["Hysteria — Muse", "Teen Town — Weather Report", "Classical Thump — Victor Wooten"], tab: "" }
];

const lessonSongs = lessonSongsBase.map((song) => ({
  ...song,
  timing: createSongTiming()
}));

const lessonTempos = [60, 65, 60, 70, 65, 65, 80, 60, 80, 80, 70, 80, 70, 75, 70, 72, 60, 70, 85, 65, 80, 85];

const lessons = [
  { title: "Clase 1: Rol, afinacion y primer sonido", goal: "Entender la funcion del bajo, afinar y producir una nota clara sin tension.", content: ["Rol ritmo-melodia del bajo", "Partes del instrumento", "Afinacion E, A, D y G", "Postura y correa", "Pulsacion alternada indice-medio"], exercise: "Afinar, nombrar cada cuerda y tocarla al aire durante 4 tiempos con metronomo a 60 BPM.", delivery: "Grabar 30 segundos de cuerdas al aire en negras con volumen parejo.", focus: "volumen parejo, afinacion y ruidos entre cuerdas" },
  { title: "Clase 2: Pulso, negras y silencios", goal: "Sostener el pulso y cortar el sonido de forma intencional.", content: ["Pulso interno", "Negras y silencios de negra", "Entrada en el 1", "Cierre de frase", "Primer muting basico"], exercise: "Tocar la cuerda E en negras durante 8 compases, alternando compases con sonido y silencio.", delivery: "Grabar 8 compases a 65 BPM contando antes de entrar.", focus: "estabilidad con el click, silencios y cortes limpios" },
  { title: "Clase 3: Semitonos, mastil y lectura de tab", goal: "Ubicar notas basicas, leer tablatura simple y usar digitacion 1-2-3-4.", content: ["Semitonos y trastes", "Notas en cuerdas E y A", "Lectura de tab", "Digitacion 1 a 4", "Ejercicio cromatico"], exercise: "Tocar trastes 1, 2, 3 y 4 en cuerdas E y A leyendo la tab.", delivery: "Grabar el ejercicio cromatico a 60 BPM con una nota por pulso.", focus: "notas correctas, lectura de tab y separacion entre notas" },
  { title: "Clase 4: Corcheas y ostinato basico", goal: "Tocar dos notas por pulso sin perder estabilidad ni alternancia.", content: ["Corcheas", "Conteo 1 y 2 y 3 y 4 y", "Ostinato", "Alternancia de dedos", "Acentos suaves"], exercise: "Tocar E en corcheas durante 4 compases alternando indice y medio.", delivery: "Grabar 30 segundos de corcheas a 70 BPM sin acelerar.", focus: "regularidad entre notas y subdivision interna" },
  { title: "Clase 5: Escala mayor y patron de dos compases", goal: "Usar la escala mayor para crear una linea simple con raiz clara.", content: ["Escala mayor", "Tonos y semitonos", "G mayor", "Raiz y grados", "Linea de 2 compases"], exercise: "Tocar G mayor ascendente y descendente, luego crear una linea con raiz al inicio.", delivery: "Grabar escala y linea propia a 65 BPM.", focus: "fluidez, raiz reconocible y notas de la escala" },
  { title: "Clase 6: Raiz, quinta y triadas", goal: "Construir lineas que definan acordes mayores y menores.", content: ["Raiz y quinta", "Triada mayor", "Triada menor", "Diferencia sonora", "Aplicacion sobre dos acordes"], exercise: "Tocar G mayor y E menor en negras, alternando raiz-quinta y arpegio completo.", delivery: "Grabar los dos arpegios y dos lineas breves sobre G y Em.", focus: "claridad armonica entre mayor y menor" },
  { title: "Clase 7: Primera cancion con forma", goal: "Aplicar tecnica y ritmo en una cancion o seccion real.", content: ["Intro", "Verso", "Estribillo", "Forma", "Practica con backing track"], exercise: "Aprender una cancion completa simple o una seccion larga y marcar cada cambio de seccion.", delivery: "Grabar 60 segundos tocando con cancion original o backing track.", focus: "continuidad, forma y entrada correcta" },
  { title: "Clase 8: Muting, duracion y limpieza", goal: "Controlar cuanto dura cada nota y evitar cuerdas abiertas no deseadas.", content: ["Muting con mano izquierda", "Muting con mano derecha", "Notas cortas", "Control del silencio", "Ruido de cuerdas vecinas"], exercise: "Tocar una nota y apagarla exactamente en el tiempo 2 en distintas cuerdas.", delivery: "Grabar 8 compases con notas y silencios controlados.", focus: "ruidos entre notas, duracion y apagado" },
  { title: "Clase 9: Blues, pentatonicas y pregunta-respuesta", goal: "Crear frases simples con vocabulario de blues y rock.", content: ["Pentatonica menor", "Pentatonica mayor", "Escala blues", "A menor", "Pregunta y respuesta"], exercise: "Tocar pentatonica menor en A e improvisar frases de 2 compases con una respuesta.", delivery: "Grabar 2 minutos sobre backing track en A menor o blues lento.", focus: "fraseo, escala y resolucion de frases" },
  { title: "Clase 10: Groove con bateria y bombo", goal: "Encajar el bajo con bombo, caja y repeticion estable.", content: ["Funcion del bajo en la banda", "Relacion con el bombo", "Caja y espacio", "Ostinato de 2 compases", "Variaciones pequenas"], exercise: "Crear un groove de 2 compases y tocarlo con drum loop sin cambiarlo cada vuelta.", delivery: "Grabar 60 segundos con bateria manteniendo el mismo patron.", focus: "estabilidad, patron y relacion con bateria" },
  { title: "Clase 11: Oido, canto y transcripcion corta", goal: "Depender menos de tablaturas y reconocer frases simples.", content: ["Escuchar", "Cantar", "Buscar primera nota", "Sacar frase por frase", "Comparar con la referencia"], exercise: "Sacar 4 compases de una linea simple cantando antes de tocar.", delivery: "Grabar la referencia cantada y la version tocada por el alumno.", focus: "comparacion de notas, ritmo y memoria auditiva" },
  { title: "Clase 12: Proyecto integrador inicial", goal: "Integrar sonido, tiempo, limpieza y forma en una interpretacion completa.", content: ["Eleccion de cancion", "Practica por secciones", "Mapa de forma", "Grabacion final", "Revision general"], exercise: "Tocar una cancion completa simple o una version reducida de 2 a 3 minutos.", delivery: "Grabar video o audio completo con backing track o referencia.", focus: "sonido, tiempo, limpieza, forma y groove" },
  { title: "Clase 13: Octavas, desplazamientos y registro", goal: "Moverte por el mastil usando la misma nota en distintas posiciones.", content: ["Octavas", "Raiz en E y A", "Registro grave y agudo", "Saltos limpios", "Cambio de posicion"], exercise: "Tocar raices y octavas en negras y corcheas sin ruidos.", delivery: "Grabar 45 segundos con un patron de octavas a 70 BPM.", focus: "saltos limpios, registro y ubicacion en el mastil" },
  { title: "Clase 14: Ghost notes y articulacion", goal: "Dar mas groove usando ataques mudos y acentos.", content: ["Ghost notes", "Acentos", "Dinamica", "Notas cortas"], exercise: "Alternar raiz con ghost notes en un patron de 2 compases.", delivery: "Grabar 45 segundos con articulacion controlada a 75 BPM.", focus: "dinamica y control del ataque" },
  { title: "Clase 15: Escala menor natural", goal: "Aplicar la sonoridad menor en lineas funcionales.", content: ["Escala menor natural", "Formula", "A menor", "Aplicacion armonica"], exercise: "Tocar la escala de A menor y crear una linea de 4 compases.", delivery: "Grabar escala y linea propia a 70 BPM.", focus: "color menor y fluidez" },
  { title: "Clase 16: Triadas diatonicas sobre progresiones", goal: "Seguir cambios armonicos con claridad y elegir notas con intencion.", content: ["Triadas diatonicas", "I-IV-V", "Raiz-tercera-quinta", "Cambios de acorde", "Notas objetivo"], exercise: "Construir una linea sobre una progresion simple usando triadas y una nota de paso.", delivery: "Grabar 8 compases sobre una progresion I-IV-V.", focus: "claridad armonica, notas objetivo y cambios de acorde" },
  { title: "Clase 17: Semicorcheas y subdivisiones", goal: "Mejorar precision ritmica en subdivisiones mas densas.", content: ["Semicorcheas", "Conteo", "Acentos internos", "Control del tempo"], exercise: "Tocar una nota en semicorcheas con acento en distintos pulsos.", delivery: "Grabar 30 segundos de semicorcheas a 60 BPM.", focus: "precision y subdivision interna" },
  { title: "Clase 18: Slap inicial", goal: "Introducir slap y pop con control basico.", content: ["Thumb slap", "Pop", "Muting", "Patron simple"], exercise: "Alternar slap en raiz y pop en octava con metronomo.", delivery: "Grabar 30 segundos de patron simple de slap a 70 BPM.", focus: "control de ruido y consistencia" },
  { title: "Clase 19: Walking bass y blues de 12 compases", goal: "Construir lineas que conecten acordes paso a paso.", content: ["Forma blues de 12 compases", "Walking bass", "Notas de paso", "Arpegios", "Direccion melodica"], exercise: "Armar una linea caminante sobre blues simple usando raiz, tercera, quinta y notas de paso.", delivery: "Grabar 12 compases de walking bass lento.", focus: "conexion entre acordes, forma blues y continuidad" },
  { title: "Clase 20: Lectura ritmica y figuras mixtas", goal: "Leer y ejecutar combinaciones de figuras con seguridad.", content: ["Negras", "Corcheas", "Silencios", "Ligaduras", "Lectura en tab y grilla ritmica"], exercise: "Ejecutar un patron ritmico mixto leido desde una grilla y cantarlo antes de tocar.", delivery: "Grabar 8 compases de lectura ritmica a 65 BPM.", focus: "lectura precisa, subdivisiones y silencios" },
  { title: "Clase 21: Construccion de lineas propias", goal: "Diseñar lineas de bajo que acompañen una cancion completa con buen gusto.", content: ["Motivos", "Repeticion y variacion", "Espacio", "Relacion con bateria", "Tension y resolucion"], exercise: "Crear una linea original para verso y estribillo con motivo repetible y una variacion.", delivery: "Grabar una estructura de 16 compases con dos secciones.", focus: "criterio musical, forma, espacio y soporte a la cancion" },
  { title: "Clase 22: Performance final avanzada", goal: "Cerrar el curso con una interpretacion completa, musical y grabable.", content: ["Preparacion final", "Sonido y timbre", "Expresion", "Estabilidad", "Revision integral"], exercise: "Elegir una cancion o estudio completo y tocarlo de principio a fin con mapa de forma.", delivery: "Grabar video o audio final de 3 a 5 minutos.", focus: "interpretacion completa, groove, sonido y forma" }
].map((lesson, index) => ({
  ...lesson,
  development: lessonDevelopments[index] || {
    summary: "Desarrollo no disponible.",
    steps: [],
    mistakes: [],
    criteria: []
  },
  timing: lessonSongTimings[index] || createSongTiming(),
  tempo: lessonTempos[index] || 80,
  tab: lessonTabs[index] || "G|----------------|\nD|----------------|\nA|----------------|\nE|----------------|",
  song: lessonSongs[index] || { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: [], tab: "" },
  fingering: lessonFingerings[index] || "Usa la digitacion mas economica y limpia para esta leccion.",
  rhythmGuide: lessonRhythms[index] || "Sostene el pulso estable con el metronomo."
}));

const alphaTabRepertoireData = [
  {
    title: "Bloque 1: Fundamentos",
    items: [
      { className: "Clase 1 — Cuerdas al aire, notas largas", songs: ["Seven Nation Army — White Stripes", "Smoke on the Water — Deep Purple", "For Whom the Bell Tolls — Metallica"] },
      { className: "Clase 2 — Pulso y negras", songs: ["Another One Bites the Dust — Queen", "Blitzkrieg Bop — Ramones", "Should I Stay or Should I Go — The Clash"] },
      { className: "Clase 3 — Primeras notas en el mástil", songs: ["Smoke on the Water — Deep Purple", "Iron Man — Black Sabbath", "In the Air Tonight — Phil Collins"] },
      { className: "Clase 4 — Corcheas y groove básico", songs: ["Come As You Are — Nirvana", "Lithium — Nirvana", "Money for Nothing — Dire Straits"] },
      { className: "Clase 5 — Escala mayor", songs: ["Stand By Me — Ben E. King", "No Woman No Cry — Bob Marley", "With or Without You — U2"] },
      { className: "Clase 6 — Arpegios mayores y menores", songs: ["Wish You Were Here — Pink Floyd", "Losing My Religion — R.E.M.", "Zombie — The Cranberries"] }
    ]
  },
  {
    title: "Bloque 2: Aplicación musical",
    items: [
      { className: "Clase 7 — Primera canción completa", songs: ["Blitzkrieg Bop — Ramones", "Wild Thing — The Troggs", "Louie Louie — The Kingsmen"] },
      { className: "Clase 8 — Muting y limpieza", songs: ["Sunshine of Your Love — Cream", "Money — Pink Floyd", "Paranoid — Black Sabbath"] },
      { className: "Clase 9 — Pentatónica y blues", songs: ["Boom Boom — John Lee Hooker", "The Thrill Is Gone — B.B. King", "Red House — Jimi Hendrix"] },
      { className: "Clase 10 — Groove con batería", songs: ["Billie Jean — Michael Jackson", "Superstition — Stevie Wonder", "Good Times — Chic"] },
      { className: "Clase 11 — Sacar líneas de oído", songs: ["Iron Man — Black Sabbath", "Satisfaction — Rolling Stones", "La Grange — ZZ Top"] },
      { className: "Clase 12 — Proyecto final inicial", songs: ["Should I Stay or Should I Go — The Clash", "Breed — Nirvana", "Highway to Hell — AC/DC"] }
    ]
  },
  {
    title: "Bloque 3: Expansión técnica",
    items: [
      { className: "Clase 13 — Octavas y desplazamientos", songs: ["Higher Ground — Red Hot Chili Peppers", "Sir Duke — Stevie Wonder", "Portrait of Tracy — Jaco Pastorius"] },
      { className: "Clase 14 — Ghost notes y articulación", songs: ["Give It Away — Red Hot Chili Peppers", "Chameleon — Herbie Hancock", "Peg — Steely Dan"] },
      { className: "Clase 15 — Escala menor natural", songs: ["Money — Pink Floyd", "Roundabout — Yes", "Orion — Metallica"] },
      { className: "Clase 16 — Tríadas sobre progresiones", songs: ["La Bamba — Ritchie Valens", "Brown Eyed Girl — Van Morrison", "Twist and Shout — The Beatles"] },
      { className: "Clase 17 — Semicorcheas y subdivisiones", songs: ["Under Pressure — Queen / David Bowie", "Schism — Tool", "YYZ — Rush"] },
      { className: "Clase 18 — Slap inicial", songs: ["Thank You — Sly & The Family Stone", "Aeroplane — Red Hot Chili Peppers", "Dani California — Red Hot Chili Peppers"] }
    ]
  },
  {
    title: "Bloque 4: Desarrollo musical",
    items: [
      { className: "Clase 19 — Walking bass básico", songs: ["Autumn Leaves — estándar jazz", "All of Me — estándar jazz", "Fly Me to the Moon — estándar jazz"] },
      { className: "Clase 20 — Lectura rítmica y figuras mixtas", songs: ["25 or 6 to 4 — Chicago", "Tom Sawyer — Rush", "Everlong — Foo Fighters"] },
      { className: "Clase 21 — Construcción de líneas propias", songs: ["Superstition — Stevie Wonder", "What Is Hip — Tower of Power", "Cissy Strut — The Meters"] },
      { className: "Clase 22 — Performance final avanzada", songs: ["Hysteria — Muse", "Teen Town — Weather Report", "Classical Thump — Victor Wooten"] }
    ]
  }
];

const SESSION_KEY = "bajo_supabase_session";
const PODCAST_VOICE_KEY = "bajo_podcast_voice";

const state = {
  config: null,
  session: null,
  currentLesson: 0,
  currentSubmission: 0,
  audioContext: null,
  metronomeContext: null,
  midiTimeouts: [],
  midiStopTimer: null,
  isMidiPlaying: false,
  midiMode: null,
  midiMaster: null,
  midiNodes: [],
  midiSamples: null,
  bassBuffers: new Map(),
  soundFontScripts: new Set(),
  soundFontBuffers: new Map(),
  soundFontAvailable: false,
  alphaTabApi: null,
  alphaTabObjectUrl: null,
  alphaTabLoadedName: "",
  alphaTabReady: false,
  alphaTabScriptPromise: null,
  alphaTabTracks: [],
  alphaTabVisibleTrackIndex: null,
  gpLibraryFiles: [],
  metronomeTimeouts: [],
  metronomeInterval: null,
  isMetronomePlaying: false,
  mediaRecorder: null,
  chunks: [],
  audioBlob: null,
  audioTakeId: "",
  audioTakeLabel: "",
  micAudioContext: null,
  micAnalyser: null,
  micSource: null,
  micMeterFrame: null,
  micPeakLevel: 0,
  lastFeedback: null,
  users: [],
  activeUser: null,
  studentCount: 0,
  approved: [],
  submissions: [],
  teacherSubmissions: [],
  assignedStudents: [],
  availableStudents: [],
  submissionAudioUrls: new Map()
};

const $ = (selector) => document.querySelector(selector);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeFeedbackHtml(value) {
  return escapeHtml(value)
    .replaceAll("&lt;br&gt;", "<br>")
    .replaceAll("&lt;br/&gt;", "<br>")
    .replaceAll("&lt;br /&gt;", "<br>")
    .replaceAll("&lt;strong&gt;", "<strong>")
    .replaceAll("&lt;/strong&gt;", "</strong>");
}

const stringMidi = {
  E: 40,
  A: 45,
  D: 50,
  G: 55
};
const SOUNDFONT_BASE_URL = "https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/";
const SOUNDFONT_INSTRUMENTS = {
  bass: "electric_bass_finger",
  chord: "acoustic_grand_piano"
};

function midiToFrequency(midi) {
  return 440 * (2 ** ((midi - 69) / 12));
}

function midiToSoundFontNote(midi) {
  const names = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  return `${names[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

function createSongTiming(overrides = {}) {
  return {
    beatsPerBar: DEFAULT_SONG_TIMING.beatsPerBar,
    subdivisionsPerBeat: DEFAULT_SONG_TIMING.subdivisionsPerBeat,
    countInBeats: COUNT_IN_BEATS,
    ...overrides
  };
}

function getSongTiming(song) {
  return {
    beatsPerBar: song?.timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar,
    subdivisionsPerBeat: song?.timing?.subdivisionsPerBeat || DEFAULT_SONG_TIMING.subdivisionsPerBeat,
    countInBeats: song?.timing?.countInBeats || COUNT_IN_BEATS
  };
}

function loadSoundFontScript(instrument) {
  if (state.soundFontScripts.has(instrument)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    window.MIDI ||= {};
    window.MIDI.Soundfont ||= {};
    const script = document.createElement("script");
    script.src = `${SOUNDFONT_BASE_URL}${instrument}-mp3.js`;
    script.async = true;
    script.onload = () => {
      state.soundFontScripts.add(instrument);
      resolve();
    };
    script.onerror = () => reject(new Error(`No se pudo cargar SoundFont: ${instrument}`));
    document.head.appendChild(script);
  });
}

async function loadSoundFontBuffer(audioContext, instrument, midi) {
  const noteName = midiToSoundFontNote(midi);
  const key = `${instrument}:${noteName}`;
  if (state.soundFontBuffers.has(key)) return state.soundFontBuffers.get(key);
  await loadSoundFontScript(instrument);
  const source = window.MIDI?.Soundfont?.[instrument]?.[noteName];
  if (!source) throw new Error(`SoundFont sin nota ${noteName} en ${instrument}`);
  if (audioContext.state === "closed") throw new Error("Reproduccion cancelada");
  const arrayBuffer = source.startsWith("data:")
    ? dataUriToArrayBuffer(source)
    : await fetch(source).then((response) => response.arrayBuffer());
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  state.soundFontBuffers.set(key, audioBuffer);
  return audioBuffer;
}

function dataUriToArrayBuffer(source) {
  const base64 = source.split(",")[1] || "";
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}

async function prepareSoundFonts(audioContext, events, mode) {
  const bassNotes = [...new Set(events.filter((event) => !event.click && !event.drum && !event.chord).map((event) => event.midi))];
  const chordNotes = mode === "full"
    ? [...new Set(events.filter((event) => event.chord).map((event) => event.midi))]
    : [];
  const results = await Promise.allSettled([
    ...bassNotes.map((midi) => loadSoundFontBuffer(audioContext, SOUNDFONT_INSTRUMENTS.bass, midi)),
    ...chordNotes.map((midi) => loadSoundFontBuffer(audioContext, SOUNDFONT_INSTRUMENTS.chord, midi))
  ]);
  const loaded = results.filter((result) => result.status === "fulfilled").length;
  state.soundFontAvailable = loaded > 0;
  if (!loaded) {
    const error = results.find((result) => result.status === "rejected")?.reason;
    authMessage.textContent = `${error?.message || "No se pudieron cargar samples reales"}. Uso sonido local como fallback.`;
  } else {
    authMessage.textContent = `Samples reales cargados: ${loaded}.`;
  }
  return loaded;
}

function hasSoundFontSample(instrument, midi) {
  return state.soundFontBuffers.has(`${instrument}:${midiToSoundFontNote(midi)}`);
}

function parseSongTab(tab, tempo = 80, timing = DEFAULT_SONG_TIMING) {
  const lines = String(tab || "").split("\n");
  const stringLines = lines
    .map((line) => {
      const match = line.match(/^([EADG])\|(.*)$/);
      return match ? { stringName: match[1], body: match[2] } : null;
    })
    .filter(Boolean);
  const beatsPerBar = timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar;
  const subdivisionsPerBeat = timing?.subdivisionsPerBeat || DEFAULT_SONG_TIMING.subdivisionsPerBeat;
  const beatSeconds = 60 / tempo;
  const stepSeconds = beatSeconds / subdivisionsPerBeat;
  const events = [];
  const barSegments = stringLines.map(({ body }) => body.split("|"));
  const barCount = Math.max(0, ...barSegments.map((segments) => segments.length));

  for (let barIndex = 0; barIndex < barCount; barIndex += 1) {
    for (const { stringName } of stringLines) {
      const body = barSegments.find((segments, index) => stringLines[index].stringName === stringName)?.[barIndex] || "";
      let column = 0;
      for (let index = 0; index < body.length; index += 1) {
        const char = body[index];
        if (/\d/.test(char)) {
          let fretText = char;
          while (/\d/.test(body[index + 1] || "")) {
            index += 1;
            fretText += body[index];
          }
          const fret = Number(fretText);
          events.push({
            time: ((barIndex * beatsPerBar * subdivisionsPerBeat) + column) * stepSeconds,
            duration: stepSeconds * Math.max(2.2, fretText.length * 1.1),
            midi: stringMidi[stringName] + fret
          });
          column += fretText.length;
        } else if (char === "-" || char === "x" || char === "X" || char === " ") {
          column += 1;
        }
      }
    }
  }

  if (events.length) {
    return events.sort((a, b) => a.time - b.time || a.midi - b.midi);
  }

  const fallbackStepSeconds = beatSeconds / 2;
  for (const { stringName, body } of stringLines) {
    let column = 0;
    for (let index = 0; index < body.length; index += 1) {
      const char = body[index];
      if (/\d/.test(char)) {
        let fretText = char;
        while (/\d/.test(body[index + 1] || "")) {
          index += 1;
          fretText += body[index];
        }
        const fret = Number(fretText);
        events.push({
          time: column * fallbackStepSeconds,
          duration: fallbackStepSeconds * Math.max(2.2, fretText.length * 1.1),
          midi: stringMidi[stringName] + fret
        });
        column += fretText.length;
      } else if (char === "-" || char === "x" || char === "X" || char === " ") {
        column += 1;
      }
    }
  }

  return events.sort((a, b) => a.time - b.time || a.midi - b.midi);
}

function songDuration(events) {
  if (!events.length) return 0;
  return Math.max(...events.map((event) => event.time + event.duration));
}

function buildCompleteSongEvents(events, tempo = 80, repeats = FULL_SONG_REPEATS, timing = DEFAULT_SONG_TIMING) {
  const beatSeconds = 60 / tempo;
  const sourceDuration = songDuration(events);
  const loopDuration = Math.max(sourceDuration, beatSeconds * (timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar));
  const completeEvents = [];

  for (let beat = 0; beat < (timing?.countInBeats || COUNT_IN_BEATS); beat += 1) {
    completeEvents.push({
      time: beat * beatSeconds,
      duration: beatSeconds * 0.18,
      midi: beat === 0 ? 72 : 60,
      click: true
    });
  }

  const songStart = (timing?.countInBeats || COUNT_IN_BEATS) * beatSeconds;
  for (let repeat = 0; repeat < repeats; repeat += 1) {
    const offset = songStart + repeat * loopDuration;
    events.forEach((event) => {
      completeEvents.push({ ...event, time: event.time + offset });
    });
  }

  return completeEvents.sort((a, b) => a.time - b.time || a.midi - b.midi);
}

function buildFullSongEvents(events, tempo = 80, timing = DEFAULT_SONG_TIMING) {
  const completeEvents = buildCompleteSongEvents(events, tempo, FULL_SONG_REPEATS, timing);
  const beatSeconds = 60 / tempo;
  const songStart = (timing?.countInBeats || COUNT_IN_BEATS) * beatSeconds;
  const loopDuration = Math.max(songDuration(events), beatSeconds * (timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar));
  const songLength = loopDuration * FULL_SONG_REPEATS;
  const totalBeats = Math.ceil(songLength / beatSeconds);
  const firstBassMidi = events[0]?.midi || 40;
  const chordRoot = Math.max(48, Math.min(60, firstBassMidi + 12));

  for (let beat = 0; beat < totalBeats; beat += 1) {
    const time = songStart + beat * beatSeconds;
    const beatsPerBar = timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar;
    const beatInBar = beat % beatsPerBar;
    completeEvents.push({ time, duration: 0.08, midi: beatInBar === 0 ? 36 : 42, drum: beatInBar === 0 ? "kick" : "hat" });
    if (beatInBar === 1 || beatInBar === 3) {
      completeEvents.push({ time, duration: 0.08, midi: 38, drum: "snare" });
    }
    if (beatInBar === 0) {
      [0, 7, 12].forEach((offset) => {
        completeEvents.push({ time, duration: beatSeconds * 3.6, midi: chordRoot + offset, chord: true });
      });
    }
  }

  return completeEvents.sort((a, b) => a.time - b.time || a.midi - b.midi);
}

function writeAscii(bytes, text) {
  for (let index = 0; index < text.length; index += 1) bytes.push(text.charCodeAt(index));
}

function writeUint16(bytes, value) {
  bytes.push((value >> 8) & 0xff, value & 0xff);
}

function writeUint32(bytes, value) {
  bytes.push((value >> 24) & 0xff, (value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff);
}

function writeVariableLength(bytes, value) {
  let buffer = value & 0x7f;
  while ((value >>= 7)) {
    buffer <<= 8;
    buffer |= ((value & 0x7f) | 0x80);
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
}

function slugifyFileName(value) {
  return String(value || "cancion")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "cancion";
}

function getPodcastAudioFileName(lessonIndex) {
  return `${String(lessonIndex + 1).padStart(2, "0")}-podcast.mp3`;
}

function buildMidiFile(events, tempo = 80) {
  const ticksPerQuarter = 480;
  const microsecondsPerQuarter = Math.round(60000000 / tempo);
  const timedEvents = [];

  for (const event of events) {
    const startTick = Math.max(0, Math.round((event.time * tempo / 60) * ticksPerQuarter));
    const endTick = Math.max(startTick + 1, Math.round(((event.time + event.duration) * tempo / 60) * ticksPerQuarter));
    timedEvents.push({ tick: startTick, type: "on", midi: event.midi });
    timedEvents.push({ tick: endTick, type: "off", midi: event.midi });
  }

  timedEvents.sort((a, b) => a.tick - b.tick || (a.type === "off" ? -1 : 1));

  const track = [];
  track.push(0x00, 0xff, 0x51, 0x03, (microsecondsPerQuarter >> 16) & 0xff, (microsecondsPerQuarter >> 8) & 0xff, microsecondsPerQuarter & 0xff);
  track.push(0x00, 0xc0, 0x21);

  let previousTick = 0;
  for (const event of timedEvents) {
    writeVariableLength(track, event.tick - previousTick);
    previousTick = event.tick;
    if (event.type === "on") track.push(0x90, event.midi, 92);
    else track.push(0x80, event.midi, 0);
  }
  track.push(0x00, 0xff, 0x2f, 0x00);

  const bytes = [];
  writeAscii(bytes, "MThd");
  writeUint32(bytes, 6);
  writeUint16(bytes, 0);
  writeUint16(bytes, 1);
  writeUint16(bytes, ticksPerQuarter);
  writeAscii(bytes, "MTrk");
  writeUint32(bytes, track.length);
  bytes.push(...track);
  return new Uint8Array(bytes);
}

function downloadSongMidi() {
  const lesson = lessons[state.currentLesson];
  if (!hasGeneratedSongTab(lesson.song)) {
    alphaTabStatus.textContent = "Para descargar MIDI de estas canciones, usá el archivo GP/MusicXML cargado en AlphaTab.";
    return;
  }
  const timing = getSongTiming(lesson.song);
  const baseEvents = parseSongTab(lesson.song.tab, lesson.tempo || 80, timing);
  const events = buildCompleteSongEvents(baseEvents, lesson.tempo || 80, FULL_SONG_REPEATS, timing);
  if (!events.length) return;
  const midiBytes = buildMidiFile(events, lesson.tempo || 80);
  const blob = new Blob([midiBytes], { type: "audio/midi" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${String(state.currentLesson + 1).padStart(2, "0")}-${slugifyFileName(lesson.song.title)}.mid`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function renderAlphaTabRepertoire() {
  if (!alphaTabRepertoireContainer) return;
  alphaTabRepertoireContainer.innerHTML = alphaTabRepertoireData.map((block) => `
    <details class="alphatab-repertoire-block">
      <summary>${escapeHtml(block.title)}</summary>
      ${block.items.map((item) => `
        <div class="alphatab-repertoire-item">
          <strong>${escapeHtml(item.className)}</strong>
          <ul>
            ${item.songs.map((song) => `<li>${escapeHtml(song)}</li>`).join("")}
          </ul>
        </div>
      `).join("")}
    </details>
  `).join("");
}

function buildLessonPodcastScript(lesson, lessonIndex) {
  const content = lesson.content.join(", ");
  const practiceSteps = lesson.development.steps.join(" ");
  const commonMistakes = lesson.development.mistakes.join(" ");
  const criteria = lesson.development.criteria.join(" ");
  const songTitle = lesson.song?.songs?.length ? lesson.song.songs.join(", ") : lesson.song?.title || "el repertorio de la clase";
  return [
    `Hola, bienvenida o bienvenido a la clase ${lessonIndex + 1}: ${lesson.title}. En este episodio vamos a preparar la leccion antes de tocar, para que sepas que escuchar, que practicar y como evaluar tu avance.`,
    `El objetivo central es este: ${lesson.goal}. En el bajo, cada clase tiene una funcion musical concreta. No buscamos tocar notas sueltas por repetir una tablatura, sino construir tiempo, sonido y criterio. La teoria de hoy se apoya en estos contenidos: ${content}.`,
    `La idea teorica mas importante es: ${lesson.development.summary} Si podes explicar esto con tus palabras antes de tocar, vas a practicar con mas direccion. El bajo funciona como una referencia para el pulso y para la armonia. Por eso, aunque el ejercicio sea simple, cada nota tiene que sonar en el lugar correcto, con una duracion clara y con intencion.`,
    `La clase va a funcionar en cuatro momentos. Primero, escucha y cuenta. Antes de tocar, marca el pulso con el cuerpo o con la voz. Segundo, toca lento y controla el sonido. Tercero, usa la tablatura como mapa, no como piloto automatico. Cuarto, graba una toma breve para revisar si el resultado coincide con el objetivo.`,
    `La practica concreta es esta: ${lesson.exercise} Para ordenarla, segui estos pasos: ${practiceSteps} Trabaja en bloques cortos. Si algo falla, no repitas toda la pieza desde el principio. Aisla el compas o el cambio que cuesta, baja el tempo y vuelve a integrarlo cuando salga estable.`,
    `En esta clase tambien vas a usar la cancion de practica ${songTitle}. No la pienses como una cancion para lucirte, sino como un laboratorio musical. Primero toca el bajo solo. Despues usa el metronomo. Despues prueba con el MIDI completo o con la pista de AlphaTab si estas trabajando un archivo Guitar Pro. La meta es sostener la linea sin perder el pulso cuando aparece el contexto musical.`,
    `Los errores mas comunes que tenes que vigilar son estos: ${commonMistakes} Cuando aparezca uno de estos problemas, no lo tapes tocando mas fuerte ni acelerando. La correccion casi siempre es reducir velocidad, escuchar la duracion de cada nota y relajar la mano.`,
    `Para aprobar la clase, usa este criterio: ${criteria} La entrega esperada es: ${lesson.delivery} Una buena toma no tiene que ser perfecta, pero si tiene que mostrar control. Si el tiempo se cae, si las notas se mezclan o si no se entiende la forma, conviene repetir con menos velocidad.`,
    `Cierre de la clase: antes de grabar, hace una vuelta de prueba contando en voz alta. Despues graba una toma completa sin detenerte. Al escucharla, preguntate tres cosas: si el tempo esta firme, si el sonido es limpio y si se entiende la intencion musical. Si la respuesta es si, estas listo para avanzar.`
  ].join("\n\n");
}

function getSpeechVoices() {
  const voices = window.speechSynthesis?.getVoices?.() || [];
  if (voices.length) return Promise.resolve(voices);
  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => resolve(window.speechSynthesis?.getVoices?.() || []), 500);
    window.speechSynthesis.onvoiceschanged = () => {
      window.clearTimeout(timeout);
      resolve(window.speechSynthesis?.getVoices?.() || []);
    };
  });
}

function scorePodcastVoice(voice) {
  const name = `${voice.name || ""} ${voice.voiceURI || ""}`.toLowerCase();
  const language = String(voice.lang || "").toLowerCase();
  const feminineNames = ["elena", "paulina", "sabina", "monica", "mónica", "lucia", "lucía", "laura", "sofia", "sofía", "maria", "maría", "helena", "paloma", "carmen", "isabela", "google español de estados unidos"];
  const masculineNames = ["jorge", "diego", "carlos", "pablo", "miguel", "juan", "male", "hombre"];
  let score = 0;
  if (language === "es-ar") score += 100;
  else if (["es-uy", "es-py", "es-cl"].includes(language)) score += 80;
  else if (language.startsWith("es-419") || language.includes("latin")) score += 70;
  else if (language.startsWith("es-mx") || language.startsWith("es-co") || language.startsWith("es-pe")) score += 60;
  else if (language.startsWith("es") && language !== "es-es") score += 45;
  else if (language === "es-es") score -= 40;
  if (feminineNames.some((candidate) => name.includes(candidate))) score += 35;
  if (masculineNames.some((candidate) => name.includes(candidate))) score -= 35;
  if (name.includes("natural") || name.includes("premium")) score += 12;
  if (voice.localService) score += 4;
  return score;
}

function selectPodcastVoice(voices) {
  const selectedVoiceURI = window.localStorage?.getItem(PODCAST_VOICE_KEY);
  if (selectedVoiceURI) {
    const selectedVoice = voices.find((voice) => voice.voiceURI === selectedVoiceURI);
    if (selectedVoice) return selectedVoice;
  }
  return voices
    .filter((voice) => String(voice.lang || "").toLowerCase().startsWith("es"))
    .sort((a, b) => scorePodcastVoice(b) - scorePodcastVoice(a))[0] || null;
}

async function renderPodcastVoiceOptions() {
  if (!podcastVoiceSelect || !window.speechSynthesis) return;
  const voices = await getSpeechVoices();
  const spanishVoices = voices
    .filter((voice) => String(voice.lang || "").toLowerCase().startsWith("es"))
    .sort((a, b) => scorePodcastVoice(b) - scorePodcastVoice(a));
  if (!spanishVoices.length) {
    podcastVoiceSelect.innerHTML = `<option value="">Voz del navegador</option>`;
    podcastVoiceSelect.disabled = true;
    return;
  }
  const selectedVoice = selectPodcastVoice(spanishVoices);
  podcastVoiceSelect.disabled = false;
  podcastVoiceSelect.innerHTML = spanishVoices.map((voice) => {
    const label = `${voice.name} (${voice.lang})${String(voice.lang).toLowerCase() === "es-es" ? " - España" : ""}`;
    return `<option value="${escapeHtml(voice.voiceURI)}">${escapeHtml(label)}</option>`;
  }).join("");
  if (selectedVoice) podcastVoiceSelect.value = selectedVoice.voiceURI;
}

function stopLessonPodcast() {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  if (playPodcastButton) playPodcastButton.textContent = "Voz navegador";
}

async function playLessonPodcast() {
  if (!window.speechSynthesis) {
    authMessage.textContent = "Tu navegador no soporta lectura de voz.";
    return;
  }
  if (speechSynthesis.speaking) {
    stopLessonPodcast();
    return;
  }
  const lesson = lessons[state.currentLesson];
  const utterance = new SpeechSynthesisUtterance(buildLessonPodcastScript(lesson, state.currentLesson));
  const podcastVoice = selectPodcastVoice(await getSpeechVoices());
  if (podcastVoice) utterance.voice = podcastVoice;
  utterance.lang = "es-AR";
  utterance.rate = 0.9;
  utterance.pitch = 1.04;
  utterance.volume = 0.96;
  utterance.onend = () => {
    if (playPodcastButton) playPodcastButton.textContent = "Voz navegador";
  };
  utterance.onerror = () => {
    if (playPodcastButton) playPodcastButton.textContent = "Voz navegador";
  };
  if (playPodcastButton) playPodcastButton.textContent = "Detener";
  window.speechSynthesis.speak(utterance);
}

function downloadPodcastScript() {
  const lesson = lessons[state.currentLesson];
  const script = buildLessonPodcastScript(lesson, state.currentLesson);
  const notebookPrompt = [
    "Instrucciones para NotebookLM:",
    "Generar un audio en Español (Latinoamérica), tono docente, cálido y natural.",
    "Evitar español de España, evitar exceso de modismos y mantener una explicación clara para alumno principiante/intermedio de bajo eléctrico.",
    "Si la herramienta permite formato, usar The Brief o un audio de alrededor de 5 minutos con una sola narradora.",
    "",
    "Fuente / guion de la clase:",
    script
  ].join("\n");
  const blob = new Blob([notebookPrompt], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${String(state.currentLesson + 1).padStart(2, "0")}-guion-notebooklm-${slugifyFileName(lesson.title)}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function hasGeneratedSongTab(song) {
  return Boolean(song?.tab?.trim()) && !song?.songs?.length;
}

function formatPracticeSongs(song) {
  if (song?.songs?.length) {
    return song.songs.map((item, index) => `${index + 1}. ${item}`).join("\n");
  }
  return song?.tab || "";
}

function renderGpLibrary() {
  if (!gpLibraryList) return;
  const files = state.gpLibraryFiles;
  if (!files.length) {
    gpLibraryList.innerHTML = `<p class="helper-text">No hay archivos GP en la biblioteca local.</p>`;
    return;
  }
  gpLibraryList.innerHTML = files.map((file) => `
    <button type="button" class="gp-library-item" data-gp-path="${escapeHtml(file.path)}" data-gp-source="${escapeHtml(file.source || "local")}">
      <span class="gp-library-name">${escapeHtml(file.name)}</span>
      <span class="gp-library-meta">${escapeHtml(file.source === "supabase" ? "Supabase" : file.folder || "Biblioteca")} · ${escapeHtml(file.extension || "gp")}</span>
    </button>
  `).join("");
  gpLibraryList.querySelectorAll("[data-gp-path]").forEach((button) => {
    button.addEventListener("click", () => {
      loadGpLibraryFile(button.dataset.gpPath, button.dataset.gpSource).catch((error) => {
        alphaTabStatus.textContent = error.message || "No se pudo cargar el archivo GP";
      });
    });
  });
}

async function fetchGpLibrary() {
  if (!gpLibraryList) return;
  try {
    const response = await fetch("/api/gp-files", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || "No se pudo leer la biblioteca GP");
    state.gpLibraryFiles = Array.isArray(data.files) ? data.files : [];
    if (gpLibraryStatus) {
      gpLibraryStatus.textContent = state.gpLibraryFiles.length
        ? `${state.gpLibraryFiles.length} archivo${state.gpLibraryFiles.length === 1 ? "" : "s"} en ${data.source === "supabase" ? "Supabase" : "biblioteca local"}`
        : data.error || "Sin archivos GP locales";
    }
    renderGpLibrary();
  } catch (error) {
    state.gpLibraryFiles = [];
    if (gpLibraryStatus) gpLibraryStatus.textContent = error.message || "No se pudo leer la biblioteca GP";
    renderGpLibrary();
  }
}

function updateAlphaTabButtons() {
  const enabled = Boolean(state.alphaTabApi);
  if (alphaTabPlayButton) alphaTabPlayButton.disabled = !enabled;
  if (alphaTabStopButton) alphaTabStopButton.disabled = !enabled;
}

function getTrackDisplayName(track) {
  return String(track?.name || track?.shortName || "").trim();
}

function normalizeAlphaTabTracks(tracks) {
  if (!tracks) return [];
  if (Array.isArray(tracks)) return tracks;
  if (typeof tracks[Symbol.iterator] === "function") return Array.from(tracks);
  return Object.values(tracks).filter(Boolean);
}

function extractAlphaTabTracks(...sources) {
  for (const source of sources) {
    const tracks = normalizeAlphaTabTracks(source?.score?.tracks || source?.tracks || source);
    if (tracks.length) return tracks;
  }
  return [];
}

function getAlphaTabApiTracks(api = state.alphaTabApi) {
  return extractAlphaTabTracks(api?.score, api);
}

function onAlphaTabEvent(event, handler) {
  if (event && typeof event.on === "function") event.on(handler);
}

function renderAlphaTabTracks() {
  if (!alphaTabTracksContainer) return;
  const tracks = state.alphaTabTracks;
  if (!tracks.length) {
    alphaTabTracksContainer.innerHTML = `<p class="helper-text">Todavía no hay pistas cargadas. Abrí un archivo GP/MusicXML para verlas acá.</p>`;
    if (alphaTabTrackHint) alphaTabTrackHint.textContent = "Cargá un archivo para ver sus pistas";
    updateAlphaTabButtons();
    return;
  }

  if (alphaTabTrackHint) {
    alphaTabTrackHint.textContent = state.alphaTabVisibleTrackIndex == null
      ? `${tracks.length} pista${tracks.length === 1 ? "" : "s"} visible${tracks.length === 1 ? "" : "s"}`
      : `Mostrando pista ${state.alphaTabVisibleTrackIndex + 1} de ${tracks.length}`;
  }

  const allTracksActive = state.alphaTabVisibleTrackIndex == null;
  const allTracksButton = `
    <div class="alphatab-track alphatab-track-all ${allTracksActive ? "is-visible" : ""}">
      <div>
        <span class="alphatab-track-index">Todas</span>
        <span class="alphatab-track-name">Partitura completa</span>
        <span class="alphatab-track-meta">${tracks.length} pista${tracks.length === 1 ? "" : "s"} renderizada${tracks.length === 1 ? "" : "s"}</span>
      </div>
      <button type="button" class="mini-button secondary" data-track-view="all" ${allTracksActive ? "disabled" : ""}>Ver</button>
    </div>
  `;

  alphaTabTracksContainer.innerHTML = allTracksButton + tracks.map((track, index) => {
    const name = getTrackDisplayName(track) || `Pista ${index + 1}`;
    const isMuted = Boolean(track?.playbackInfo?.isMute);
    const isVisible = state.alphaTabVisibleTrackIndex === index;
    return `
      <div class="alphatab-track ${isMuted ? "is-muted" : ""} ${isVisible ? "is-visible" : ""}">
        <div>
          <span class="alphatab-track-index">Pista ${index + 1}</span>
          <span class="alphatab-track-name">${escapeHtml(name)}</span>
          <span class="alphatab-track-meta">${escapeHtml(track?.shortName || `Pista ${index + 1}`)} · ${isMuted ? "Muteada" : "Activa"}</span>
        </div>
        <div class="alphatab-track-actions">
          <button type="button" class="mini-button secondary" data-track-view="${index}" ${isVisible ? "disabled" : ""}>Ver</button>
          <button type="button" class="mini-button secondary" data-track-mute="${index}" aria-pressed="${isMuted ? "true" : "false"}">
            ${isMuted ? "Activar" : "Mutear"}
          </button>
        </div>
      </div>
    `;
  }).join("");

  alphaTabTracksContainer.querySelectorAll("[data-track-view]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.trackView;
      const nextVisibleTrackIndex = value === "all" ? null : Number(value);
      const tracksToRender = nextVisibleTrackIndex == null ? state.alphaTabTracks : [state.alphaTabTracks[nextVisibleTrackIndex]];
      if (!tracksToRender.length || !state.alphaTabApi) return;
      try {
        state.alphaTabVisibleTrackIndex = nextVisibleTrackIndex;
        state.alphaTabApi.renderTracks(tracksToRender);
        alphaTabStatus.textContent = nextVisibleTrackIndex == null
          ? `${state.alphaTabLoadedName || "Archivo"}: mostrando todas las pistas.`
          : `${state.alphaTabLoadedName || "Archivo"}: mostrando pista ${nextVisibleTrackIndex + 1}.`;
        renderAlphaTabTracks();
      } catch (error) {
        alphaTabStatus.textContent = error.message || "No se pudo cambiar la pista visible";
      }
    });
  });

  alphaTabTracksContainer.querySelectorAll("[data-track-mute]").forEach((button) => {
    button.addEventListener("click", () => {
      const trackIndex = Number(button.dataset.trackMute);
      const track = state.alphaTabTracks[trackIndex];
      if (!track || !state.alphaTabApi) return;
      const shouldMute = !Boolean(track?.playbackInfo?.isMute);
      try {
        state.alphaTabApi.changeTrackMute([track], shouldMute);
        if (track.playbackInfo) track.playbackInfo.isMute = shouldMute;
        alphaTabStatus.textContent = `${getTrackDisplayName(track) || `Pista ${trackIndex + 1}`}: ${shouldMute ? "muteada" : "activa"}`;
        renderAlphaTabTracks();
      } catch (error) {
        alphaTabStatus.textContent = error.message || "No se pudo cambiar el mute de la pista";
      }
    });
  });
}

function refreshAlphaTabTracks(tracks = state.alphaTabTracks) {
  if (!state.alphaTabApi) {
    state.alphaTabTracks = [];
    updateAlphaTabButtons();
    renderAlphaTabTracks();
    return [];
  }
  state.alphaTabTracks = normalizeAlphaTabTracks(tracks);
  state.alphaTabVisibleTrackIndex = null;
  renderAlphaTabTracks();
  if (!state.alphaTabTracks.length) {
    alphaTabStatus.textContent = state.alphaTabLoadedName
      ? `No se detectaron pistas en ${state.alphaTabLoadedName}.`
      : "No se detectaron pistas.";
    updateAlphaTabButtons();
    return state.alphaTabTracks;
  }
  try {
    state.alphaTabApi.renderTracks(state.alphaTabTracks);
  } catch (error) {
    alphaTabStatus.textContent = error.message || "No se pudieron mostrar las pistas";
  }
  alphaTabStatus.textContent = `${state.alphaTabLoadedName || "Archivo"} cargado. ${state.alphaTabTracks.length} pista${state.alphaTabTracks.length === 1 ? "" : "s"}.`;
  updateAlphaTabButtons();
  return state.alphaTabTracks;
}

function destroyAlphaTabApi() {
  if (!state.alphaTabApi) return;
  try {
    state.alphaTabApi.stop?.();
  } catch {}
  try {
    state.alphaTabApi.destroyAll?.();
  } catch {}
  state.alphaTabApi = null;
  state.alphaTabReady = false;
  state.alphaTabTracks = [];
  state.alphaTabVisibleTrackIndex = null;
  updateAlphaTabButtons();
}

function clearAlphaTabObjectUrl() {
  if (state.alphaTabObjectUrl) {
    URL.revokeObjectURL(state.alphaTabObjectUrl);
    state.alphaTabObjectUrl = null;
  }
}

function getAlphaTabLibrary() {
  return window.alphaTab || null;
}

function ensureAlphaTabLibrary() {
  const existingLibrary = getAlphaTabLibrary();
  if (existingLibrary?.AlphaTabApi) return Promise.resolve(existingLibrary);
  if (state.alphaTabScriptPromise) return state.alphaTabScriptPromise;

  state.alphaTabScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.defer = true;
    script.src = ALPHATAB_SCRIPT_URL;
    script.onload = () => resolve(getAlphaTabLibrary());
    script.onerror = () => {
      state.alphaTabScriptPromise = null;
      reject(new Error("No se pudo cargar AlphaTab"));
    };
    document.head.appendChild(script);
  });

  return state.alphaTabScriptPromise;
}

async function loadAlphaTabFile(file) {
  const alphaTabLibrary = await ensureAlphaTabLibrary();
  if (!alphaTabLibrary?.AlphaTabApi) {
    alphaTabStatus.textContent = "AlphaTab no esta cargado en este navegador.";
    return;
  }

  destroyAlphaTabApi();
  clearAlphaTabObjectUrl();
  state.alphaTabLoadedName = file.name;
  const isAlphaTex = /\.tex$/i.test(file.name);
  const objectUrl = isAlphaTex ? null : URL.createObjectURL(file);
  state.alphaTabObjectUrl = objectUrl;
  alphaTabStatus.textContent = `Cargando ${file.name}...`;
  alphaTabViewer.innerHTML = "";

  const api = new alphaTabLibrary.AlphaTabApi(alphaTabViewer, {
    core: {
      scriptFile: ALPHATAB_SCRIPT_URL,
      fontDirectory: ALPHATAB_FONT_URL,
      engine: "svg",
      tex: isAlphaTex,
      useWorkers: true,
      includeNoteBounds: true,
      ...(objectUrl ? { file: objectUrl } : {})
    },
    player: {
      enablePlayer: true,
      playerMode: 1,
      outputMode: 0,
      soundFont: ALPHATAB_SOUNDFONT_URL,
      scrollElement: alphaTabViewer,
      scrollMode: alphaTabLibrary.ScrollMode?.Smooth ?? 3,
      scrollOffsetY: 32,
      scrollSpeed: 220,
      nativeBrowserSmoothScroll: false,
      enableCursor: true,
      enableAnimatedBeatCursor: true,
      enableElementHighlighting: true
    }
  });

  state.alphaTabApi = api;
  state.alphaTabVisibleTrackIndex = null;
  updateAlphaTabButtons();

  onAlphaTabEvent(api.renderStartedAll || api.renderStarted, () => {
    alphaTabStatus.textContent = `Renderizando ${file.name}...`;
  });
  onAlphaTabEvent(api.renderFinishedAll || api.renderFinished, () => {
    alphaTabStatus.textContent = `Listo: ${file.name}`;
  });
  onAlphaTabEvent(api.postRenderFinishedAll || api.postRenderFinished, () => {
    alphaTabStatus.textContent = `Listo para practicar: ${file.name}`;
    if (state.alphaTabTracks.length <= 1) {
      refreshAlphaTabTracks(getAlphaTabApiTracks(api));
    }
  });
  const handleScoreLoaded = (...args) => {
    alphaTabStatus.textContent = `Cargado: ${file.name}`;
    refreshAlphaTabTracks(extractAlphaTabTracks(...args, api?.score, api));
  };
  onAlphaTabEvent(api.scoreLoadedAll, handleScoreLoaded);
  onAlphaTabEvent(api.scoreLoaded, handleScoreLoaded);
  onAlphaTabEvent(api.errorAll || api.error, (error) => {
    alphaTabStatus.textContent = `Error cargando ${file.name}: ${error?.message || error || "desconocido"}`;
  });

  if (isAlphaTex) {
    const tex = await file.text();
    api.texAll(tex);
  }

  refreshAlphaTabTracks(getAlphaTabApiTracks(api));
}

async function loadGpLibraryFile(relativePath, source = "local") {
  const fileInfo = state.gpLibraryFiles.find((file) => file.path === relativePath);
  const fileName = fileInfo?.name || relativePath.split("/").pop() || "archivo.gp";
  alphaTabStatus.textContent = `Cargando ${fileName}...`;
  const response = await fetch(`/api/gp-file?source=${encodeURIComponent(source)}&path=${encodeURIComponent(relativePath)}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("No se pudo cargar el archivo de la biblioteca");
  }
  const blob = await response.blob();
  const file = typeof File === "function"
    ? new File([blob], fileName, { type: blob.type || "application/octet-stream" })
    : Object.assign(blob, { name: fileName });
  await loadAlphaTabFile(file);
}

function stopSongMidi() {
  state.midiTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.midiTimeouts = [];
  if (state.midiStopTimer) window.clearTimeout(state.midiStopTimer);
  state.midiStopTimer = null;
  state.midiNodes.forEach((node) => {
    try {
      node.stop(0);
    } catch {
      try {
        node.disconnect();
      } catch {}
    }
  });
  state.midiNodes = [];
  if (state.audioContext && state.audioContext.state !== "closed") {
    state.audioContext.close().catch(() => {});
  }
  state.audioContext = null;
  state.midiMaster = null;
  state.midiSamples = null;
  state.bassBuffers.clear();
  state.soundFontBuffers.clear();
  state.soundFontAvailable = false;
  state.isMidiPlaying = false;
  state.midiMode = null;
  if (playBassMidiButton) playBassMidiButton.textContent = "MIDI bajo";
  if (playSongMidiButton) playSongMidiButton.textContent = "MIDI cancion completa";
}

function stopMetronome() {
  if (state.metronomeInterval) window.clearInterval(state.metronomeInterval);
  state.metronomeInterval = null;
  state.metronomeTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.metronomeTimeouts = [];
  if (state.metronomeContext && state.metronomeContext.state !== "closed") {
    state.metronomeContext.close().catch(() => {});
  }
  state.metronomeContext = null;
  state.isMetronomePlaying = false;
  if (metronomeButton) metronomeButton.textContent = "Metronomo";
}

function trackMidiNode(node) {
  state.midiNodes.push(node);
  node.addEventListener("ended", () => {
    state.midiNodes = state.midiNodes.filter((item) => item !== node);
  }, { once: true });
  return node;
}

function ensureMidiMaster(audioContext) {
  if (state.midiMaster) return state.midiMaster;
  const compressor = audioContext.createDynamicsCompressor();
  const masterGain = audioContext.createGain();
  compressor.threshold.setValueAtTime(-18, audioContext.currentTime);
  compressor.knee.setValueAtTime(18, audioContext.currentTime);
  compressor.ratio.setValueAtTime(4, audioContext.currentTime);
  compressor.attack.setValueAtTime(0.004, audioContext.currentTime);
  compressor.release.setValueAtTime(0.18, audioContext.currentTime);
  masterGain.gain.setValueAtTime(0.78, audioContext.currentTime);
  compressor.connect(masterGain);
  masterGain.connect(audioContext.destination);
  state.midiMaster = compressor;
  return compressor;
}

function createSampleBuffer(audioContext, duration, render) {
  const sampleRate = audioContext.sampleRate;
  const buffer = audioContext.createBuffer(1, Math.ceil(duration * sampleRate), sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    const time = index / sampleRate;
    data[index] = render(time, duration);
  }
  return buffer;
}

function noiseAt(index) {
  const value = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
}

function createBassStringBuffer(audioContext, midi, duration) {
  const sampleRate = audioContext.sampleRate;
  const frequency = midiToFrequency(midi);
  const length = Math.ceil(duration * sampleRate);
  const delay = Math.max(2, Math.round(sampleRate / frequency));
  const ring = new Float32Array(delay);
  const buffer = audioContext.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  const damping = 0.493 + Math.max(0, 58 - midi) * 0.0009;
  const brightness = Math.max(0.12, Math.min(0.34, 0.34 - (midi - 40) * 0.006));

  for (let index = 0; index < delay; index += 1) {
    const pickShape = 1 - Math.abs((index / delay) * 2 - 1);
    ring[index] = (noiseAt(index + midi * 101) * 0.8 + Math.sin(index * 0.77) * 0.2) * (0.45 + pickShape * 0.55);
  }

  let previous = 0;
  for (let index = 0; index < length; index += 1) {
    const ringIndex = index % delay;
    const nextIndex = (ringIndex + 1) % delay;
    const averaged = (ring[ringIndex] + ring[nextIndex]) * damping;
    const stringValue = averaged * (1 - brightness) + ring[ringIndex] * brightness;
    ring[ringIndex] = stringValue;

    const time = index / sampleRate;
    const attack = Math.min(1, time / 0.006);
    const release = Math.min(1, Math.max(0, (duration - time) / 0.08));
    const body = stringValue * 0.82 + previous * 0.18;
    const finger = noiseAt(index + 17) * Math.exp(-time * 65) * 0.04;
    const fret = Math.sin(Math.PI * 2 * 1250 * time) * Math.exp(-time * 42) * 0.025;
    data[index] = Math.tanh((body + finger + fret) * 1.4) * attack * release * 0.95;
    previous = body;
  }

  return buffer;
}

function getBassBuffer(audioContext, midi, duration) {
  const key = `${Math.round(midi)}:${audioContext.sampleRate}:${duration.toFixed(2)}`;
  if (!state.bassBuffers.has(key)) {
    state.bassBuffers.set(key, createBassStringBuffer(audioContext, midi, duration));
  }
  return state.bassBuffers.get(key);
}

function ensureMidiSamples(audioContext) {
  if (state.midiSamples) return state.midiSamples;
  const samples = {
    chord: createSampleBuffer(audioContext, 2.6, (time) => {
      const attack = Math.min(1, time / 0.08);
      const decay = Math.exp(-time * 0.75);
      return (
        Math.sin(Math.PI * 2 * 220 * time) * 0.3
        + Math.sin(Math.PI * 2 * 330 * time) * 0.2
        + Math.sin(Math.PI * 2 * 440 * time) * 0.12
      ) * attack * decay * 0.35;
    }),
    kick: createSampleBuffer(audioContext, 0.42, (time) => {
      const frequency = 52 + 70 * Math.exp(-time * 22);
      return Math.sin(Math.PI * 2 * frequency * time) * Math.exp(-time * 11) * 0.95;
    }),
    snare: createSampleBuffer(audioContext, 0.28, (time) => {
      const index = Math.floor(time * audioContext.sampleRate);
      const noise = noiseAt(index) * Math.exp(-time * 18);
      const tone = Math.sin(Math.PI * 2 * 185 * time) * Math.exp(-time * 12);
      return (noise * 0.55 + tone * 0.22) * 0.8;
    }),
    hat: createSampleBuffer(audioContext, 0.1, (time) => {
      const index = Math.floor(time * audioContext.sampleRate);
      return noiseAt(index) * Math.exp(-time * 55) * 0.34;
    }),
    click: createSampleBuffer(audioContext, 0.08, (time) => {
      return Math.sin(Math.PI * 2 * 1600 * time) * Math.exp(-time * 48) * 0.45;
    })
  };
  state.midiSamples = samples;
  return samples;
}

function playSample(audioContext, buffer, start, duration, playbackRate, gainValue, output, options = {}) {
  const source = trackMidiNode(audioContext.createBufferSource());
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  source.buffer = buffer;
  source.playbackRate.setValueAtTime(playbackRate, start);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(options.filterFrequency || 3200, start);
  filter.Q.setValueAtTime(options.filterQ || 0.4, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + (options.attack || 0.01));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(output);
  source.start(start);
  source.stop(start + duration + 0.02);
}

function playSoundFontSample(audioContext, instrument, midi, start, duration, gainValue, output, options = {}) {
  const buffer = state.soundFontBuffers.get(`${instrument}:${midiToSoundFontNote(midi)}`);
  if (!buffer) return false;
  const source = trackMidiNode(audioContext.createBufferSource());
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(options.filterFrequency || 9000, start);
  filter.Q.setValueAtTime(options.filterQ || 0.3, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + (options.attack || 0.006));
  gain.gain.setValueAtTime(gainValue * (options.sustain || 0.88), Math.max(start + 0.02, start + duration - 0.08));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(output);
  source.start(start);
  source.stop(start + duration + 0.08);
  return true;
}

function envelope(gain, start, peak, attack, decay, sustain, release, end) {
  gain.gain.cancelScheduledValues(start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain), start + attack + decay);
  gain.gain.setValueAtTime(Math.max(0.0001, sustain), Math.max(start + attack + decay, end - release));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
}

function playClick(audioContext, event, startTime, output) {
  const samples = ensureMidiSamples(audioContext);
  const noteStart = startTime + event.time;
  playSample(audioContext, samples.click, noteStart, 0.07, event.midi >= 72 ? 1.35 : 1, 0.65, output);
}

function playDrum(audioContext, event, startTime, output) {
  const noteStart = startTime + event.time;
  const samples = ensureMidiSamples(audioContext);
  if (event.drum === "kick") playSample(audioContext, samples.kick, noteStart, 0.34, 1, 0.95, output);
  else if (event.drum === "snare") playSample(audioContext, samples.snare, noteStart, 0.22, 1, 0.55, output);
  else playSample(audioContext, samples.hat, noteStart, 0.08, 1, 0.42, output);
}

function playChord(audioContext, event, startTime, output) {
  const noteStart = startTime + event.time;
  if (hasSoundFontSample(SOUNDFONT_INSTRUMENTS.chord, event.midi) && playSoundFontSample(audioContext, SOUNDFONT_INSTRUMENTS.chord, event.midi, noteStart, Math.max(0.25, event.duration * 0.92), 0.38, output, {
    attack: 0.018,
    filterFrequency: 4200,
    sustain: 0.72
  })) return;
  const samples = ensureMidiSamples(audioContext);
  const playbackRate = midiToFrequency(event.midi) / 220;
  playSample(audioContext, samples.chord, noteStart, Math.max(0.25, event.duration * 0.92), playbackRate, 0.42, output);
}

function playBass(audioContext, event, startTime, output) {
  const noteStart = startTime + event.time;
  const noteDuration = Math.max(0.18, event.duration * 0.96);
  if (hasSoundFontSample(SOUNDFONT_INSTRUMENTS.bass, event.midi) && playSoundFontSample(audioContext, SOUNDFONT_INSTRUMENTS.bass, event.midi, noteStart, noteDuration, 0.92, output, {
    attack: 0.004,
    filterFrequency: 3200,
    filterQ: 0.6,
    sustain: 0.82
  })) return;
  const bassBuffer = getBassBuffer(audioContext, event.midi, Math.min(2.4, noteDuration + 0.34));
  const source = trackMidiNode(audioContext.createBufferSource());
  const amp = audioContext.createGain();
  const tone = audioContext.createBiquadFilter();
  const presence = audioContext.createBiquadFilter();
  const sub = trackMidiNode(audioContext.createOscillator());
  const subGain = audioContext.createGain();
  const subEnd = noteStart + noteDuration;

  source.buffer = bassBuffer;
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(1450, noteStart);
  tone.Q.setValueAtTime(0.7, noteStart);
  presence.type = "peaking";
  presence.frequency.setValueAtTime(760, noteStart);
  presence.Q.setValueAtTime(0.8, noteStart);
  presence.gain.setValueAtTime(2.2, noteStart);
  amp.gain.setValueAtTime(0.0001, noteStart);
  amp.gain.exponentialRampToValueAtTime(0.82, noteStart + 0.008);
  amp.gain.setValueAtTime(0.76, Math.max(noteStart + 0.02, subEnd - 0.08));
  amp.gain.exponentialRampToValueAtTime(0.0001, subEnd);

  source.connect(tone);
  tone.connect(presence);
  presence.connect(amp);
  amp.connect(output);
  source.start(noteStart);
  source.stop(subEnd + 0.04);

  sub.type = "sine";
  sub.frequency.setValueAtTime(midiToFrequency(event.midi), noteStart);
  envelope(subGain, noteStart, 0.07, 0.02, 0.12, 0.028, 0.08, subEnd);
  sub.connect(subGain);
  subGain.connect(output);
  sub.start(noteStart);
  sub.stop(subEnd + 0.03);
}

function playMidiEvent(audioContext, event, startTime, output) {
  if (event.click) playClick(audioContext, event, startTime, output);
  else if (event.drum) playDrum(audioContext, event, startTime, output);
  else if (event.chord) playChord(audioContext, event, startTime, output);
  else playBass(audioContext, event, startTime, output);
}

function playMetronomeTick(audioContext, startTime, accented) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  osc.type = accented ? "triangle" : "sine";
  osc.frequency.setValueAtTime(accented ? 1760 : 1320, startTime);
  filter.type = "highpass";
  filter.frequency.setValueAtTime(680, startTime);
  filter.Q.setValueAtTime(0.6, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(accented ? 0.24 : 0.14, startTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.07);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  osc.start(startTime);
  osc.stop(startTime + 0.09);
}

async function playMetronome() {
  if (state.isMetronomePlaying) {
    stopMetronome();
    return;
  }
  const lesson = lessons[state.currentLesson];
  const tempo = lesson.tempo || 80;
  const beatSeconds = 60 / tempo;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    authMessage.textContent = "Este navegador no soporta audio para el metronomo.";
    return;
  }
  stopMetronome();
  state.metronomeContext ||= new AudioContextClass();
  if (state.metronomeContext.state === "suspended") await state.metronomeContext.resume();
  if (state.metronomeContext.state === "closed") {
    state.metronomeContext = new AudioContextClass();
    if (state.metronomeContext.state === "suspended") await state.metronomeContext.resume();
  }
  state.isMetronomePlaying = true;
  if (metronomeButton) metronomeButton.textContent = `Detener metronomo (${tempo} BPM)`;

  const startTime = state.metronomeContext.currentTime + 0.05;
  let beatIndex = 0;
  const tick = () => {
    if (!state.isMetronomePlaying || !state.metronomeContext || state.metronomeContext.state === "closed") return;
    const scheduledTime = state.metronomeContext.currentTime + 0.03;
    playMetronomeTick(state.metronomeContext, scheduledTime, beatIndex % 4 === 0);
    beatIndex += 1;
  };

  playMetronomeTick(state.metronomeContext, startTime, true);
  beatIndex = 1;
  state.metronomeInterval = window.setInterval(tick, Math.max(120, beatSeconds * 1000));
}

async function playSongMidi(mode) {
  if (state.isMidiPlaying && state.midiMode === mode) {
    stopSongMidi();
    return;
  }
  const lesson = lessons[state.currentLesson];
  if (!hasGeneratedSongTab(lesson.song)) {
    alphaTabStatus.textContent = "Para estas canciones, cargá un archivo GP/MusicXML en AlphaTab.";
    return;
  }
  const timing = getSongTiming(lesson.song);
  const baseEvents = parseSongTab(lesson.song.tab, lesson.tempo || 80, timing);
  const events = mode === "full"
    ? buildFullSongEvents(baseEvents, lesson.tempo || 80, timing)
    : buildCompleteSongEvents(baseEvents, lesson.tempo || 80, FULL_SONG_REPEATS, timing);
  if (!events.length) return;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    authMessage.textContent = "Este navegador no soporta audio MIDI Web.";
    return;
  }
  stopSongMidi();
  state.audioContext ||= new AudioContextClass();
  if (state.audioContext.state === "suspended") await state.audioContext.resume();
  state.isMidiPlaying = true;
  state.midiMode = mode;
  if (mode === "full") playSongMidiButton.textContent = "Cargando samples...";
  else playBassMidiButton.textContent = "Cargando samples...";
  await prepareSoundFonts(state.audioContext, events, mode);
  if (!state.isMidiPlaying || state.midiMode !== mode) return;
  if (mode === "full") playSongMidiButton.textContent = "Detener cancion";
  else playBassMidiButton.textContent = "Detener bajo";

  const startTime = state.audioContext.currentTime + 0.06;
  const output = ensureMidiMaster(state.audioContext);
  events.forEach((event) => playMidiEvent(state.audioContext, event, startTime, output));
  const totalMs = Math.ceil((events.at(-1).time + events.at(-1).duration + 0.2) * 1000);
  state.midiStopTimer = window.setTimeout(stopSongMidi, totalMs);
}

const authBadge = $("#auth-badge");
const authMessage = $("#auth-message");
const demoSessionBox = $("#demo-session-box");
const demoUserSelect = $("#demo-user-select");
const demoEnterButton = $("#demo-enter-button");
const authName = $("#auth-name");
const authEmail = $("#auth-email");
const authPassword = $("#auth-password");
const signInButton = $("#sign-in-button");
const signUpButton = $("#sign-up-button");
const signOutButton = $("#sign-out-button");
const currentUserName = $("#current-user-name");
const currentUserRole = $("#current-user-role");
const currentStudentCount = $("#current-student-count");
const lessonButtons = $("#lesson-buttons");
const lessonTitle = $("#lesson-title");
const lessonGoal = $("#lesson-goal");
const lessonContent = $("#lesson-content");
const lessonDevelopmentSummary = $("#lesson-development-summary");
const lessonDevelopmentSteps = $("#lesson-development-steps");
const lessonDevelopmentMistakes = $("#lesson-development-mistakes");
const lessonDevelopmentCriteria = $("#lesson-development-criteria");
const lessonPodcastSummary = $("#lesson-podcast-summary");
const lessonPodcastScript = $("#lesson-podcast-script");
const lessonPodcastAudio = $("#lesson-podcast-audio");
const playPodcastButton = $("#play-podcast-button");
const downloadPodcastScriptButton = $("#download-podcast-script");
const podcastVoiceSelect = $("#podcast-voice-select");
const lessonExercise = $("#lesson-exercise");
const lessonDelivery = $("#lesson-delivery");
const lessonTab = $("#lesson-tab");
const lessonSongTitle = $("#lesson-song-title");
const lessonSongStyle = $("#lesson-song-style");
const lessonSongTab = $("#lesson-song-tab");
const playBassMidiButton = $("#play-bass-midi");
const playSongMidiButton = $("#play-song-midi");
const metronomeButton = $("#metronome-button");
const downloadSongMidiButton = $("#download-song-midi");
const lessonRhythm = $("#lesson-rhythm");
const lessonFingering = $("#lesson-fingering");
const copyTabButton = $("#copy-tab-button");
const lessonStatus = $("#lesson-status");
const progressBar = $("#progress-bar");
const progressLabel = $("#progress-label");
const scoreGrid = $("#score-grid");
const feedbackBox = $("#feedback-box");
const analysisDetail = $("#analysis-detail");
const aiReadiness = $("#ai-readiness");
const sendTeacher = $("#send-teacher");
const recordToggle = $("#record-toggle");
const recordingState = $("#recording-state");
const analyzeButton = $("#analyze-button");
const clearRecordingButton = $("#clear-recording");
const audioPlayback = $("#audio-playback");
const audioFileInput = $("#audio-file-input");
const micMeterFill = $("#mic-meter-fill");
const micMeterLabel = $("#mic-meter-label");
const takeMeta = $("#take-meta");
const audioMarkers = $("#audio-markers");
const audioMarkerRail = $("#audio-marker-rail");
const audioMarkerList = $("#audio-marker-list");
const alphaTabStatus = $("#alphatab-status");
const alphaTabFileInput = $("#alphatab-file-input");
const alphaTabPlayButton = $("#alphatab-play");
const alphaTabStopButton = $("#alphatab-stop");
const alphaTabViewer = $("#alphatab-viewer");
const alphaTabRepertoireContainer = $("#alphatab-repertoire");
const alphaTabTrackHint = $("#alphatab-track-hint");
const alphaTabTracksContainer = $("#alphatab-tracks");
const gpLibraryStatus = $("#gp-library-status");
const gpLibraryList = $("#gp-library-list");
const submissionList = $("#submission-list");
const submissionCount = $("#submission-count");
const submissionTitle = $("#submission-title");
const submissionDetail = $("#submission-detail");
const assignedCount = $("#assigned-count");
const createStudentName = $("#create-student-name");
const createStudentEmail = $("#create-student-email");
const createStudentPassword = $("#create-student-password");
const createStudentButton = $("#create-student-button");
const studentAssignSelect = $("#student-assign-select");
const assignStudentButton = $("#assign-student-button");
const assignedStudents = $("#assigned-students");
const bassCanvas = $("#bass-canvas");
const DEMO_USER_KEY = "bajo_demo_user_id";

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function drawBassCanvas() {
  if (!bassCanvas) return;
  const rect = bassCanvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  bassCanvas.width = Math.max(1, Math.round(rect.width * dpr));
  bassCanvas.height = Math.max(1, Math.round(rect.height * dpr));
  const context = bassCanvas.getContext("2d");
  const scale = Math.min(rect.width / 720, rect.height / 480);
  const offsetX = (rect.width - 720 * scale) / 2;
  const offsetY = (rect.height - 480 * scale) / 2;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, rect.width, rect.height);
  context.translate(offsetX + 360 * scale, offsetY + 240 * scale);
  context.rotate(-0.12);
  context.scale(scale, scale);
  context.translate(-360, -240);

  const bodyGradient = context.createLinearGradient(410, 120, 650, 350);
  bodyGradient.addColorStop(0, "#2dd4bf");
  bodyGradient.addColorStop(0.46, "#116774");
  bodyGradient.addColorStop(1, "#111720");
  const woodGradient = context.createLinearGradient(80, 205, 480, 250);
  woodGradient.addColorStop(0, "#5d381f");
  woodGradient.addColorStop(0.45, "#b9783d");
  woodGradient.addColorStop(1, "#6c3e22");

  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.32)";
  context.shadowBlur = 28;
  context.shadowOffsetY = 26;
  context.fillStyle = woodGradient;
  drawRoundedRect(context, 72, 205, 430, 52, 8);
  context.fill();
  context.restore();
  context.fillStyle = "#d8c7a5";
  drawRoundedRect(context, 474, 196, 18, 70, 4);
  context.fill();

  context.save();
  context.fillStyle = bodyGradient;
  context.beginPath();
  context.moveTo(475, 140);
  context.bezierCurveTo(545, 82, 650, 92, 680, 172);
  context.bezierCurveTo(722, 285, 632, 394, 522, 356);
  context.bezierCurveTo(468, 404, 382, 360, 405, 289);
  context.bezierCurveTo(336, 256, 360, 176, 436, 174);
  context.bezierCurveTo(426, 152, 446, 139, 475, 140);
  context.closePath();
  context.shadowColor = "rgba(0, 0, 0, 0.32)";
  context.shadowBlur = 34;
  context.shadowOffsetY = 22;
  context.fill();
  context.restore();

  const gloss = context.createRadialGradient(570, 185, 10, 570, 185, 130);
  gloss.addColorStop(0, "rgba(255, 255, 255, 0.28)");
  gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = gloss;
  context.beginPath();
  context.ellipse(570, 190, 115, 82, -0.35, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(7, 16, 14, 0.96)";
  context.beginPath();
  context.ellipse(460, 154, 74, 44, -0.34, 0, Math.PI * 2);
  context.fill();
  const guardGradient = context.createLinearGradient(475, 190, 590, 315);
  guardGradient.addColorStop(0, "#fff7e4");
  guardGradient.addColorStop(1, "#cdbb96");
  context.fillStyle = guardGradient;
  context.beginPath();
  context.moveTo(480, 185);
  context.bezierCurveTo(532, 166, 600, 204, 604, 260);
  context.bezierCurveTo(576, 302, 516, 320, 468, 292);
  context.bezierCurveTo(440, 250, 444, 203, 480, 185);
  context.closePath();
  context.fill();
  context.fillStyle = "#0b1110";
  drawRoundedRect(context, 505, 238, 92, 28, 7);
  context.fill();
  context.fillStyle = "#b9aa88";
  drawRoundedRect(context, 456, 283, 72, 48, 7);
  context.fill();
  context.strokeStyle = "rgba(255, 255, 255, 0.72)";
  context.lineCap = "round";
  [214, 228, 242, 256].forEach((y, index) => {
    context.lineWidth = 1.2 + index * 0.55;
    context.beginPath();
    context.moveTo(64, y);
    context.lineTo(648, y + index * 5 - 5);
    context.stroke();
  });
  context.strokeStyle = "rgba(236, 219, 181, 0.82)";
  context.lineWidth = 2;
  [132, 182, 232, 282, 332, 382, 432].forEach((x) => {
    context.beginPath();
    context.moveTo(x, 202);
    context.lineTo(x, 260);
    context.stroke();
  });
}

function loadStoredSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    state.session = raw ? JSON.parse(raw) : null;
  } catch {
    state.session = null;
  }
}

function getStoredDemoUserId() {
  return window.localStorage.getItem(DEMO_USER_KEY) || "";
}

function setStoredDemoUserId(userId) {
  if (userId) window.localStorage.setItem(DEMO_USER_KEY, userId);
  else window.localStorage.removeItem(DEMO_USER_KEY);
}

function saveStoredSession(session) {
  state.session = session;
  if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(SESSION_KEY);
}

function authHeaders(extra = {}) {
  if (state.config?.demoMode) {
    const demoUserId = getStoredDemoUserId();
    return demoUserId ? { "x-demo-user-id": demoUserId, ...extra } : { ...extra };
  }
  return state.session?.access_token
    ? { authorization: `Bearer ${state.session.access_token}`, ...extra }
    : { ...extra };
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Error de servidor");
  return data;
}

async function fetchConfig() {
  state.config = await fetchJson("/api/config");
}

async function supabaseAuthRequest(path, body) {
  const response = await fetch(`${state.config.supabaseUrl}${path}`, {
    method: "POST",
    headers: {
      apikey: state.config.supabaseAnonKey,
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.msg || data.error_description || data.error || "Error de autenticacion");
  return data;
}

async function signIn() {
  const email = authEmail.value.trim();
  const password = authPassword.value;
  if (!email || !password) throw new Error("Completa email y contrasena");
  const data = await supabaseAuthRequest("/auth/v1/token?grant_type=password", { email, password });
  saveStoredSession(data);
  await ensureProfile(authName.value.trim());
}

async function signUp() {
  const name = authName.value.trim();
  const email = authEmail.value.trim();
  const password = authPassword.value;
  if (!name || !email || !password) throw new Error("Completa nombre, email y contrasena");
  const data = await supabaseAuthRequest("/auth/v1/signup", {
    email,
    password,
    data: { name }
  });
  if (data.session?.access_token) {
    saveStoredSession(data.session);
    await ensureProfile(name);
  } else {
    authMessage.textContent = "Cuenta creada. Revisa tu email para confirmar antes de ingresar.";
  }
}

async function signOut() {
  if (state.config?.demoMode) {
    setStoredDemoUserId("");
  }
  saveStoredSession(null);
  state.activeUser = null;
  state.approved = [];
  state.submissions = [];
  state.teacherSubmissions = [];
  state.assignedStudents = [];
  state.availableStudents = [];
  renderAuthUi();
  renderSessionMeta();
  renderLesson();
  renderAssignments();
  renderSubmissions();
  resetFeedbackPanel();
}

async function ensureProfile(name = "") {
  await fetchJson("/api/auth/profile", {
    method: "POST",
    headers: {
      ...authHeaders(),
      "content-type": "application/json"
    },
    body: JSON.stringify({ name })
  });
}

function renderAuthUi() {
  const signedIn = state.config?.demoMode
    ? Boolean(state.activeUser)
    : Boolean(state.session?.access_token && state.activeUser);
  authBadge.textContent = signedIn ? `${state.activeUser.name} · ${state.activeUser.role === "teacher" ? "Profesor" : "Alumno"}` : "Sin autenticar";
  signOutButton.hidden = !signedIn;
  signInButton.disabled = !state.config?.authEnabled || state.config?.demoMode;
  signUpButton.disabled = !state.config?.authEnabled || state.config?.demoMode;
  authName.disabled = Boolean(state.config?.demoMode);
  authEmail.disabled = Boolean(state.config?.demoMode);
  authPassword.disabled = Boolean(state.config?.demoMode);
  demoSessionBox.hidden = !state.config?.demoMode;
  document.querySelector(".auth-form:not(#demo-session-box)")?.toggleAttribute("hidden", Boolean(state.config?.demoMode));
  const canRecord = state.activeUser?.role === "student";
  recordToggle.disabled = !canRecord;
  audioFileInput.disabled = !canRecord;
  clearRecordingButton.disabled = !canRecord || !state.audioBlob;
  if (!canRecord && state.activeUser?.role === "teacher") {
    recordingState.textContent = "Solo alumnos";
  } else if (!canRecord && !state.activeUser) {
    recordingState.textContent = "Inicia sesion";
  } else if (!state.audioBlob && recordingState.textContent !== "Grabando") {
    recordingState.textContent = "Listo";
  }
}

function renderSessionMeta() {
  if (!state.activeUser) {
    currentUserName.textContent = state.config?.demoMode ? "Modo demo" : state.config?.authEnabled ? "Inicia sesion" : "Modo local";
    currentUserRole.textContent = state.config?.demoMode
      ? "Elegi un alumno o profesor demo para probar la app"
      : state.config?.authEnabled
      ? "Usa Supabase Auth para entrar como alumno o profesor"
      : "Configura Supabase para habilitar autenticacion real";
    currentStudentCount.textContent = `${state.studentCount || 0} alumnos`;
    return;
  }
  currentUserName.textContent = state.activeUser.name;
  currentUserRole.textContent = state.activeUser.role === "teacher"
    ? "Vista general de profesor con todas las entregas"
    : `Alumno activo · ${state.approved.length} clases aprobadas`;
  currentStudentCount.textContent = `${state.studentCount} alumnos`;
}

function renderDemoUsers() {
  if (!state.config?.demoMode) return;
  const stored = getStoredDemoUserId();
  demoUserSelect.innerHTML = `
    <option value="">Seleccionar usuario demo</option>
    ${state.users.map((user) => `<option value="${escapeHtml(user.id)}" ${user.id === stored ? "selected" : ""}>${escapeHtml(user.name)} · ${user.role === "teacher" ? "Profesor" : "Alumno"}</option>`).join("")}
  `;
}

function renderLessonButtons() {
  const isStudent = state.activeUser?.role === "student";
  lessonButtons.innerHTML = lessons.map((lesson, index) => {
    const active = index === state.currentLesson ? " is-active" : "";
    const approved = state.approved.includes(index) ? " is-approved" : "";
    const label = isStudent ? (state.approved.includes(index) ? "Aprobada" : "En practica") : "Disponible";
    return `
      <button class="lesson-button${active}${approved}" type="button" data-lesson="${index}">
        <strong>${index + 1}. ${escapeHtml(lesson.title.replace(/^Clase \d+: /, ""))}</strong>
        <span>${label}</span>
      </button>
    `;
  }).join("");
}

function renderProgress() {
  progressLabel.textContent = `${state.approved.length}/${lessons.length} aprobadas`;
  progressBar.style.width = `${(state.approved.length / lessons.length) * 100}%`;
}

function resetFeedbackPanel() {
  aiReadiness.textContent = "Sin entrega";
  scoreGrid.innerHTML = "";
  feedbackBox.textContent = "Graba una entrega para recibir una devolucion.";
  analysisDetail.textContent = "Aca vas a ver el detalle tecnico de la toma: tempo, errores de entrada y comparacion nota por nota.";
  clearAudioMarkers();
  sendTeacher.disabled = true;
}

function renderLesson() {
  stopMetronome();
  stopSongMidi();
  stopLessonPodcast();
  const lesson = lessons[state.currentLesson];
  const podcastScript = buildLessonPodcastScript(lesson, state.currentLesson);
  const song = lesson.song || { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: [], tab: "" };
  lessonTitle.textContent = lesson.title;
  lessonGoal.textContent = lesson.goal;
  lessonExercise.textContent = lesson.exercise;
  lessonDelivery.textContent = lesson.delivery;
  lessonTab.textContent = lesson.tab;
  lessonSongTitle.textContent = song.songs?.length ? song.title : `Cancion de practica: ${song.title}`;
  lessonSongStyle.textContent = song.style;
  lessonSongTab.textContent = formatPracticeSongs(song);
  const generatedSongTabAvailable = hasGeneratedSongTab(song);
  if (playBassMidiButton) playBassMidiButton.disabled = !generatedSongTabAvailable;
  if (playSongMidiButton) playSongMidiButton.disabled = !generatedSongTabAvailable;
  if (downloadSongMidiButton) downloadSongMidiButton.disabled = !generatedSongTabAvailable;
  lessonDevelopmentSummary.textContent = lesson.development.summary;
  lessonDevelopmentSteps.innerHTML = lesson.development.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  lessonDevelopmentMistakes.innerHTML = lesson.development.mistakes.map((mistake) => `<li>${escapeHtml(mistake)}</li>`).join("");
  lessonDevelopmentCriteria.innerHTML = lesson.development.criteria.map((criterion) => `<li>${escapeHtml(criterion)}</li>`).join("");
  lessonPodcastSummary.textContent = `Audio-guia de 5 minutos para preparar ${lesson.title.toLowerCase()}.`;
  lessonPodcastScript.textContent = podcastScript;
  if (lessonPodcastAudio) {
    const audioFile = getPodcastAudioFileName(state.currentLesson);
    lessonPodcastAudio.src = `/api/podcast-audio?file=${encodeURIComponent(audioFile)}`;
    lessonPodcastAudio.hidden = false;
    lessonPodcastAudio.onerror = () => {
      lessonPodcastAudio.hidden = true;
      lessonPodcastAudio.removeAttribute("src");
    };
  }
  lessonRhythm.textContent = lesson.rhythmGuide;
  lessonFingering.textContent = lesson.fingering;
  if (metronomeButton) metronomeButton.textContent = `Metronomo ${lesson.tempo} BPM`;
  copyTabButton.textContent = "Copiar tab";
  lessonStatus.textContent = state.activeUser?.role === "student" && state.approved.includes(state.currentLesson) ? "Aprobada" : "En practica";
  lessonContent.innerHTML = lesson.content.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  renderLessonButtons();
  renderProgress();
}

function severityClassForPair(pair) {
  if (!pair) return "";
  if (pair.expectedNote && !pair.detectedNote) return "is-critical";
  if (pair.expectedNote && pair.detectedNote && pair.noteCorrect === false) return "is-critical";
  const cents = Math.abs(pair.centsError ?? 0);
  const onset = Math.abs(pair.onsetErrorMs ?? 0);
  const duration = Math.abs(pair.durationErrorMs ?? 0);
  const stability = Math.abs(pair.pitchStabilityCents ?? 0);
  if (cents > 50 || onset > 130 || duration > 220 || stability > 75) return "is-critical";
  if (cents > 25 || onset > 70 || duration > 120 || stability > 45) return "is-warning";
  return "is-good";
}

function pairStatusLabel(pair) {
  const severity = severityClassForPair(pair);
  if (severity === "is-critical") return "Corregir";
  if (severity === "is-warning") return "Ajustar";
  return "OK";
}

function clearAudioMarkers() {
  audioMarkers.hidden = true;
  audioMarkerRail.innerHTML = "";
  audioMarkerList.innerHTML = "";
}

function buildMarkerEvents(analysis) {
  if (!analysis?.notes?.length) return [];
  const pairs = analysis.comparison?.pairs || [];
  return analysis.notes.map((note, index) => {
    const pair = pairs[index] || null;
    return {
      index,
      time: Number(note.start || 0),
      note: note.note || pair?.detectedNote || "-",
      expected: pair?.expectedNote || null,
      status: pairStatusLabel(pair),
      severity: severityClassForPair(pair)
    };
  });
}

function syncActiveAudioMarker() {
  const time = audioPlayback.currentTime || 0;
  const buttons = audioMarkerList.querySelectorAll("[data-marker-index]");
  if (!buttons.length) return;
  let activeIndex = 0;
  buttons.forEach((button, index) => {
    const markerTime = Number(button.dataset.time || 0);
    if (time >= markerTime - 0.02) activeIndex = index;
  });
  buttons.forEach((button, index) => {
    button.classList.toggle("is-active", index === activeIndex);
  });
  audioMarkerRail.querySelectorAll(".audio-marker-pin").forEach((pin, index) => {
    pin.classList.toggle("is-active", index === activeIndex);
  });
}

function renderAudioMarkers(analysis) {
  const events = buildMarkerEvents(analysis);
  if (!events.length) {
    clearAudioMarkers();
    return;
  }
  const duration = audioPlayback.duration || events.at(-1)?.time || 1;
  audioMarkers.hidden = false;
  audioMarkerRail.innerHTML = events.map((event) => `
    <button
      class="audio-marker-pin ${escapeHtml(event.severity)}"
      type="button"
      title="${escapeHtml(event.note)} · ${escapeHtml(event.status)}"
      data-marker-index="${event.index}"
      data-time="${event.time}"
      style="left:${Math.max(0, Math.min(100, (event.time / Math.max(duration, 0.1)) * 100)).toFixed(2)}%"
    ></button>
  `).join("");
  audioMarkerList.innerHTML = events.map((event) => `
    <button class="audio-marker-chip ${escapeHtml(event.severity)}" type="button" data-marker-index="${event.index}" data-time="${event.time}">
      <strong>${event.index + 1}. ${escapeHtml(event.note)}</strong>
      <span>${event.expected ? `esp. ${escapeHtml(event.expected)}` : "evento detectado"} · ${escapeHtml(event.status)}</span>
    </button>
  `).join("");
  syncActiveAudioMarker();
}

function renderAnalysisDetail(analysis) {
  if (!analysis || (!analysis.metrics && !analysis.comparison)) {
    analysisDetail.textContent = "No hay detalle tecnico disponible para esta entrega.";
    return;
  }
  const metrics = analysis.metrics || {};
  const issues = analysis.issues?.length
    ? `<ul>${analysis.issues.slice(0, 4).map((issue) => `<li>${escapeHtml(issue)}</li>`).join("")}</ul>`
    : "<p>Sin alertas destacadas.</p>";
  const comparisons = analysis.comparison?.pairs?.length
    ? `
      <div class="analysis-table-wrap">
        <table class="analysis-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Esperada</th>
              <th>Detectada</th>
              <th>Afinacion</th>
              <th>Entrada</th>
              <th>Duracion</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            ${analysis.comparison.pairs.slice(0, 12).map((pair) => `
              <tr class="${escapeHtml(severityClassForPair(pair))}">
                <td>${pair.index + 1}</td>
                <td>${escapeHtml(pair.expectedNote || "-")}</td>
                <td>${escapeHtml(pair.detectedNote || "-")}</td>
                <td>${Number.isFinite(pair.centsError) ? `${pair.centsError > 0 ? "+" : ""}${escapeHtml(pair.centsError)} cents` : "-"}</td>
                <td>${Number.isFinite(pair.onsetErrorMs) ? `${pair.onsetErrorMs > 0 ? "+" : ""}${pair.onsetErrorMs} ms` : "-"}</td>
                <td>${Number.isFinite(pair.durationErrorMs) ? `${pair.durationErrorMs > 0 ? "+" : ""}${pair.durationErrorMs} ms` : "-"}</td>
                <td><span class="analysis-status ${escapeHtml(severityClassForPair(pair))}">${escapeHtml(pairStatusLabel(pair))}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `
    : "";
  analysisDetail.innerHTML = `
    <div class="analysis-metrics">
      <span>Tempo detectado: <strong>${escapeHtml(analysis.tempoDetected ?? "-")}</strong></span>
      <span>Afinacion media: <strong>${Number.isFinite(metrics.meanPitchErrorCents) ? `${metrics.meanPitchErrorCents} cents` : "-"}</strong></span>
      <span>Error medio de entrada: <strong>${Number.isFinite(metrics.meanOnsetErrorMs) ? `${metrics.meanOnsetErrorMs} ms` : "-"}</strong></span>
      <span>Error medio de duracion: <strong>${Number.isFinite(metrics.meanDurationErrorMs) ? `${metrics.meanDurationErrorMs} ms` : "-"}</strong></span>
      <span>Volumen medio: <strong>${Number.isFinite(metrics.audio?.meanVolumeDb) ? `${metrics.audio.meanVolumeDb} dB` : "-"}</strong></span>
      <span>Acierto de notas: <strong>${Number.isFinite(metrics.noteAccuracy) ? `${metrics.noteAccuracy}%` : "-"}</strong></span>
      <span>Completitud: <strong>${Number.isFinite(metrics.completion) ? `${metrics.completion}%` : "-"}</strong></span>
      <span>ID navegador: <strong>${escapeHtml(metrics.clientTakeId || state.audioTakeId || "-")}</strong></span>
      <span>Huella toma: <strong>${escapeHtml(metrics.takeFingerprint || "-")}</strong></span>
    </div>
    <div class="analysis-issues">
      <strong>Lectura tecnica</strong>
      ${issues}
    </div>
    ${comparisons}
  `;
}

function renderFeedback(scores, feedback, analysis) {
  scoreGrid.innerHTML = Object.entries(scores).map(([name, value]) => `
    <div class="score-card">
      <strong>${escapeHtml(value)}</strong>
      <span>${escapeHtml(name)}</span>
    </div>
  `).join("");
  feedbackBox.innerHTML = sanitizeFeedbackHtml(feedback.text);
  aiReadiness.textContent = feedback.teacherEscalation
    ? `Promedio ${feedback.average}/100 · revisar con profesor`
    : `Promedio ${feedback.average}/100`;
  renderAnalysisDetail(analysis);
  renderAudioMarkers(analysis);
  sendTeacher.disabled = state.activeUser?.role !== "student";
}

async function persistProgress() {
  if (state.activeUser?.role !== "student") return;
  await fetchJson("/api/progress", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ approved: state.approved, currentLesson: state.currentLesson })
  });
}

async function loadBootstrap() {
  try {
    const demoUserId = state.config?.demoMode ? getStoredDemoUserId() : "";
    const query = demoUserId ? `?userId=${encodeURIComponent(demoUserId)}` : "";
    const data = await fetchJson(`/api/bootstrap${query}`, {
      headers: authHeaders()
    });
    state.users = data.users || [];
    state.activeUser = data.activeUser;
    state.studentCount = data.studentCount;
    if (state.activeUser?.role === "student" && data.studentState) {
      state.approved = data.studentState.progress.approved || [];
      state.currentLesson = data.studentState.progress.currentLesson || 0;
      state.submissions = data.studentState.submissions || [];
    } else {
      state.approved = [];
      state.currentLesson = 0;
      state.submissions = [];
    }
    state.teacherSubmissions = data.teacherState?.submissions || [];
    state.assignedStudents = data.teacherState?.assignedStudents || [];
    state.availableStudents = data.teacherState?.availableStudents || [];
    authMessage.textContent = state.activeUser
      ? `Sesion iniciada como ${state.activeUser.role === "teacher" ? "profesor" : "alumno"}.`
      : state.config?.demoMode
        ? "Selecciona un usuario demo para probar la app."
        : "Inicia sesion o crea una cuenta de alumno.";
  } catch (error) {
    state.activeUser = null;
    state.approved = [];
    state.submissions = [];
    state.teacherSubmissions = [];
    state.assignedStudents = [];
    state.availableStudents = [];
    if (state.session?.access_token) saveStoredSession(null);
    authMessage.textContent = error.message;
  }
  renderAuthUi();
  renderDemoUsers();
  renderSessionMeta();
  renderLesson();
  renderAssignments();
  renderSubmissions();
}

async function analyzeWithBackend() {
  if (!state.audioBlob || state.activeUser?.role !== "student") return;
  aiReadiness.textContent = "Analizando";
  analyzeButton.disabled = true;
  feedbackBox.textContent = `Procesando ${state.audioTakeId || "toma actual"} con ffmpeg, aubio y feedback pedagogico...`;
  try {
    const query = new URLSearchParams({
      lesson: String(state.currentLesson),
      takeId: state.audioTakeId || newTakeId(),
      cacheBust: String(Date.now())
    });
    const response = await fetch(`/api/analyze?${query.toString()}`, {
      method: "POST",
      headers: {
        ...authHeaders({
          "content-type": state.audioBlob.type || "audio/webm",
          "x-take-id": state.audioTakeId || ""
        })
      },
      body: state.audioBlob
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudo analizar el audio");
    state.lastFeedback = {
      lessonIndex: state.currentLesson,
      lessonTitle: lessons[state.currentLesson].title,
      scores: result.scores,
      feedback: result.feedback,
      analysis: result.analysis,
      audioPath: result.audioPath || null,
      createdAt: new Date().toLocaleString("es-AR")
    };
    renderFeedback(result.scores, result.feedback, result.analysis);
  } catch (error) {
    feedbackBox.textContent = `No se pudo analizar con backend: ${error.message}.`;
    aiReadiness.textContent = "Error";
  } finally {
    analyzeButton.disabled = false;
  }
}

function generateScores(hasAudio) {
  const base = hasAudio ? 68 : 58;
  const lessonBoost = Math.min(state.currentLesson * 2, 14);
  const jitter = () => Math.floor(Math.random() * 24);
  return {
    Tiempo: Math.min(98, base + lessonBoost + jitter()),
    Notas: Math.min(98, base + 6 + jitter()),
    Limpieza: Math.min(96, base - 5 + jitter()),
    Consistencia: Math.min(97, base + jitter()),
    Groove: Math.min(95, base - 2 + lessonBoost + jitter())
  };
}

function buildFeedback(scores) {
  const lesson = lessons[state.currentLesson];
  const entries = Object.entries(scores).sort((a, b) => a[1] - b[1]);
  const weakest = entries[0][0].toLowerCase();
  const strongest = [...entries].sort((a, b) => b[1] - a[1])[0][0].toLowerCase();
  const average = Math.round(entries.reduce((sum, [, value]) => sum + value, 0) / entries.length);
  const stateLabel = average >= 85 ? "listo para avanzar" : average >= 72 ? "aprobable con refuerzo" : average >= 55 ? "repetir con foco" : "regrabar desde mas lento";
  const action = average >= 75 ? "Podes avanzar, pero deja una repeticion lenta como refuerzo antes de la proxima clase." : "Todavia conviene repetir esta entrega a menor velocidad antes de avanzar.";
  return {
    average,
    teacherEscalation: average < 55,
    text: `
      <strong>Estado:</strong> ${stateLabel}.<br>
      <strong>Lo mejor:</strong> ${strongest} fue lo mas solido de la toma demo.<br>
      <strong>Principal punto a corregir:</strong> ${weakest}.<br>
      <strong>Foco de esta clase:</strong> ${lesson.focus}.<br>
      <strong>Desarrollo:</strong> ${lesson.development.summary}.<br>
      <strong>Criterio de avance:</strong> ${lesson.development.criteria[0] || "Cumplir el ejercicio con estabilidad."}.<br>
      <strong>Correccion recomendada:</strong> practica el mismo ejercicio 10 BPM mas lento y graba otra toma sin detenerte.<br>
      <strong>Siguiente paso:</strong> ${action}
    `
  };
}

function analyzeDemo() {
  const scores = generateScores(false);
  const feedback = buildFeedback(scores);
  state.lastFeedback = {
    lessonIndex: state.currentLesson,
    lessonTitle: lessons[state.currentLesson].title,
    scores,
    feedback,
    analysis: {},
    createdAt: new Date().toLocaleString("es-AR")
  };
  renderFeedback(scores, feedback, state.lastFeedback.analysis);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function newTakeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function updateTakeMeta(extra = "") {
  const base = state.audioTakeLabel || "Toma: ninguna";
  takeMeta.textContent = extra ? `${base} · ${extra}` : base;
}

function loadAudioBlob(blob, label = "Audio listo") {
  if (!blob) return;
  if (audioPlayback.src?.startsWith("blob:")) URL.revokeObjectURL(audioPlayback.src);
  state.audioBlob = blob;
  state.audioTakeId = newTakeId();
  state.audioTakeLabel = `Toma ${state.audioTakeId} · ${formatBytes(blob.size)} · ${blob.type || "audio"}`;
  updateTakeMeta("duracion calculando...");
  state.lastFeedback = null;
  audioPlayback.src = URL.createObjectURL(blob);
  audioPlayback.classList.add("has-audio");
  analyzeButton.disabled = false;
  clearRecordingButton.disabled = false;
  recordingState.textContent = label;
  aiReadiness.textContent = "Lista para analizar";
  clearAudioMarkers();
}

function stopMicMeter() {
  if (state.micMeterFrame) cancelAnimationFrame(state.micMeterFrame);
  state.micMeterFrame = null;
  state.micSource?.disconnect();
  state.micSource = null;
  state.micAnalyser = null;
  state.micAudioContext?.close().catch(() => {});
  state.micAudioContext = null;
}

function resetMicMeter(label = "Nivel microfono: sin señal") {
  stopMicMeter();
  state.micPeakLevel = 0;
  micMeterFill.style.width = "0%";
  micMeterLabel.textContent = label;
}

function startMicMeter(stream) {
  stopMicMeter();
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    micMeterLabel.textContent = "Nivel microfono: medidor no soportado";
    return;
  }
  state.micAudioContext = new AudioContextClass();
  state.micAnalyser = state.micAudioContext.createAnalyser();
  state.micAnalyser.fftSize = 1024;
  state.micSource = state.micAudioContext.createMediaStreamSource(stream);
  state.micSource.connect(state.micAnalyser);
  const samples = new Uint8Array(state.micAnalyser.fftSize);
  const tick = () => {
    state.micAnalyser.getByteTimeDomainData(samples);
    let sum = 0;
    for (const sample of samples) {
      const centered = (sample - 128) / 128;
      sum += centered * centered;
    }
    const rms = Math.sqrt(sum / samples.length);
    const level = Math.min(100, Math.round(rms * 280));
    state.micPeakLevel = Math.max(state.micPeakLevel, level);
    micMeterFill.style.width = `${level}%`;
    micMeterLabel.textContent = level < 3
      ? `Nivel microfono: muy bajo · pico ${state.micPeakLevel}%`
      : `Nivel microfono: ${level}% · pico ${state.micPeakLevel}%`;
    state.micMeterFrame = requestAnimationFrame(tick);
  };
  tick();
}

function clearCurrentRecording() {
  if (state.mediaRecorder?.state === "recording") stopRecording();
  if (audioPlayback.src?.startsWith("blob:")) URL.revokeObjectURL(audioPlayback.src);
  state.audioBlob = null;
  state.audioTakeId = "";
  state.audioTakeLabel = "";
  state.lastFeedback = null;
  state.chunks = [];
  audioPlayback.removeAttribute("src");
  audioPlayback.load();
  audioPlayback.classList.remove("has-audio");
  audioFileInput.value = "";
  analyzeButton.disabled = true;
  clearRecordingButton.disabled = true;
  sendTeacher.disabled = true;
  recordingState.textContent = state.activeUser?.role === "student" ? "Listo" : recordingState.textContent;
  aiReadiness.textContent = "Sin entrega";
  scoreGrid.innerHTML = "";
  feedbackBox.textContent = "Graba una entrega para recibir una devolucion.";
  analysisDetail.textContent = "Aca vas a ver el detalle tecnico de la toma: tempo, errores de entrada y comparacion nota por nota.";
  clearAudioMarkers();
  resetMicMeter();
  updateTakeMeta();
}

async function startRecording() {
  if (!window.isSecureContext && location.hostname !== "127.0.0.1" && location.hostname !== "localhost") {
    throw new Error("El navegador solo permite grabar microfono en localhost o HTTPS.");
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Este navegador no soporta grabacion desde microfono.");
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  startMicMeter(stream);
  state.chunks = [];
  if (!window.MediaRecorder) {
    stopMicMeter();
    stream.getTracks().forEach((track) => track.stop());
    throw new Error("Este navegador no soporta MediaRecorder.");
  }
  const preferredTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  const mimeType = preferredTypes.find((type) => MediaRecorder.isTypeSupported?.(type));
  state.mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  state.mediaRecorder.ondataavailable = (event) => state.chunks.push(event.data);
  state.mediaRecorder.onstop = () => {
    const peak = state.micPeakLevel;
    stopMicMeter();
    stream.getTracks().forEach((track) => track.stop());
    const blobType = state.mediaRecorder?.mimeType || "audio/webm";
    const blob = new Blob(state.chunks, { type: blobType });
    if (!blob.size) {
      recordingState.textContent = "Grabacion vacia";
      feedbackBox.textContent = "No se capturo audio. Revisa el microfono o subi un archivo.";
      resetMicMeter("Nivel microfono: grabacion vacia");
      return;
    }
    micMeterFill.style.width = `${Math.min(100, peak)}%`;
    micMeterLabel.textContent = peak < 3
      ? `Nivel microfono: pico ${peak}% · señal muy baja`
      : `Nivel microfono: pico ${peak}%`;
    loadAudioBlob(blob, "Grabacion lista");
  };
  state.mediaRecorder.start();
  recordToggle.textContent = "Detener";
  recordToggle.classList.add("active");
  recordingState.textContent = "Grabando";
}

function stopRecording() {
  if (!state.mediaRecorder || state.mediaRecorder.state !== "recording") return;
  state.mediaRecorder.stop();
  recordToggle.textContent = "Grabar";
  recordToggle.classList.remove("active");
}

async function sendToTeacher() {
  if (!state.lastFeedback || state.activeUser?.role !== "student") return;
  const data = await fetchJson("/api/submissions", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({
      lessonIndex: state.lastFeedback.lessonIndex,
      lessonTitle: state.lastFeedback.lessonTitle,
      scores: state.lastFeedback.scores,
      feedback: state.lastFeedback.feedback,
      analysis: state.lastFeedback.analysis,
      audioPath: state.lastFeedback.audioPath
    })
  });
  state.submissions.unshift(data.submission);
  state.teacherSubmissions.unshift(data.submission);
  renderSubmissions();
  sendTeacher.textContent = "Enviado";
  setTimeout(() => {
    sendTeacher.textContent = "Enviar al profesor";
  }, 1200);
}

function renderSubmissions() {
  const visibleSubmissions = state.activeUser?.role === "teacher" ? state.teacherSubmissions : state.submissions;
  submissionCount.textContent = `${visibleSubmissions.length} entregas`;
  if (!visibleSubmissions.length) {
    submissionList.innerHTML = "";
    submissionTitle.textContent = "Sin entrega seleccionada";
    submissionDetail.className = "teacher-empty";
    submissionDetail.textContent = state.activeUser?.role === "teacher"
      ? "Las entregas de todos los alumnos apareceran aca."
      : "Todavia no enviaste ninguna entrega al profesor.";
    return;
  }
  state.currentSubmission = Math.min(state.currentSubmission, visibleSubmissions.length - 1);
  submissionList.innerHTML = visibleSubmissions.map((submission, index) => `
    <button class="submission-button${index === state.currentSubmission ? " is-active" : ""}" type="button" data-submission="${index}">
      <strong>${submission.studentName ? `${escapeHtml(submission.studentName)} · ` : ""}${escapeHtml(submission.lessonTitle)}</strong>
      <span>${escapeHtml(submission.createdAt)} · ${escapeHtml(submission.status)}</span>
    </button>
  `).join("");
  renderSubmissionDetail();
}

function renderAssignments() {
  const isTeacher = state.activeUser?.role === "teacher";
  assignedCount.textContent = `${state.assignedStudents.length} asignados`;
  createStudentButton.disabled = !isTeacher;
  createStudentName.disabled = !isTeacher;
  createStudentEmail.disabled = !isTeacher;
  createStudentPassword.disabled = !isTeacher;
  studentAssignSelect.disabled = !isTeacher;
  assignStudentButton.disabled = !isTeacher || !state.availableStudents.length;
  studentAssignSelect.innerHTML = `
    <option value="">Seleccionar alumno</option>
    ${state.availableStudents.map((student) => `<option value="${escapeHtml(student.id)}">${escapeHtml(student.name)}</option>`).join("")}
  `;
  assignedStudents.innerHTML = state.assignedStudents.length
    ? state.assignedStudents.map((student) => `<div class="assigned-student-chip">${escapeHtml(student.name)}</div>`).join("")
    : `<div class="assigned-student-chip">Todavia no tenes alumnos asignados.</div>`;
}

async function loadSubmissionAudio(submission) {
  const audioElement = $("#submission-audio-player");
  const audioStatus = $("#submission-audio-status");
  if (!audioElement || !audioStatus || !submission?.audioPath) return;
  const cachedUrl = state.submissionAudioUrls.get(submission.id);
  if (cachedUrl) {
    audioElement.src = cachedUrl;
    audioStatus.textContent = "Audio de la entrega listo.";
    return;
  }
  audioStatus.textContent = "Cargando audio de la entrega...";
  try {
    const response = await fetch(`/api/submissions/${encodeURIComponent(submission.id)}/audio`, {
      headers: authHeaders(),
      cache: "no-store"
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "No se pudo cargar el audio");
    }
    const blob = await response.blob();
    const audioUrl = URL.createObjectURL(blob);
    state.submissionAudioUrls.set(submission.id, audioUrl);
    audioElement.src = audioUrl;
    audioStatus.textContent = "Audio de la entrega listo.";
  } catch (error) {
    audioStatus.textContent = error.message;
  }
}

function renderSubmissionDetail() {
  const visibleSubmissions = state.activeUser?.role === "teacher" ? state.teacherSubmissions : state.submissions;
  const submission = visibleSubmissions[state.currentSubmission];
  if (!submission) return;
  submissionTitle.textContent = submission.studentName ? `${submission.studentName} · ${submission.lessonTitle}` : submission.lessonTitle;
  const scores = Object.entries(submission.scores || {}).map(([name, value]) => `<span>${escapeHtml(name)}: <strong>${escapeHtml(value)}</strong></span>`).join(" · ");
  const detectedNotes = submission.analysis?.uniqueDetected?.length ? `<p><strong>Notas detectadas:</strong> ${submission.analysis.uniqueDetected.map(escapeHtml).join(", ")}</p>` : "";
  const metrics = submission.analysis?.metrics ? `
    <div class="analysis-metrics">
      <span>Tempo: <strong>${submission.analysis.tempoDetected ?? "-"}</strong></span>
      <span>Entrada: <strong>${Number.isFinite(submission.analysis.metrics.meanOnsetErrorMs) ? `${submission.analysis.metrics.meanOnsetErrorMs} ms` : "-"}</strong></span>
      <span>Duracion: <strong>${Number.isFinite(submission.analysis.metrics.meanDurationErrorMs) ? `${submission.analysis.metrics.meanDurationErrorMs} ms` : "-"}</strong></span>
      <span>Afinacion: <strong>${Number.isFinite(submission.analysis.metrics.meanPitchErrorCents) ? `${submission.analysis.metrics.meanPitchErrorCents} cents` : "-"}</strong></span>
      <span>Volumen: <strong>${Number.isFinite(submission.analysis.metrics.audio?.meanVolumeDb) ? `${submission.analysis.metrics.audio.meanVolumeDb} dB` : "-"}</strong></span>
      <span>Notas: <strong>${Number.isFinite(submission.analysis.metrics.noteAccuracy) ? `${submission.analysis.metrics.noteAccuracy}%` : "-"}</strong></span>
      <span>Huella: <strong>${escapeHtml(submission.analysis.metrics.takeFingerprint || "-")}</strong></span>
    </div>
  ` : "";
  const issues = submission.analysis?.issues?.length ? `
    <div class="analysis-issues">
      <strong>Lectura tecnica</strong>
      <ul>${submission.analysis.issues.slice(0, 4).map((issue) => `<li>${escapeHtml(issue)}</li>`).join("")}</ul>
    </div>
  ` : "";
  const comparisonTable = submission.analysis?.comparison?.pairs?.length ? `
    <div class="analysis-table-wrap">
      <table class="analysis-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Esperada</th>
            <th>Detectada</th>
            <th>Afinacion</th>
            <th>Entrada</th>
            <th>Duracion</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${submission.analysis.comparison.pairs.slice(0, 12).map((pair) => `
            <tr class="${escapeHtml(severityClassForPair(pair))}">
              <td>${pair.index + 1}</td>
              <td>${escapeHtml(pair.expectedNote || "-")}</td>
              <td>${escapeHtml(pair.detectedNote || "-")}</td>
              <td>${Number.isFinite(pair.centsError) ? `${pair.centsError > 0 ? "+" : ""}${escapeHtml(pair.centsError)} cents` : "-"}</td>
              <td>${Number.isFinite(pair.onsetErrorMs) ? `${pair.onsetErrorMs > 0 ? "+" : ""}${pair.onsetErrorMs} ms` : "-"}</td>
              <td>${Number.isFinite(pair.durationErrorMs) ? `${pair.durationErrorMs > 0 ? "+" : ""}${pair.durationErrorMs} ms` : "-"}</td>
              <td><span class="analysis-status ${escapeHtml(severityClassForPair(pair))}">${escapeHtml(pairStatusLabel(pair))}</span></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  ` : "";
  const controls = state.activeUser?.role === "teacher" ? `
    <div class="teacher-reply">
      <textarea id="teacher-message" placeholder="Escribir correccion para el alumno...">${escapeHtml(submission.teacherReply || "")}</textarea>
      <div class="reply-actions">
        <button type="button" data-action="approve">Aprobar clase</button>
        <button type="button" data-action="repeat">Pedir repeticion</button>
      </div>
    </div>
  ` : "";
  const audioBlock = submission.audioPath ? `
    <div class="submission-audio">
      <strong>Audio de la entrega</strong>
      <audio id="submission-audio-player" controls preload="metadata"></audio>
      <span id="submission-audio-status">Preparando audio...</span>
    </div>
  ` : `
    <div class="submission-audio is-empty">
      <strong>Audio de la entrega</strong>
      <span>Esta entrega no tiene audio asociado.</span>
    </div>
  `;
  submissionDetail.className = "submission-detail-card";
  submissionDetail.innerHTML = `
    <h3>${escapeHtml(submission.status)}</h3>
    ${audioBlock}
    ${scores ? `<p>${scores}</p>` : ""}
    ${metrics}
    ${detectedNotes}
    ${issues}
    ${comparisonTable}
    <p>${sanitizeFeedbackHtml(submission.feedback?.text || "")}</p>
    ${submission.teacherReply ? `<p><strong>Respuesta enviada:</strong> ${escapeHtml(submission.teacherReply)}</p>` : ""}
    ${controls}
  `;
  loadSubmissionAudio(submission);
}

async function reviewSubmission(action) {
  const submission = state.teacherSubmissions[state.currentSubmission];
  if (!submission || state.activeUser?.role !== "teacher") return;
  const teacherReply = $("#teacher-message")?.value.trim() || "";
  const data = await fetchJson(`/api/submissions/${submission.id}/review`, {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ action, teacherReply })
  });
  state.teacherSubmissions = state.teacherSubmissions.map((item) => item.id === data.submission.id ? data.submission : item);
  renderSubmissions();
}

async function assignStudentToTeacher() {
  const studentId = studentAssignSelect.value;
  if (!studentId || state.activeUser?.role !== "teacher") return;
  const data = await fetchJson("/api/teacher/students", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ studentId, teacherId: state.activeUser.id })
  });
  state.teacherSubmissions = data.bootstrap.teacherState?.submissions || [];
  state.assignedStudents = data.bootstrap.teacherState?.assignedStudents || [];
  state.availableStudents = data.bootstrap.teacherState?.availableStudents || [];
  renderAssignments();
  renderSubmissions();
}

async function createStudentFromTeacher() {
  if (state.activeUser?.role !== "teacher") return;
  const name = createStudentName.value.trim();
  const email = createStudentEmail.value.trim();
  const password = createStudentPassword.value;
  const data = await fetchJson("/api/teacher/create-student", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ name, email, password, teacherId: state.activeUser.id })
  });
  createStudentName.value = "";
  createStudentEmail.value = "";
  createStudentPassword.value = "";
  state.teacherSubmissions = data.bootstrap.teacherState?.submissions || [];
  state.assignedStudents = data.bootstrap.teacherState?.assignedStudents || [];
  state.availableStudents = data.bootstrap.teacherState?.availableStudents || [];
  state.studentCount = data.bootstrap.studentCount || state.studentCount;
  renderSessionMeta();
  renderAssignments();
  renderSubmissions();
  authMessage.textContent = "Alumno creado y asignado correctamente.";
}

document.addEventListener("click", async (event) => {
  const lessonButton = event.target.closest("[data-lesson]");
  const viewTab = event.target.closest("[data-view]");
  const submissionButton = event.target.closest("[data-submission]");
  const teacherAction = event.target.closest("[data-action]");

  if (lessonButton) {
    state.currentLesson = Number(lessonButton.dataset.lesson);
    await persistProgress();
    resetFeedbackPanel();
    renderLesson();
  }

  if (viewTab) {
    document.querySelectorAll(".view-tab").forEach((button) => button.classList.remove("is-active"));
    viewTab.classList.add("is-active");
    document.querySelectorAll(".app-view").forEach((view) => view.classList.remove("is-active"));
    $(`#${viewTab.dataset.view}-view`).classList.add("is-active");
  }

  if (submissionButton) {
    state.currentSubmission = Number(submissionButton.dataset.submission);
    renderSubmissions();
  }

  if (teacherAction) {
    await reviewSubmission(teacherAction.dataset.action);
  }
});

signInButton.addEventListener("click", async () => {
  try {
    await signIn();
    await loadBootstrap();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

signUpButton.addEventListener("click", async () => {
  try {
    await signUp();
    await loadBootstrap();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

signOutButton.addEventListener("click", signOut);
demoEnterButton.addEventListener("click", async () => {
  const userId = demoUserSelect.value;
  if (!userId) {
    authMessage.textContent = "Selecciona un usuario demo.";
    return;
  }
  setStoredDemoUserId(userId);
  await loadBootstrap();
});
assignStudentButton.addEventListener("click", async () => {
  try {
    await assignStudentToTeacher();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});
createStudentButton.addEventListener("click", async () => {
  try {
    await createStudentFromTeacher();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

recordToggle.addEventListener("click", async () => {
  if (!state.activeUser) {
    recordingState.textContent = "Inicia sesion";
    feedbackBox.textContent = state.config?.demoMode
      ? "Elegí un alumno demo antes de grabar."
      : "Inicia sesion como alumno antes de grabar.";
    return;
  }
  if (state.activeUser.role !== "student") {
    recordingState.textContent = "Solo alumnos";
    feedbackBox.textContent = "La grabacion de ejercicios esta disponible solo para usuarios alumno.";
    return;
  }
  try {
    if (state.mediaRecorder && state.mediaRecorder.state === "recording") stopRecording();
    else await startRecording();
  } catch (error) {
    recordToggle.textContent = "Grabar";
    recordToggle.classList.remove("active");
    recordingState.textContent = "Microfono bloqueado";
    feedbackBox.textContent = `No se pudo acceder al microfono: ${error.message}. Revisa permisos del navegador o subi un audio.`;
  }
});

analyzeButton.addEventListener("click", analyzeWithBackend);
clearRecordingButton.addEventListener("click", clearCurrentRecording);
$("#demo-analysis").addEventListener("click", analyzeDemo);
sendTeacher.addEventListener("click", sendToTeacher);
audioFileInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  loadAudioBlob(file, `Archivo cargado: ${file.name}`);
});
audioPlayback.addEventListener("loadedmetadata", () => {
  if (state.audioBlob) {
    const duration = Number.isFinite(audioPlayback.duration) ? `${audioPlayback.duration.toFixed(2)} s` : "duracion desconocida";
    updateTakeMeta(duration);
  }
  if (state.lastFeedback?.analysis) renderAudioMarkers(state.lastFeedback.analysis);
});
audioPlayback.addEventListener("timeupdate", syncActiveAudioMarker);
audioMarkerRail.addEventListener("click", (event) => {
  const target = event.target.closest("[data-time]");
  if (!target) return;
  audioPlayback.currentTime = Number(target.dataset.time || 0);
  audioPlayback.play().catch(() => {});
  syncActiveAudioMarker();
});
audioMarkerList.addEventListener("click", (event) => {
  const target = event.target.closest("[data-time]");
  if (!target) return;
  audioPlayback.currentTime = Number(target.dataset.time || 0);
  audioPlayback.play().catch(() => {});
  syncActiveAudioMarker();
});
copyTabButton.addEventListener("click", async () => {
  const lesson = lessons[state.currentLesson];
  const practiceSongs = lesson.song?.songs?.length
    ? lesson.song.songs.map((song, index) => `${index + 1}. ${song}`).join("\n")
    : lesson.song.tab;
  const text = `${lesson.title}\n\nEjercicio\n${lesson.tab}\n\nCanciones de practica\n${lesson.song.style}\n${practiceSongs}\n\nRitmo: ${lesson.rhythmGuide}\nDigitacion: ${lesson.fingering}`;
  try {
    await navigator.clipboard.writeText(text);
    copyTabButton.textContent = "Copiada";
    setTimeout(() => {
      copyTabButton.textContent = "Copiar tab";
    }, 1200);
  } catch {
    copyTabButton.textContent = "No se pudo copiar";
    setTimeout(() => {
      copyTabButton.textContent = "Copiar tab";
    }, 1400);
  }
});
playBassMidiButton.addEventListener("click", () => {
  playSongMidi("bass").catch((error) => {
    authMessage.textContent = error.message;
    stopSongMidi();
  });
});
playSongMidiButton.addEventListener("click", () => {
  playSongMidi("full").catch((error) => {
    authMessage.textContent = error.message;
    stopSongMidi();
  });
});
metronomeButton.addEventListener("click", () => {
  playMetronome().catch((error) => {
    authMessage.textContent = error.message;
    stopMetronome();
  });
});
downloadSongMidiButton.addEventListener("click", downloadSongMidi);
if (playPodcastButton) {
  playPodcastButton.addEventListener("click", playLessonPodcast);
}
if (downloadPodcastScriptButton) {
  downloadPodcastScriptButton.addEventListener("click", downloadPodcastScript);
}
if (podcastVoiceSelect) {
  podcastVoiceSelect.addEventListener("change", () => {
    if (podcastVoiceSelect.value) window.localStorage.setItem(PODCAST_VOICE_KEY, podcastVoiceSelect.value);
    else window.localStorage.removeItem(PODCAST_VOICE_KEY);
    stopLessonPodcast();
  });
}
if (alphaTabFileInput) {
  alphaTabFileInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    loadAlphaTabFile(file).catch((error) => {
      alphaTabStatus.textContent = error.message || "No se pudo cargar el archivo";
    });
  });
}
if (alphaTabPlayButton) {
  alphaTabPlayButton.addEventListener("click", () => {
    if (!state.alphaTabApi) return;
    try {
      state.alphaTabApi.playPause();
    } catch (error) {
      alphaTabStatus.textContent = error.message || "No se pudo reproducir";
    }
  });
}
if (alphaTabStopButton) {
  alphaTabStopButton.addEventListener("click", () => {
    if (!state.alphaTabApi) return;
    try {
      state.alphaTabApi.stop();
    } catch (error) {
      alphaTabStatus.textContent = error.message || "No se pudo detener";
    }
  });
}

$("#mark-approved").addEventListener("click", async () => {
  if (state.activeUser?.role !== "student") return;
  if (!state.approved.includes(state.currentLesson)) {
    state.approved.push(state.currentLesson);
    state.approved.sort((a, b) => a - b);
  }
  await persistProgress();
  renderLesson();
});

window.addEventListener("resize", drawBassCanvas);

async function init() {
  drawBassCanvas();
  loadStoredSession();
  await fetchConfig();
  renderAuthUi();
  renderSessionMeta();
  renderLesson();
  renderAlphaTabRepertoire();
  renderAlphaTabTracks();
  await renderPodcastVoiceOptions();
  await fetchGpLibrary();
  updateAlphaTabButtons();
  renderAssignments();
  renderSubmissions();
  resetFeedbackPanel();
  if (state.config?.demoMode) {
    authMessage.textContent = "Modo demo activo. Selecciona un alumno o profesor para probar la app.";
    await loadBootstrap();
  } else if (state.session?.access_token) {
    await loadBootstrap();
  } else {
    authMessage.textContent = state.config.authEnabled
      ? "Inicia sesion o crea una cuenta de alumno."
      : "Configura SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY para habilitar autenticacion.";
  }
}

init().catch((error) => {
  authMessage.textContent = error.message;
});
