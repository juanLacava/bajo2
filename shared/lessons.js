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

// Cifrado armónico sugerido por compás para cada lección (4 acordes = 4 compases).
// Inferido del contenido y de la nota raíz que toca el ejercicio. Sirve para que
// el alumno vea qué función armónica está acompañando (raíz, quinta, etc.).
const lessonChords = [
  ["E", "E", "E", "E"],                  // 1: cuerdas al aire en E
  ["E", "E", "E", "E"],                  // 2: pulso en E
  ["Em", "Em", "Em", "Em"],              // 3: cromático en posición baja
  ["E", "E", "E", "E"],                  // 4: ostinato en E
  ["G", "G", "G", "G"],                  // 5: escala G mayor
  ["G", "Em", "G", "Em"],                // 6: arpegios mayores y menores
  ["G", "C", "D", "G"],                  // 7: forma I-IV-V-I en G
  ["Em", "F#m", "Em", "Em"],             // 8: muting en posiciones bajas
  ["Am", "Am", "Am", "Am"],              // 9: pentatónica A menor
  ["E", "F#m", "E", "E"],                // 10: groove con cambio sutil
  ["G", "D", "G", "D"],                  // 11: línea de oído sobre G/D
  ["E", "E", "E", "E"],                  // 12: proyecto final inicial
  ["E", "F#", "E", "E"],                 // 13: octavas con desplazamiento
  ["D", "E", "D", "D"],                  // 14: ghost notes
  ["Am", "Am", "Am", "Am"],              // 15: escala menor natural
  ["G", "C", "D", "G"],                  // 16: triadas I-IV-V-I
  ["E", "E", "E", "E"],                  // 17: semicorcheas
  ["E", "F#", "E", "E"],                 // 18: slap inicial
  ["G7", "C7", "G7", "D7"],              // 19: walking bass blues 12c (recorte)
  ["E", "E", "E", "E"],                  // 20: lectura rítmica
  ["A", "Bm", "A", "A"],                 // 21: construcción de líneas
  ["E", "A", "B", "E"]                   // 22: performance final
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
  { title: "Clase 1", style: "Fundamentos: notas largas, cuerdas al aire", songs: ["Seven Nation Army – The White Stripes", "Come as You Are – Nirvana", "El baile de los que sobran – Los Prisioneros"], tab: "" },
  { title: "Clase 2", style: "Pulso y negras (estabilidad con metrónomo)", songs: ["Another One Bites the Dust – Queen", "Billie Jean – Michael Jackson", "Lamento boliviano – Los Enanitos Verdes"], tab: "" },
  { title: "Clase 3", style: "Primeras notas en el mástil (notas en E y A, digitación)", songs: ["Sunshine of Your Love – Cream", "La Bamba – Ritchie Valens", "De música ligera – Soda Stereo"], tab: "" },
  { title: "Clase 4", style: "Corcheas y groove básico", songs: ["Smells Like Teen Spirit – Nirvana", "Should I Stay or Should I Go – The Clash", "Matador – Los Fabulosos Cadillacs"], tab: "" },
  { title: "Clase 5", style: "Escala mayor (G mayor, línea de 2 compases)", songs: ["Sweet Child O' Mine – Guns N' Roses (intro simple)", "With or Without You – U2", "Rayando el sol – Maná"], tab: "" },
  { title: "Clase 6", style: "Arpegios mayores y menores", songs: ["Every Breath You Take – The Police", "Creep – Radiohead", "El amor después del amor – Fito Páez"], tab: "" },
  { title: "Clase 7", style: "Primera canción completa (estructura verso/estribillo)", songs: ["Yellow – Coldplay", "Zombie – The Cranberries", "Flaca – Andrés Calamaro"], tab: "" },
  { title: "Clase 8", style: "Muting y limpieza (control del silencio)", songs: ["Walking on the Moon – The Police", "Money – Pink Floyd", "Eres – Café Tacvba"], tab: "" },
  { title: "Clase 9", style: "Pentatónica y blues (improvisación A menor)", songs: ["Roadhouse Blues – The Doors", "Before You Accuse Me – Eric Clapton", "No me toques las palmas que me conozco – Los Delinqüentes"], tab: "" },
  { title: "Clase 10", style: "Groove con batería (relación con bombo y caja)", songs: ["Come Together – The Beatles", "Killing in the Name – Rage Against the Machine", "Bolero falaz – Aterciopelados"], tab: "" },
  { title: "Clase 11", style: "Sacar líneas de oído", songs: ["Stand by Me – Ben E. King", "Californication – Red Hot Chili Peppers", "Vasos vacíos – Los Fabulosos Cadillacs (versión simple)"], tab: "" },
  { title: "Clase 12", style: "Proyecto final inicial (integración, elección libre del alumno)", songs: ["Chop Suey! – System of a Down (parte lenta)", "Boulevard of Broken Dreams – Green Day", "En el muelle de San Blas – Maná"], tab: "" },
  { title: "Clase 13", style: "Octavas y desplazamientos", songs: ["Feel Good Inc. – Gorillaz", "Are You Gonna Go My Way – Lenny Kravitz", "Frágil – Allison"], tab: "" },
  { title: "Clase 14", style: "Ghost notes y articulación", songs: ["Super Freak – Rick James", "Thank You (Falettinme Be Mice Elf Agin) – Sly & The Family Stone", "Mal bicho – Los Fabulosos Cadillacs"], tab: "" },
  { title: "Clase 15", style: "Escala menor natural", songs: ["Stairway to Heaven – Led Zeppelin (parte inicial en Am)", "Mad World – Tears for Fears (versión Gary Jules)", "Afuera – Caifanes"], tab: "" },
  { title: "Clase 16", style: "Triadas sobre progresiones (I-IV-V)", songs: ["Wild Thing – The Troggs", "All the Small Things – Blink-182", "La ingrata – Café Tacvba"], tab: "" },
  { title: "Clase 17", style: "Semicorcheas y subdivisiones", songs: ["Parallel Universe – Red Hot Chili Peppers (riff principal)", "Hysteria – Muse (simplificada)", "Baile de los pobres – Molotov (verso)"], tab: "" },
  { title: "Clase 18", style: "Slap inicial", songs: ["Higher Ground – Red Hot Chili Peppers (simplificado)", "Forget Me Nots – Patrice Rushen", "La parte de adelante – Los Fabulosos Cadillacs"], tab: "" },
  { title: "Clase 19", style: "Walking bass básico", songs: ["So What – Miles Davis", "All Blues – Miles Davis", "Cantaloupe Island – Herbie Hancock (versión simplificada en F)"], tab: "" },
  { title: "Clase 20", style: "Lectura rítmica y figuras mixtas", songs: ["Smooth Criminal – Michael Jackson", "Psycho Killer – Talking Heads", "Lobo-hombre en París – La Unión"], tab: "" },
  { title: "Clase 21", style: "Construcción de líneas propias", songs: ["Riders on the Storm – The Doors", "Eleanor Rigby – The Beatles (bajo simple)", "En la ciudad de la furia – Soda Stereo"], tab: "" },
  { title: "Clase 22", style: "Performance final avanzada (3-5 minutos, integración)", songs: ["Hotel California – Eagles", "Bohemian Rhapsody – Queen (sección de bajo simplificada)", "Persiana americana – Soda Stereo"], tab: "" }
];

const lessonSongs = lessonSongsBase.map((song) => ({
  ...song,
  timing: createSongTiming()
}));

const lessonTempos = [60, 65, 60, 70, 65, 65, 80, 60, 80, 80, 70, 80, 70, 75, 70, 72, 60, 70, 85, 65, 80, 85];

const lessonIntros = [
  "Bienvenida o bienvenido a tu primer encuentro con el bajo. Antes de pensar en patrones, escalas o canciones, vamos a buscar una sola cosa: una nota limpia, afinada y sin tension en las manos. Esta primera clase no se trata de cuanto tocas, sino de como suena lo poco que toques.",
  "Hola, bienvenida o bienvenido a la clase 2. Hoy el bajo se convierte en un metronomo con cuerpo: vas a tocar una sola nota durante varios compases y la clave no estara en que tocas, sino en si caes exactamente sobre el pulso. Esta es la primera vez que la regularidad importa mas que la variedad.",
  "Bienvenida o bienvenido. Hasta ahora todo sonaba al aire; en esta clase tu mano izquierda entra en escena. Vamos a recorrer los primeros trastes con digitacion 1-2-3-4 y descubrir que cada traste es un semitono. La meta es leer una tablatura simple sin que la mano se descontrole.",
  "Hola, bienvenida o bienvenido. En esta clase duplicamos la densidad: cada pulso ahora tiene dos notas. Las corcheas son el primer paso hacia un groove real, pero exigen alternancia limpia de dedos y un conteo 1 y 2 y 3 y 4 y muy preciso. Si las corcheas suenan parejas, el groove aparece solo.",
  "Bienvenida o bienvenido a la clase 5. Hoy aparece tu primer mapa melodico: la escala mayor. No la trates como un ejercicio de subir y bajar; pensala como un menu de notas con la tonica como casa. La idea es armar una linea de 2 compases que empiece o termine ahi.",
  "Hola, bienvenida o bienvenido. En esta clase descubris como el bajo define los acordes desde abajo. Con raiz y quinta sostenes cualquier armonia; agregando la tercera decidis si el acorde suena mayor o menor. Una sola nota distinta cambia todo el color.",
  "Bienvenida o bienvenido a la clase 7. Por primera vez vas a salir del compas aislado para tocar una cancion con principio, medio y final. La tecnica importa, pero hoy lo que se mide es algo distinto: entrar en cada seccion en el lugar correcto y sostener la forma sin perderte.",
  "Hola, bienvenida o bienvenido. Hasta ahora pensabas en cuando empezar una nota; en esta clase aprendes a decidir cuando termina. El silencio es informacion musical: cuerdas que zumban o notas que se alargan demasiado destruyen un groove que seria perfecto. Hoy el sonido se limpia.",
  "Bienvenida o bienvenido a la clase 9. Es la primera vez que vas a improvisar: cinco notas, dos compases, una pregunta y una respuesta. La pentatonica menor es la escala mas generosa del bajo y del blues. No tenes que tocar mucho — tenes que decir algo.",
  "Hola, bienvenida o bienvenido. Hoy el bajo deja de estar solo: aparece la bateria. Tu trabajo no es competir con ella sino encajar — sobre todo con el bombo. Un buen groove se reconoce porque suena igual en la vuelta 1 y en la vuelta 8, sin perder energia.",
  "Bienvenida o bienvenido a la clase 11. Es momento de soltar la tablatura: hoy aprendes a sacar una linea simple usando el oido. La regla es clara — primero cantala, despues tocala. Si no podes cantarla, todavia no la entendiste.",
  "Hola, bienvenida o bienvenido. Llegaste a la primera meta del curso. En esta clase no se introduce nada nuevo: se integra. Vas a tocar una cancion completa aplicando todo lo que ya aprendiste — sonido, pulso, limpieza y forma — en una sola toma.",
  "Bienvenida o bienvenido a la clase 13. El mastil se abre: hasta ahora vivias en las primeras posiciones, hoy vas a usar la misma nota en dos alturas distintas. Las octavas son el recurso mas simple para sumar energia sin cambiar la armonia. Salta limpio.",
  "Hola, bienvenida o bienvenido. En esta clase aparece una nota que casi no se oye: la ghost note. Es un ataque mudo que rellena el ritmo sin agregar armonia. Combinando notas reales, fantasmas y silencios, una sola raiz se vuelve un groove.",
  "Bienvenida o bienvenido a la clase 15. Ya conocias el sonido mayor; hoy conoces su pariente mas oscuro. La escala menor natural baja tres notas — tercera, sexta y septima — y eso cambia por completo el color de la linea. Tu trabajo es escucharlo, no solo tocarlo.",
  "Hola, bienvenida o bienvenido. Hoy el bajo deja de tocar 'sobre' una cancion y empieza a explicarla. Con raiz, tercera y quinta podes definir cada acorde de un I-IV-V; eligiendo notas objetivo a tiempo, haces que el cambio armonico se escuche aunque nadie mas toque.",
  "Bienvenida o bienvenido a la clase 17. Subimos otro nivel de densidad: cuatro notas por pulso. Las semicorcheas no son una carrera — son una cuestion de subdivision interna. Si acentuas solo donde corresponde y dejas respirar la mano derecha, aparece groove rapido sin tension.",
  "Hola, bienvenida o bienvenido. Hoy entra una tecnica nueva que cambia el sonido del bajo por completo: el slap. El pulgar percute la cuerda, el indice tira para arriba, y el resto es control del ruido. No vas a tocar muchas notas — vas a aprender a apagarlas.",
  "Bienvenida o bienvenido a la clase 19. El bajo se vuelve melodico. En vez de marcar la raiz, vas a caminar entre acordes con cuatro negras por compas, usando notas del acorde, notas de paso y aproximaciones cromaticas. La forma blues de 12 compases es el mapa.",
  "Hola, bienvenida o bienvenido. Hoy la atencion se va a la lectura. Vas a ejecutar combinaciones de negras, corcheas, silencios y ligaduras leidas en tiempo real. No se trata de memorizar — se trata de subdividir antes de tocar.",
  "Bienvenida o bienvenido a la clase 21. Por primera vez nadie te dice que tocar: tenes que inventarlo. Un motivo corto, una repeticion clara y una variacion controlada son suficientes para que una linea suene tuya. Lo dificil es saber cuando parar.",
  "Hola, bienvenida o bienvenido a la clase final. Hoy no se aprende nada nuevo; se demuestra todo. Vas a elegir una cancion o estudio y tocarla completa, de principio a fin, con sonido estable, forma reconocible y groove sostenido. Es el cierre."
];

const baseLessons = [
  { title: "Clase 1: Primer contacto", goal: "Entender la funcion del bajo, afinar y producir una nota clara sin tension.", content: ["Rol ritmo-melodia del bajo", "Partes del instrumento", "Afinacion E, A, D y G", "Postura y correa", "Pulsacion alternada indice-medio"], exercise: "Afinar, nombrar cada cuerda y tocarla al aire durante 4 tiempos con metronomo a 60 BPM.", delivery: "Grabar 30 segundos de cuerdas al aire en negras con volumen parejo.", focus: "volumen parejo, afinacion y ruidos entre cuerdas" },
  { title: "Clase 2: Pulso y negras", goal: "Sostener el pulso y cortar el sonido de forma intencional.", content: ["Pulso interno", "Negras y silencios de negra", "Entrada en el 1", "Cierre de frase", "Primer muting basico"], exercise: "Tocar la cuerda E en negras durante 8 compases, alternando compases con sonido y silencio.", delivery: "Grabar 8 compases a 65 BPM contando antes de entrar.", focus: "estabilidad con el click, silencios y cortes limpios" },
  { title: "Clase 3: Primeras notas en el mástil", goal: "Ubicar notas basicas, leer tablatura simple y usar digitacion 1-2-3-4.", content: ["Semitonos y trastes", "Notas en cuerdas E y A", "Lectura de tab", "Digitacion 1 a 4", "Ejercicio cromatico"], exercise: "Tocar trastes 1, 2, 3 y 4 en cuerdas E y A leyendo la tab.", delivery: "Grabar el ejercicio cromatico a 60 BPM con una nota por pulso.", focus: "notas correctas, lectura de tab and separacion entre notas" },
  { title: "Clase 4: Corcheas y groove básico", goal: "Tocar dos notas por pulso sin perder estabilidad ni alternancia.", content: ["Corcheas", "Conteo 1 y 2 y 3 y 4 y", "Ostinato", "Alternancia de dedos", "Acentos suaves"], exercise: "Tocar E en corcheas durante 4 compases alternando indice y medio.", delivery: "Grabar 30 segundos de corcheas a 70 BPM sin acelerar.", focus: "regularidad entre notas y subdivision interna" },
  { title: "Clase 5: Escala mayor", goal: "Usar la escala mayor para crear una linea simple con raiz clara.", content: ["Escala mayor", "Tonos y semitonos", "G mayor", "Raiz y grados", "Linea de 2 compases"], exercise: "Tocar G mayor ascendente y descendente, luego crear una linea con raiz al inicio.", delivery: "Grabar escala y linea propia a 65 BPM.", focus: "fluidez, raiz reconocible y notas de la escala" },
  { title: "Clase 6: Arpegios mayores y menores", goal: "Construir lineas que definan acordes mayores y menores.", content: ["Raiz y quinta", "Triada mayor", "Triada menor", "Diferencia sonora", "Aplicacion sobre dos acordes"], exercise: "Tocar G mayor y E menor en negras, alternando raiz-quinta y arpegio completo.", delivery: "Grabar los dos arpegios y dos lineas breves sobre G y Em.", focus: "claridad armonica entre mayor y menor" },
  { title: "Clase 7: Primera canción completa", goal: "Aplicar tecnica y ritmo en una cancion o seccion real.", content: ["Intro", "Verso", "Estribillo", "Forma", "Practica con backing track"], exercise: "Aprender una cancion completa simple o una seccion larga y marcar cada cambio de seccion.", delivery: "Grabar 60 segundos tocando con cancion original o backing track.", focus: "continuidad, forma y entrada correcta" },
  { title: "Clase 8: Muting y limpieza", goal: "Controlar cuanto dura cada nota y evitar cuerdas abiertas no deseadas.", content: ["Muting con mano izquierda", "Muting con mano derecha", "Notas cortas", "Control del silencio", "Ruido de cuerdas vecinas"], exercise: "Tocar una nota y apagarla exactamente en el tiempo 2 en distintas cuerdas.", delivery: "Grabar 8 compases con notas y silencios controlados.", focus: "ruidos entre notas, duracion y apagado" },
  { title: "Clase 9: Pentatónica y blues", goal: "Crear frases simples con vocabulario de blues y rock.", content: ["Pentatonica menor", "Pentatonica mayor", "Escala blues", "A menor", "Pregunta y respuesta"], exercise: "Tocar pentatonica menor en A e improvisar frases de 2 compases con una respuesta.", delivery: "Grabar 2 minutos sobre backing track en A menor o blues lento.", focus: "fraseo, escala y resolucion de frases" },
  { title: "Clase 10: Groove con batería", goal: "Encajar el bajo con bombo, caja y repeticion estable.", content: ["Funcion del bajo en la banda", "Relacion con el bombo", "Caja y espacio", "Ostinato de 2 compases", "Variaciones pequenas"], exercise: "Crear un groove de 2 compases y tocarlo con drum loop sin cambiarlo cada vuelta.", delivery: "Grabar 60 segundos con bateria manteniendo el mismo patron.", focus: "estabilidad, patron y relacion con bateria" },
  { title: "Clase 11: Sacar líneas de oído", goal: "Depender menos de tablaturas y reconocer frases simples.", content: ["Escuchar", "Cantar", "Buscar primera nota", "Sacar frase por frase", "Comparar con la referencia"], exercise: "Sacar 4 compases de una linea simple cantando antes de tocar.", delivery: "Grabar la referencia cantada y la version tocada por el alumno.", focus: "comparacion de notas, ritmo y memoria auditiva" },
  { title: "Clase 12: Proyecto final inicial", goal: "Integrar sonido, tiempo, limpieza y forma en una interpretacion completa.", content: ["Eleccion de cancion", "Practica por secciones", "Mapa de forma", "Grabacion final", "Revision general"], exercise: "Tocar una cancion completa simple o una version reducida de 2 a 3 minutos.", delivery: "Grabar video o audio completo con backing track o referencia.", focus: "sonido, tiempo, limpieza, forma y groove" },
  { title: "Clase 13: Octavas y desplazamientos", goal: "Moverte por el mastil usando la misma nota en distintas posiciones.", content: ["Octavas", "Raiz en E y A", "Registro grave y agudo", "Saltos limpios", "Cambio de posicion"], exercise: "Tocar raices y octavas en negras y corcheas sin ruidos.", delivery: "Grabar 45 segundos con un patron de octavas a 70 BPM.", focus: "saltos limpios, registro y ubicacion en el mastil" },
  { title: "Clase 14: Ghost notes y articulación", goal: "Dar mas groove usando ataques mudos y acentos.", content: ["Ghost notes", "Acentos", "Dinamica", "Notas cortas"], exercise: "Alternar raiz con ghost notes en un patron de 2 compases.", delivery: "Grabar 45 segundos con articulacion controlada a 75 BPM.", focus: "dinamica y control del ataque" },
  { title: "Clase 15: Escala menor natural", goal: "Aplicar la sonoridad menor en lineas funcionales.", content: ["Escala menor natural", "Formula", "A menor", "Aplicacion armonica"], exercise: "Tocar la escala de A menor y crear una linea de 4 compases.", delivery: "Grabar escala y linea propia a 70 BPM.", focus: "color menor and fluidez" },
  { title: "Clase 16: Triadas sobre progresiones", goal: "Seguir cambios armonicos con claridad y elegir notas con intencion.", content: ["Triadas diatonicas", "I-IV-V", "Raiz-tercera-quinta", "Cambios de acorde", "Notas objetivo"], exercise: "Construir una linea sobre una progresion simple usando triadas y una nota de paso.", delivery: "Grabar 8 compases sobre una progresion I-IV-V.", focus: "claridad armonica, notas objetivo and cambios de acorde" },
  { title: "Clase 17: Semicorcheas y subdivisiones", goal: "Mejorar precision ritmica en subdivisiones mas densas.", content: ["Semicorcheas", "Conteo", "Acentos internos", "Control del tempo"], exercise: "Tocar una nota en semicorcheas con acento en distintos pulsos.", delivery: "Grabar 30 segundos de semicorcheas a 60 BPM.", focus: "precision and subdivision interna" },
  { title: "Clase 18: Slap inicial", goal: "Introducir slap y pop con control basico.", content: ["Thumb slap", "Pop", "Muting", "Patron simple"], exercise: "Alternar slap en raiz y pop en octava con metronomo.", delivery: "Grabar 30 segundos de patron simple de slap a 70 BPM.", focus: "control de ruido and consistencia" },
  { title: "Clase 19: Walking bass básico", goal: "Construir lineas que conecten acordes paso a paso.", content: ["Forma blues de 12 compases", "Walking bass", "Notas de paso", "Arpegios", "Direccion melodica"], exercise: "Armar una linea caminante sobre blues simple usando raiz, tercera, quinta y notas de paso.", delivery: "Grabar 12 compases de walking bass lento.", focus: "conexion entre acordes, forma blues and continuidad" },
  { title: "Clase 20: Lectura rítmica y figuras mixtas", goal: "Leer y ejecutar combinaciones de figuras con seguridad.", content: ["Negras", "Corcheas", "Silencios", "Ligaduras", "Lectura en tab y grilla ritmica"], exercise: "Ejecutar un patron ritmico mixto leido desde una grilla y cantarlo antes de tocar.", delivery: "Grabar 8 compases de lectura ritmica a 65 BPM.", focus: "lectura precisa, subdivisiones and silencios" },
  { title: "Clase 21: Construcción de líneas propias", goal: "Diseñar lineas de bajo que acompañen una cancion completa con buen gusto.", content: ["Motivos", "Repeticion y variacion", "Espacio", "Relacion con bateria", "Tension y resolucion"], exercise: "Crear una linea original para verso y estribillo con motivo repetible y una variacion.", delivery: "Grabar una estructura de 16 compases con dos secciones.", focus: "criterio musical, forma, espacio and soporte a la cancion" },
  { title: "Clase 22: Performance final avanzada", goal: "Cerrar el curso con una interpretacion completa, musical y grabable.", content: ["Preparacion final", "Sonido y timbre", "Expresion", "Estabilidad", "Revision integral"], exercise: "Elegir una cancion o estudio completo y tocarlo de principio a fin con mapa de forma.", delivery: "Grabar video o audio final de 3 a 5 minutos.", focus: "interpretacion completa, groove, sonido and forma" }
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
  chords: lessonChords[index] || [],
  song: lessonSongs[index] || { title: "Canciones de practica", style: "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: [], tab: "" },
  fingering: lessonFingerings[index] || "Usa la digitacion mas economica y limpia para esta leccion.",
  rhythmGuide: lessonRhythms[index] || "Sostene el pulso estable con el metronomo.",
  intro: lessonIntros[index] || ""
}));

const alphaTabRepertoireBlocks = [
  {
    title: "Bloque 1: Fundamentos",
    items: [
      "Clase 1 – Primer contacto (notas largas, cuerdas al aire)",
      "Clase 2 – Pulso y negras (estabilidad con metrónomo)",
      "Clase 3 – Primeras notas en el mástil (notas en E y A, digitación)",
      "Clase 4 – Corcheas y groove básico",
      "Clase 5 – Escala mayor (G mayor, línea de 2 compases)",
      "Clase 6 – Arpegios mayores y menores"
    ]
  },
  {
    title: "Bloque 2: Aplicación musical",
    items: [
      "Clase 7 – Primera canción completa (estructura verso/estribillo)",
      "Clase 8 – Muting y limpieza (control del silencio)",
      "Clase 9 – Pentatónica y blues (improvisación A menor)",
      "Clase 10 – Groove con batería (relación con bombo y caja)",
      "Clase 11 – Sacar líneas de oído",
      "Clase 12 – Proyecto final inicial (integración, elección libre del alumno)"
    ]
  },
  {
    title: "Bloque 3: Expansión técnica",
    items: [
      "Clase 13 – Octavas y desplazamientos",
      "Clase 14 – Ghost notes y articulación",
      "Clase 15 – Escala menor natural",
      "Clase 16 – Triadas sobre progresiones (I-IV-V)",
      "Clase 17 – Semicorcheas y subdivisiones",
      "Clase 18 – Slap inicial"
    ]
  },
  {
    title: "Bloque 4: Desarrollo musical",
    items: [
      "Clase 19 – Walking bass básico",
      "Clase 20 – Lectura rítmica y figuras mixtas",
      "Clase 21 – Construcción de líneas propias",
      "Clase 22 – Performance final avanzada (3-5 minutos, integración)"
    ]
  }
];

export const alphaTabRepertoireData = alphaTabRepertoireBlocks.map((block) => ({
  ...block,
  items: block.items.map((className) => {
    const lessonIndex = Number(className.match(/^Clase\s+(\d+)/)?.[1] || 0) - 1;
    return {
      className,
      songs: lessonSongsBase[lessonIndex]?.songs || []
    };
  })
}));


export const lessons = baseLessons.map((lesson) => ({
  ...lesson,
  id: lesson.id ?? Number((lesson.title || "").match(/^Clase\s+(\d+)/)?.[1] || 0),
  expectedPattern: Array.isArray(lesson.expectedPattern) && lesson.expectedPattern.length
    ? lesson.expectedPattern.filter((event) => event?.note && event.note !== "X")
    : expectedPatternFromTab(lesson.tab, lesson.tempo)
}));
