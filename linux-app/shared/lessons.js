export const LESSONS_VERSION = "2026-04-29";

const DEFAULT_SONG_TIMING = {
  beatsPerBar: 4,
  subdivisionsPerBeat: 4
};
const COUNT_IN_BEATS = 4;

function createSongTiming(overrides = {}) {
  return {
    beatsPerBar: DEFAULT_SONG_TIMING.beatsPerBar,
    subdivisionsPerBeat: DEFAULT_SONG_TIMING.subdivisionsPerBeat,
    countInBeats: COUNT_IN_BEATS,
    ...overrides
  };
}

const openStringMidi = { E: 40, A: 45, D: 50, G: 55 };

function noteNameForMidi(midi) {
  if (!Number.isFinite(midi)) return null;
  const rounded = Math.round(midi);
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return `${names[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
}

function expectedPatternFromTab(tab, tempo = 80) {
  const lines = String(tab || "")
    .split(/\r?\n/)
    .map((line) => {
      const match = line.match(/^\s*([EADG])\|(.+?)\|?\s*$/i);
      return match ? { stringName: match[1].toUpperCase(), body: match[2] } : null;
    })
    .filter(Boolean);
  if (!lines.length) return [];

  const rawEvents = [];
  for (const line of lines) {
    for (let column = 0; column < line.body.length; column += 1) {
      const char = line.body[column];
      if (/\d/.test(char)) {
        let fretText = char;
        let cursor = column + 1;
        while (/\d/.test(line.body[cursor] || "")) {
          fretText += line.body[cursor];
          cursor += 1;
        }
        const fret = Number(fretText);
        const midi = openStringMidi[line.stringName] + fret;
        if (Number.isFinite(midi)) rawEvents.push({ column, midi, note: noteNameForMidi(midi) });
        column = cursor - 1;
      }
    }
  }
  if (!rawEvents.length) return [];

  const firstColumn = Math.min(...rawEvents.map((event) => event.column));
  const columnBeat = 0.25;
  const monophonicEvents = [...rawEvents.reduce((byColumn, event) => {
    const current = byColumn.get(event.column);
    if (!current || event.midi < current.midi) byColumn.set(event.column, event);
    return byColumn;
  }, new Map()).values()];
  const sorted = monophonicEvents.sort((a, b) => a.column - b.column || a.midi - b.midi);
  return sorted.map((event, index) => {
    const next = sorted[index + 1];
    const startBeat = Number(((event.column - firstColumn) * columnBeat).toFixed(3));
    const nextBeat = next ? Number(((next.column - firstColumn) * columnBeat).toFixed(3)) : startBeat + 1;
    const durationBeats = Number(Math.max(0.18, Math.min(0.95, (nextBeat - startBeat) * 0.82)).toFixed(3));
    return { note: event.note, startBeat, durationBeats };
  });
}

const lessonTabs = [
  `G|------------0---|0---------------|------------0---|0---------------|
D|--------0-------|----0-----------|--------0-------|----0-----------|
A|----0-----------|--------0-------|----0-----------|--------0-------|
E|0---------------|------------0---|0---------------|------------0---|`,
  `G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|0---0---0---0---|0---0---0-------|0---0---0---0---|0-------0-------|`,
  `G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|-----2-3-4------|4-3-2-----------|-----2-3-4------|4-3-2-----------|
E|-1-2-3-4--------|------4-3-2-1---|-1-2-3-4--------|------4-3-2-1---|`,
  `G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|0-0-0-0-0-0-0-0-|0-0-0-0--------|0-0-0-0-0-0-0-0-|0---0---0-------|`,
  `G|----------------2-4-|4-2----------------|----------------2-4-|4-2----------------|
D|------------2-4-----|----4-2------------|------------2-4-----|----4-2------------|
A|----2-3-5-----------|--------5-3-2------|----2-3-5-----------|--------5-3-2------|
E|-3------------------|--------------3----|-3------------------|--------------3----|`,
  `G|----------------|----------------|----------------|----------------|
D|----0-------0---|----2-------2---|----0-------0---|----2---0-------|
A|--------2-------|--------2-------|--------2-------|----------2-----|
E|-3------0-------|-0------3-------|-3------0-------|-0----------3---|`,
  `G|----------------|----------------|----------------|----------------|
D|----------2-2---|----------4-4---|----------2-2---|----2-4-2-------|
A|--2-2-2-2-------|--3-3-3-3-------|--2-2-2-2-------|--2-------4-2---|
E|----------------|----------------|----------------|0---------------|`,
  `G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|------0---------|------2---------|------0---------|----0-----------|
E|0---x---0---x---|0---x---0---x---|0---x---0---x---|0-----x-0-------|`,
  `G|----------------|----------------|----------------|----------------|
D|--------5-7-----|7-5-------------|--------5-7-----|5---------------|
A|----5-7---------|----7-5---------|----5-7---------|--7-5-----------|
E|-5-8------------|--------8-5-----|-5-8------------|------8-5-------|`,
  `G|----------------|----------------|----------------|----------------|
D|------2-----2---|------4-----4---|------2-----2---|----2-----------|
A|--2-------2-----|--4-------4-----|--2-------2-----|--2---2---------|
E|0-----0---------|2-----2---------|0-----0---------|0-------3-2-----|`,
  `G|----------------|----------------|----------------|----------------|
D|----2-4---------|4-2-------------|----2-4---------|2---------------|
A|2-4-------------|----4-2---------|2-4-------------|--4-2-----------|
E|----------------|--------4-2-----|----------------|------4-2-------|`,
  `G|----------------|----------------|----------------|----------------|
D|------2-4-2-----|------4-2-------|------2-4-2-----|----2-----------|
A|--2-4-------4-2-|--2-4-----4-2---|--2-4-------4-2-|--4---4-2-------|
E|0---------------|0-------------0-|0---------------|0---------0-----|`,
  `G|----------------|----------------|----------------|----------------|
D|--------7-------|--------9-------|--------7-------|----7-----------|
A|----7-----------|----9-----------|----7-----------|--7---7---------|
E|0-------0-------|2-------2-------|0-------0-------|0-------0-------|`,
  `G|----------------|----------------|----------------|----------------|
D|------x-----x---|------x-----x---|------x-----x---|----x-----------|
A|--5-------5-----|--7-------7-----|--5-------5-----|--5---x-5-------|
E|----x-----x-----|----x-----x-----|----x-----x-----|0---------------|`,
  `G|----------------|----------------|----------------|----------------|
D|--------2-3-5---|5-3-2-----------|--------2-3-5---|3-2-------------|
A|----3-5---------|------5-3-------|----3-5---------|----5-3---------|
E|-5--------------|----------5-----|-5--------------|--------5-------|`,
  `G|----------------|----------------|----------------|----------------|
D|----5-------4---|----7-------5---|----5-------4---|----5-4---------|
A|--------3-------|--------5-------|--------3-------|--------5-3-----|
E|-3------3-------|-5------5-------|-3------3-------|-3----------3---|`,
  `G|----------------|----------------|----------------|----------------|
D|----------------|----------------|----------------|----------------|
A|----------------|----------------|----------------|----------------|
E|0-0-0-0-0-0-0-0-|0-0-0-0-0-0-0-0-|0---0-0---0-0---|0-0-0---0-------|`,
  `G|----------------|----------------|----------------|----------------|
D|--------7-------|--------9-------|--------7-------|----7-----------|
A|----7-----------|----9-----------|----7-----------|--7---7---------|
E|0-------0-------|2-------2-------|0-------0-------|0-------0-------|`,
  `G|----------------|----------------|----------------|----------------|
D|----------2-3-5-|5-3-2-----------|----------2-3-5-|3-2-------------|
A|------2-3-------|------3-2-------|------2-3-------|----3-2---------|
E|-3-5------------|----------5-3---|-3-5------------|--------5-3-----|`,
  `G|----------------|----------------|----------------|----------------|
D|------2---2-----|------4---4-----|------2---2-----|----2-----------|
A|--0-0---0---0---|--2-2---2---2---|--0-0---0---0---|--0---0---------|
E|----------------|----------------|----------------|--------3-0-----|`,
  `G|----------------|----------------|----------------|----------------|
D|------2-----4---|------5-----4---|------2-----4---|----4-2---------|
A|--2-2---2-2-----|--3-3---3-3-----|--2-2---2-2-----|--2-----4-2-----|
E|----------------|----------------|----------------|0-----------0---|`,
  `G|----------------|----------------|----------------|----------------|
D|------2-4-2-----|------4-2-------|------2-4-2-----|----2-----------|
A|--2-4-------4-2-|--2-4-----4-2---|--2-4-------4-2-|--4---4-2-------|
E|0---------------|0-------------0-|0---------------|0---------0-----|`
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

const baseLessons = [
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

export const alphaTabRepertoireData = [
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


export const lessons = baseLessons.map((lesson) => ({
  ...lesson,
  id: lesson.id ?? Number((lesson.title || "").match(/^Clase\s+(\d+)/)?.[1] || 0),
  expectedPattern: Array.isArray(lesson.expectedPattern) && lesson.expectedPattern.length
    ? lesson.expectedPattern.filter((event) => event?.note && event.note !== "X")
    : expectedPatternFromTab(lesson.tab, lesson.tempo)
}));
