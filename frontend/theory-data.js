const esLessons = [
  {
    title: "1. Pulso, altura y rol del bajo",
    goal: "Separar tres ideas basicas: el pulso que sostiene la musica, la altura de las notas y la funcion del bajo dentro de la banda.",
    concepts: ["Pulso constante", "Altura grave/aguda", "Clave de Fa", "Raiz del acorde"],
    apply: "Antes de pensar en muchas notas, el bajista debe sonar estable. Marca negras en una sola nota y escucha si cada ataque cae con el clic. Despues cambia entre MI y LA al aire sin perder el pulso: estas entrenando tiempo y registro a la vez.",
    earTraining: "Escucha una cancion y marca el pulso con el pie. Luego intenta cantar solo la nota grave que parece sostener cada parte. Si el pie se desordena, todavia estas siguiendo la letra o la bateria, no el pulso.",
    assignment: "Elige 3 canciones. Anota el tempo aproximado, si el bajo toca notas largas o cortas, y cual parece ser la nota de descanso de la primera seccion."
  },
  {
    title: "2. Compas de 4/4, figuras y silencios",
    goal: "Entender como se mide el tiempo en compases y por que los silencios tienen la misma importancia que las notas.",
    concepts: ["Compas de 4/4", "Redonda, blanca y negra", "Silencios", "Conteo interno"],
    apply: "Cuenta 1-2-3-4 en voz alta y toca una sola nota con tres duraciones: redonda de 4 tiempos, blancas de 2 tiempos y negras de 1 tiempo. Apaga la cuerda exactamente cuando termina el valor escrito; esa precision es parte del groove.",
    earTraining: "Identifica si una linea respira. Una linea con silencios claros suele dejar espacio a la voz y a la caja; una linea sin silencios empuja mas la energia.",
    assignment: "Escribe y toca un compas de 4/4 con una blanca, dos negras y un silencio de negra. Graba una toma contando en voz baja."
  },
  {
    title: "3. Semitonos, tonos y nombres de notas",
    goal: "Ubicar la distancia minima del mastil y nombrar notas con sostenidos, bemoles y equivalencias enarmonicas.",
    concepts: ["Semitono = un traste", "Tono = dos trastes", "Sostenido y bemol", "Enarmonia"],
    apply: "Recorre la cuerda MI desde el traste 0 al 5 diciendo los nombres: MI, FA, FA#/SOLb, SOL, SOL#/LAb, LA. El bajo te muestra la teoria de forma fisica: cada traste es un semitono.",
    earTraining: "Toca dos notas vecinas y canta si la segunda sube o baja. No intentes adivinar el nombre al principio; primero entrena la direccion.",
    assignment: "Escribe las notas naturales y alteradas entre MI y LA en la cuarta cuerda. Luego toca la misma secuencia sin mirar el papel."
  },
  {
    title: "4. Corcheas y subdivisión binaria",
    goal: "Dividir cada pulso en dos partes iguales y mantener el mismo peso entre el numero y el 'y'.",
    concepts: ["Corcheas", "1 y 2 y 3 y 4 y", "Subdivisión", "Alternancia de dedos"],
    apply: "Pon el metronomo a 70 BPM. Toca corcheas en LA al aire contando '1 y 2 y 3 y 4 y'. Si el 'y' se adelanta, la linea corre; si se atrasa, la linea pesa. Busca que ambas mitades respiren igual.",
    earTraining: "Escucha un rock simple y detecta si el bajo toca negras o corcheas. Las corcheas suelen generar sensacion de motor constante.",
    assignment: "Graba 8 compases de corcheas constantes y marca en una hoja donde sentiste que te apuraste o te quedaste."
  },
  {
    title: "5. Escala mayor y grados",
    goal: "Comprender la estructura T-T-S-T-T-T-S y usar los grados para transportar ideas a cualquier tonalidad.",
    concepts: ["Escala mayor", "Tonos y semitonos", "Grados 1 al 7", "Tonica"],
    apply: "Toca DO mayor desde el traste 3 de la cuerda LA y nombra grados, no solo notas: 1, 2, 3, 4, 5, 6, 7, 8. Para un bajista, pensar en grados permite tocar la misma idea en SOL, RE o LA sin memorizar todo de nuevo.",
    earTraining: "Canta la escala antes de tocarla. La tonica debe sentirse como casa; la septima debe sentirse como una nota que quiere resolver hacia arriba.",
    assignment: "Construye SOL mayor aplicando T-T-S-T-T-T-S. Escribe sus notas y toca los grados 1, 3, 5 y 8."
  },
  {
    title: "6. Intervalos utiles: tercera y quinta",
    goal: "Reconocer las distancias que definen la fuerza y el color de los acordes mas usados.",
    concepts: ["Intervalo", "Tercera mayor", "Tercera menor", "Quinta justa"],
    apply: "Desde una raiz, toca su quinta para afirmar el acorde. Luego compara tercera mayor y tercera menor: la tercera decide si el acorde suena mayor o menor. En lineas simples, raiz-quinta da estabilidad; raiz-tercera da informacion armonica.",
    earTraining: "Toca DO-MI y DO-MIb. Canta la diferencia emocional sin caer en 'feliz/triste' como regla fija: escucha apertura, oscuridad, tension y reposo.",
    assignment: "Encuentra la tercera mayor, tercera menor y quinta de DO, SOL, RE y LA en dos posiciones distintas del mastil."
  },
  {
    title: "7. Forma: secciones y mapa de canción",
    goal: "Aprender a escuchar una cancion como una estructura y no como una sucesion infinita de compases.",
    concepts: ["Intro", "Verso", "Estribillo", "Puente", "Repeticion y contraste"],
    apply: "El bajo suele cambiar registro, densidad o ritmo cuando cambia la seccion. En un verso puede dejar espacio; en un estribillo puede tocar mas abierto o mas constante. Mapear la forma evita perderse y mejora las entradas.",
    earTraining: "Escucha una cancion sin tocar. Levanta la mano cada vez que creas que cambio de seccion. Luego confirma si cambio la letra, la bateria, la armonia o el patron del bajo.",
    assignment: "Dibuja el mapa formal de una cancion: Intro - Verso - Estribillo, etc. Agrega cuantos compases dura cada seccion si puedes contarlos."
  },
  {
    title: "8. Duración, ligaduras y articulación",
    goal: "Controlar no solo cuando empieza una nota, sino cuando termina y con que caracter suena.",
    concepts: ["Duracion real", "Ligadura", "Staccato", "Legato", "Muting"],
    apply: "Toca cuatro negras en una nota. Primero dejalas sonar completas hasta el siguiente clic; despues tocalas staccato, apagando rapido. La misma nota y el mismo ritmo pueden sonar relajados o tensos segun la duracion.",
    earTraining: "Escucha si el bajo se pega al bombo o si lo deja respirar. La duracion de la nota muchas veces define mas el estilo que la nota elegida.",
    assignment: "Graba dos versiones del mismo compas: una legato y otra staccato. Escribe cual se siente mas funk, rock, pop o reggae."
  },
  {
    title: "9. Pentatónica menor y fraseo",
    goal: "Usar una escala de cinco notas para crear riffs claros, memorables y faciles de cantar.",
    concepts: ["Pentatonica menor", "1-b3-4-5-b7", "Riff", "Pregunta y respuesta"],
    apply: "En LA menor, limita tus notas a LA, DO, RE, MI y SOL. Crea una frase de dos compases: el primero pregunta y el segundo responde. Dejar espacio entre frases es parte de la composicion.",
    earTraining: "Canta una frase corta y buscala en la pentatonica. Si no puedes cantarla, probablemente estas moviendo dedos sin una idea musical clara.",
    assignment: "Escribe un riff de 2 compases usando solo tres notas de la pentatonica de LA menor y un silencio intencional."
  },
  {
    title: "10. Bajo y bateria: bombo, caja y groove",
    goal: "Entender como el bajo conversa con la bateria para construir una base solida.",
    concepts: ["Bombo", "Caja", "Backbeat", "Acento", "Groove"],
    apply: "Haz coincidir tus notas principales con el bombo y decide que ocurre en los tiempos 2 y 4, donde suele estar la caja. No es obligatorio tocar siempre con el bombo, pero toda separacion debe sentirse intencional.",
    earTraining: "Escucha una base y marca tres capas: pie con el pulso, palmas en 2 y 4, voz cantando el bajo. Si una capa derrumba a las otras, baja la velocidad.",
    assignment: "Crea un patron de 4 compases donde al menos dos notas coincidan con el bombo y una nota responda despues de la caja."
  },
  {
    title: "11. Transcripción: del oído al instrumento",
    goal: "Aprender un metodo ordenado para sacar lineas simples sin depender de tablaturas.",
    concepts: ["Contorno melodico", "Raiz probable", "Fragmentos cortos", "Prueba y correccion"],
    apply: "Primero canta la linea. Despues encuentra la primera nota estable. Trabaja de a 2 o 3 notas y confirma el ritmo antes de buscar mas altura. Transcribir no es adivinar: es comparar, corregir y repetir.",
    earTraining: "Escucha una frase y decide solo tres cosas: empieza arriba o abajo, se mueve por pasos o por saltos, y donde descansa.",
    assignment: "Saca de oido las primeras 4 notas de una melodia conocida. Escribe si cada salto fue ascendente, descendente o repetido."
  },
  {
    title: "12. Triadas y arpegios",
    goal: "Construir acordes desde la mirada del bajo y convertirlos en lineas tocables.",
    concepts: ["Acorde", "Triada", "Arpegio", "1-3-5", "Mayor y menor"],
    apply: "Toca triadas como arpegios: DO-MI-SOL para DO mayor y DO-MIb-SOL para DO menor. En una banda, tocar 1 y 5 sostiene; agregar 3 revela el color del acorde.",
    earTraining: "Compara una triada mayor y una menor con la misma raiz. Escucha que solo cambia la tercera, pero cambia todo el color.",
    assignment: "Escribe y toca las triadas de DO mayor, DO menor, SOL mayor y LA menor. Marca cual nota es la tercera en cada una."
  },
  {
    title: "13. Octavas y registro",
    goal: "Usar la misma nota en registros distintos para generar energia sin cambiar la armonia.",
    concepts: ["Octava", "Registro grave/agudo", "Patron raiz-octava", "Consistencia ritmica"],
    apply: "Alterna raiz y octava en corcheas. La nota grave debe sostener el peso; la octava agrega brillo y movimiento. En estilos bailables, este recurso puede llenar mucho sin complicar la armonia.",
    earTraining: "Escucha lineas disco, pop o funk y detecta cuando la nota aguda no cambia de funcion: es la misma raiz en octava.",
    assignment: "Crea una linea de 8 compases usando raiz-octava sobre MI. Luego transportala a LA manteniendo el mismo ritmo."
  },
  {
    title: "14. Ghost notes, dinámica y percusión",
    goal: "Incorporar notas sin altura definida para mejorar el impulso ritmico y la textura.",
    concepts: ["Ghost note", "Muting", "Dinamica", "Ataque", "Textura percusiva"],
    apply: "Apoya la mano izquierda sin presionar el traste y ataca la cuerda para lograr un sonido seco. Combina nota real, ghost note y silencio: esas tres opciones te dan vocabulario ritmico sin agregar armonia.",
    earTraining: "Busca lineas funk y escucha golpes apagados entre notas reales. No intentes nombrarlos como notas; escuchalos como parte de la bateria.",
    assignment: "Escribe un compas con dos notas reales y dos ghost notes. Graba una version suave y otra con acentos marcados."
  },
  {
    title: "15. Escala menor natural y color menor",
    goal: "Entender la estructura T-S-T-T-S-T-T y su relacion con acordes menores.",
    concepts: ["Escala menor natural", "b3, b6 y b7", "Relativo mayor", "Tonalidad menor"],
    apply: "Toca LA menor y compara sus grados con LA mayor. Las notas 3, 6 y 7 bajan medio tono. En el bajo, la b3 es la pista mas rapida para comunicar color menor.",
    earTraining: "Canta 1-b3-5 sobre una raiz. Ese arpegio resume gran parte del sonido menor incluso antes de tocar toda la escala.",
    assignment: "Construye MI menor natural. Escribe sus notas, toca 1-b3-5-b7 y crea un patron de 2 compases."
  },
  {
    title: "16. Funciones armónicas y progresiones",
    goal: "Comprender por que algunos acordes descansan, otros preparan y otros piden resolver.",
    concepts: ["I tonica", "IV subdominante", "V dominante", "VI menor", "Progresion"],
    apply: "En DO mayor, toca raices de I-IV-V-I: DO-FA-SOL-DO. Siente como DO descansa, FA abre camino y SOL pide volver. Esta lectura funcional te ayuda a tocar canciones en cualquier tonalidad.",
    earTraining: "Escucha una progresion simple y trata de detectar cuando vuelve a casa. No necesitas saber aun todos los acordes; reconocer el regreso al I ya es una habilidad fuerte.",
    assignment: "Escribe I, IV, V y VI en SOL mayor, RE mayor y LA mayor. Luego toca solo las raices en negras."
  },
  {
    title: "17. Semicorcheas y control de subdivisión",
    goal: "Dividir el pulso en cuatro partes iguales sin tension fisica ni desorden ritmico.",
    concepts: ["Semicorcheas", "1 e y a", "Subdivision interna", "Relajacion", "Acentos"],
    apply: "A 50 BPM, toca semicorcheas en una sola nota. Acentua solo el numero de cada pulso: 1 e y a, 2 e y a. Si todos los ataques suenan duros, no hay control; si el acento respira, aparece el groove.",
    earTraining: "Escucha funk lento y detecta que muchas semicorcheas no son rapidas por velocidad, sino por colocacion precisa dentro del pulso.",
    assignment: "Graba 4 compases de semicorcheas con acento en cada numero. Luego graba otros 4 acentuando solo el 'y'."
  },
  {
    title: "18. Síncopa y desplazamiento de acentos",
    goal: "Tocar fuera de los tiempos fuertes sin perder la referencia interna del pulso.",
    concepts: ["Sincopa", "Contratiempo", "Acento desplazado", "Anticipacion", "Resolucion"],
    apply: "Cuenta corcheas y toca solo en los 'y'. Mantén el pie en los numeros. La sincopa funciona cuando el cuerpo conserva el pulso aunque la mano lo contradiga.",
    earTraining: "Escucha reggae, funk o pop latino y detecta notas que entran antes del tiempo fuerte. Muchas veces el bajo anticipa el cambio de acorde.",
    assignment: "Crea un compas donde una nota anticipe el tiempo 1 entrando en el 'y' del 4. Toca el compas en loop hasta que deje de sentirse raro."
  },
  {
    title: "19. Blues de 12 compases",
    goal: "Memorizar una forma esencial y entender como se mueve entre I, IV y V.",
    concepts: ["Blues de 12 compases", "I-IV-V", "Turnaround", "Shuffle", "Escala blues"],
    apply: "Toca solo raices siguiendo el mapa: I I I I, IV IV I I, V IV I V. Cuando el mapa este firme, agrega quinta, b7 o aproximaciones cromaticas para caminar entre acordes.",
    earTraining: "Escucha blues y cuenta compases. El cambio al IV en el compas 5 y el V en el 9 son puntos de referencia para no perderte.",
    assignment: "Escribe el blues de 12 compases en DO, SOL y LA. Toca una vuelta completa usando solo raices y otra agregando quintas."
  },
  {
    title: "20. Walking bass y notas de paso",
    goal: "Crear lineas de negras que conectan acordes con direccion melodica.",
    concepts: ["Walking bass", "Notas del acorde", "Notas de paso", "Cromatismo", "Conduccion de voces"],
    apply: "En el tiempo 1 toca una nota fuerte del acorde. En los tiempos 2 y 3 puedes usar acorde o escala. En el 4 prepara el siguiente acorde desde un semitono arriba o abajo. El objetivo es llegar con claridad, no llenar por llenar.",
    earTraining: "Escucha si la linea camina hacia un destino. Un buen walking no suena como notas sueltas: cada compas apunta al siguiente.",
    assignment: "Crea dos compases de walking de DO7 a FA7. Usa negras constantes y una nota cromatica de aproximacion antes de FA."
  },
  {
    title: "21. Motivos, variación y desarrollo",
    goal: "Construir lineas memorables a partir de ideas pequeñas que se repiten con cambios controlados.",
    concepts: ["Motivo", "Repeticion", "Variacion ritmica", "Variacion melodica", "Registro"],
    apply: "Crea una celula de tres notas. Repite el ritmo pero cambia la ultima nota; luego conserva las notas y cambia el ritmo. Asi nace una linea con identidad, no una coleccion de recursos aislados.",
    earTraining: "Escucha una linea conocida y busca la idea que se repite. Muchas partes memorables no son largas: son claras y vuelven en el momento justo.",
    assignment: "Escribe un motivo de un compas y tres variaciones: una ritmica, una melodica y una cambiando de registro."
  },
  {
    title: "22. Análisis integral de una canción",
    goal: "Unir ritmo, armonia, forma, articulacion y oido para explicar que hace el bajo y por que funciona.",
    concepts: ["Analisis de forma", "Centro tonal", "Groove principal", "Funcion armonica", "Criterio musical"],
    apply: "Analiza una cancion por capas: primero forma, luego groove, despues acordes y finalmente detalles como fills, octavas, silencios y articulacion. Esta mirada convierte la teoria en decisiones reales de interpretacion.",
    earTraining: "Escucha la cancion sin bajo en mano y describe verbalmente la funcion de la linea: sostiene, empuja, responde, anticipa, rellena o contrasta.",
    assignment: "Entrega un analisis de una cancion: mapa de secciones, tonalidad probable, progresion principal, patron de bajo, recursos usados y una conclusion sobre el rol del bajista."
  }
];

const enLessons = [
  {
    title: "1. Pulse, pitch, and the role of the bass",
    goal: "Separate three basic ideas: the pulse that holds the music together, the pitch of the notes, and the bass function in the band.",
    concepts: ["Steady pulse", "Low/high pitch", "Bass clef", "Chord root"],
    apply: "Before adding many notes, the bassist has to sound stable. Play quarter notes on one pitch and listen for every attack lining up with the click. Then switch between open E and open A without losing the pulse.",
    earTraining: "Listen to a song and tap the pulse with your foot. Then try to sing only the low note that seems to support each section.",
    assignment: "Choose 3 songs. Write the approximate tempo, whether the bass plays long or short notes, and which note feels like home in the first section."
  },
  {
    title: "2. 4/4 meter, note values, and rests",
    goal: "Understand how time is measured in bars and why rests are as important as notes.",
    concepts: ["4/4 meter", "Whole, half, and quarter notes", "Rests", "Internal counting"],
    apply: "Count 1-2-3-4 out loud and play one note with three durations: a whole note, half notes, and quarter notes. Mute the string exactly when the written value ends.",
    earTraining: "Listen for whether a bass line breathes. Clear rests often leave room for the vocal and snare; no rests usually push the energy forward.",
    assignment: "Write and play one 4/4 bar using one half note, two quarter notes, and one quarter rest."
  },
  {
    title: "3. Semitones, whole tones, and note names",
    goal: "Locate the smallest distance on the fretboard and name notes with sharps, flats, and enharmonic equivalents.",
    concepts: ["Semitone = one fret", "Whole tone = two frets", "Sharp and flat", "Enharmonic spelling"],
    apply: "Move along the E string from fret 0 to 5 and say the names: E, F, F#/Gb, G, G#/Ab, A. The bass makes theory physical: every fret is a semitone.",
    earTraining: "Play two neighboring notes and sing whether the second one moves up or down. Train direction before trying to guess names.",
    assignment: "Write every natural and altered note between E and A on the fourth string. Then play the sequence without looking."
  },
  {
    title: "4. Eighth notes and binary subdivision",
    goal: "Divide each beat into two equal parts and keep the same weight between the number and the 'and'.",
    concepts: ["Eighth notes", "1 and 2 and 3 and 4 and", "Subdivision", "Finger alternation"],
    apply: "Set the metronome to 70 BPM. Play eighth notes on open A while counting. If the 'and' rushes, the line runs; if it drags, the line gets heavy.",
    earTraining: "Listen to a simple rock song and decide whether the bass plays quarter notes or eighth notes. Eighth notes often create a steady engine.",
    assignment: "Record 8 bars of steady eighth notes and mark where you felt yourself rushing or dragging."
  },
  {
    title: "5. Major scale and degrees",
    goal: "Understand the W-W-H-W-W-W-H structure and use scale degrees to move ideas to any key.",
    concepts: ["Major scale", "Whole and half steps", "Degrees 1 to 7", "Tonic"],
    apply: "Play C major from the 3rd fret of the A string and name degrees, not only notes: 1, 2, 3, 4, 5, 6, 7, 8. Thinking in degrees lets you move the same idea to G, D, or A.",
    earTraining: "Sing the scale before playing it. The tonic should feel like home; the seventh should feel like it wants to resolve upward.",
    assignment: "Build G major using W-W-H-W-W-W-H. Write the notes and play degrees 1, 3, 5, and 8."
  },
  {
    title: "6. Useful intervals: third and fifth",
    goal: "Recognize the distances that define the strength and color of the most common chords.",
    concepts: ["Interval", "Major third", "Minor third", "Perfect fifth"],
    apply: "From a root, play its fifth to confirm the chord. Then compare major and minor thirds: the third tells the listener whether the chord is major or minor.",
    earTraining: "Play C-E and C-Eb. Listen for openness, darkness, tension, and rest instead of relying only on 'happy' or 'sad'.",
    assignment: "Find the major third, minor third, and fifth of C, G, D, and A in two different fretboard positions."
  },
  {
    title: "7. Form: sections and song maps",
    goal: "Learn to hear a song as a structure rather than an endless chain of bars.",
    concepts: ["Intro", "Verse", "Chorus", "Bridge", "Repetition and contrast"],
    apply: "The bass often changes register, density, or rhythm when the section changes. Mapping the form helps you stay oriented and enter with confidence.",
    earTraining: "Listen without playing. Raise your hand every time you think the section changed, then check whether the lyric, drums, harmony, or bass pattern changed.",
    assignment: "Draw the formal map of one song and add how many bars each section lasts if you can count them."
  },
  {
    title: "8. Duration, ties, and articulation",
    goal: "Control not only when a note starts, but when it ends and what character it has.",
    concepts: ["Real duration", "Tie", "Staccato", "Legato", "Muting"],
    apply: "Play four quarter notes. First let them ring fully until the next click; then play them staccato. The same note and rhythm can feel relaxed or tense depending on duration.",
    earTraining: "Listen for whether the bass sticks to the kick or leaves it room. Note duration often defines the style more than note choice.",
    assignment: "Record two versions of the same bar: one legato and one staccato. Write which one feels more funk, rock, pop, or reggae."
  },
  {
    title: "9. Minor pentatonic and phrasing",
    goal: "Use a five-note scale to create clear, memorable, singable riffs.",
    concepts: ["Minor pentatonic", "1-b3-4-5-b7", "Riff", "Call and response"],
    apply: "In A minor, limit yourself to A, C, D, E, and G. Create a two-bar phrase: the first bar asks, the second answers. Space between phrases is part of composition.",
    earTraining: "Sing a short phrase and find it in the pentatonic scale. If you cannot sing it, your fingers probably do not have a musical idea yet.",
    assignment: "Write a 2-bar riff using only three notes from A minor pentatonic and one intentional rest."
  },
  {
    title: "10. Bass and drums: kick, snare, and groove",
    goal: "Understand how the bass talks to the drums to build a solid foundation.",
    concepts: ["Kick", "Snare", "Backbeat", "Accent", "Groove"],
    apply: "Match your main notes with the kick and decide what happens on beats 2 and 4, where the snare usually lands. You do not always have to play with the kick, but every separation should feel intentional.",
    earTraining: "Mark three layers: foot on the pulse, hands on 2 and 4, voice singing the bass. If one layer collapses the others, slow down.",
    assignment: "Create a 4-bar pattern where at least two notes match the kick and one note answers after the snare."
  },
  {
    title: "11. Transcription: from ear to instrument",
    goal: "Learn an organized method for figuring out simple lines without depending on tabs.",
    concepts: ["Melodic contour", "Likely root", "Short fragments", "Test and correction"],
    apply: "Sing the line first. Then find the first stable note. Work in chunks of 2 or 3 notes and confirm rhythm before searching for more pitch.",
    earTraining: "Listen to a phrase and decide only three things: whether it starts high or low, moves by steps or leaps, and where it rests.",
    assignment: "Figure out the first 4 notes of a familiar melody by ear. Write whether each movement went up, down, or repeated."
  },
  {
    title: "12. Triads and arpeggios",
    goal: "Build chords from the bass perspective and turn them into playable lines.",
    concepts: ["Chord", "Triad", "Arpeggio", "1-3-5", "Major and minor"],
    apply: "Play triads as arpeggios: C-E-G for C major and C-Eb-G for C minor. In a band, 1 and 5 support; adding 3 reveals the chord color.",
    earTraining: "Compare a major and minor triad with the same root. Only the third changes, but the whole color changes.",
    assignment: "Write and play C major, C minor, G major, and A minor triads. Mark the third in each one."
  },
  {
    title: "13. Octaves and register",
    goal: "Use the same note in different registers to create energy without changing harmony.",
    concepts: ["Octave", "Low/high register", "Root-octave pattern", "Rhythmic consistency"],
    apply: "Alternate root and octave in eighth notes. The low note carries the weight; the octave adds brightness and motion.",
    earTraining: "Listen to disco, pop, or funk lines and notice when the high note does not change function: it is the same root in another octave.",
    assignment: "Create an 8-bar root-octave line on E. Then move it to A while keeping the same rhythm."
  },
  {
    title: "14. Ghost notes, dynamics, and percussion",
    goal: "Add notes without defined pitch to improve rhythmic drive and texture.",
    concepts: ["Ghost note", "Muting", "Dynamics", "Attack", "Percussive texture"],
    apply: "Rest the left hand on the string without pressing the fret and pluck for a dry sound. Combine real note, ghost note, and rest: three rhythmic options without adding harmony.",
    earTraining: "Listen to funk lines and find muted hits between real notes. Hear them as part of the drums, not as pitches.",
    assignment: "Write one bar with two real notes and two ghost notes. Record a soft version and an accented version."
  },
  {
    title: "15. Natural minor scale and minor color",
    goal: "Understand the W-H-W-W-H-W-W structure and its relationship with minor chords.",
    concepts: ["Natural minor scale", "b3, b6, and b7", "Relative major", "Minor key"],
    apply: "Play A minor and compare it with A major. Degrees 3, 6, and 7 are lowered by a half step. On bass, b3 is the quickest clue for minor color.",
    earTraining: "Sing 1-b3-5 over a root. That arpeggio summarizes much of the minor sound before you play the full scale.",
    assignment: "Build E natural minor. Write the notes, play 1-b3-5-b7, and create a 2-bar pattern."
  },
  {
    title: "16. Harmonic functions and progressions",
    goal: "Understand why some chords rest, some prepare, and some ask to resolve.",
    concepts: ["I tonic", "IV subdominant", "V dominant", "VI minor", "Progression"],
    apply: "In C major, play roots for I-IV-V-I: C-F-G-C. C rests, F opens the path, and G asks to return. Functional thinking helps you play songs in any key.",
    earTraining: "Listen to a simple progression and try to detect when it comes home. Recognizing the return to I is already a strong skill.",
    assignment: "Write I, IV, V, and VI in G major, D major, and A major. Then play only the roots as quarter notes."
  },
  {
    title: "17. Sixteenth notes and subdivision control",
    goal: "Divide the beat into four equal parts without physical tension or rhythmic disorder.",
    concepts: ["Sixteenth notes", "1 e and a", "Internal subdivision", "Relaxation", "Accents"],
    apply: "At 50 BPM, play sixteenth notes on one pitch. Accent only the beat number. If every attack is hard, there is no control; when the accent breathes, groove appears.",
    earTraining: "Listen to slow funk and notice that sixteenth notes are not about raw speed, but precise placement inside the pulse.",
    assignment: "Record 4 bars of sixteenths with accents on each beat number, then 4 bars accenting only the 'and'."
  },
  {
    title: "18. Syncopation and displaced accents",
    goal: "Play away from strong beats without losing the internal pulse reference.",
    concepts: ["Syncopation", "Offbeat", "Displaced accent", "Anticipation", "Resolution"],
    apply: "Count eighth notes and play only on the 'ands'. Keep your foot on the numbers. Syncopation works when the body keeps the pulse while the hand challenges it.",
    earTraining: "Listen to reggae, funk, or Latin pop and find notes that enter before a strong beat. The bass often anticipates the chord change.",
    assignment: "Create a bar where one note anticipates beat 1 by entering on the 'and' of 4. Loop it until it feels natural."
  },
  {
    title: "19. 12-bar blues",
    goal: "Memorize an essential form and understand how it moves through I, IV, and V.",
    concepts: ["12-bar blues", "I-IV-V", "Turnaround", "Shuffle", "Blues scale"],
    apply: "Play roots following the map: I I I I, IV IV I I, V IV I V. Once the map is solid, add fifths, b7s, or chromatic approaches.",
    earTraining: "Listen to blues and count bars. The move to IV in bar 5 and V in bar 9 are landmarks.",
    assignment: "Write 12-bar blues in C, G, and A. Play one chorus with roots only and another adding fifths."
  },
  {
    title: "20. Walking bass and passing notes",
    goal: "Create quarter-note lines that connect chords with melodic direction.",
    concepts: ["Walking bass", "Chord tones", "Passing notes", "Chromaticism", "Voice leading"],
    apply: "On beat 1, play a strong chord tone. On beats 2 and 3, use chord or scale tones. On beat 4, prepare the next chord from a half step above or below.",
    earTraining: "Listen for whether the line walks toward a destination. Good walking does not sound like isolated notes; every bar points to the next one.",
    assignment: "Create two bars of walking from C7 to F7. Use steady quarter notes and one chromatic approach before F."
  },
  {
    title: "21. Motifs, variation, and development",
    goal: "Build memorable lines from small ideas repeated with controlled changes.",
    concepts: ["Motif", "Repetition", "Rhythmic variation", "Melodic variation", "Register"],
    apply: "Create a three-note cell. Repeat the rhythm but change the last note; then keep the notes and change the rhythm. This creates identity instead of disconnected tricks.",
    earTraining: "Listen to a familiar line and find the idea that repeats. Many memorable parts are not long: they are clear and return at the right moment.",
    assignment: "Write a one-bar motif and three variations: one rhythmic, one melodic, and one changing register."
  },
  {
    title: "22. Full song analysis",
    goal: "Bring rhythm, harmony, form, articulation, and ear together to explain what the bass does and why it works.",
    concepts: ["Form analysis", "Tonal center", "Main groove", "Harmonic function", "Musical judgment"],
    apply: "Analyze a song in layers: form first, then groove, then chords, then details such as fills, octaves, rests, and articulation. This turns theory into real performance choices.",
    earTraining: "Listen without the bass in your hands and describe the line's function: supports, pushes, answers, anticipates, fills, or contrasts.",
    assignment: "Submit a song analysis: section map, likely key, main progression, bass pattern, resources used, and a conclusion about the bassist's role."
  }
];

const esReadingExercises = [
  ["Lee en voz alta cuatro notas en clave de fa: MI, LA, RE y SOL al aire. Luego ubicalas en el bajo antes de tocarlas.", "Escribe un compas de 4/4 con cuatro negras sobre la nota MI y cuenta 1-2-3-4 mientras lo palmeas."],
  ["Lee un compas con una redonda, otro con dos blancas y otro con cuatro negras. Mantén el pie marcando negras.", "Escribe silencios de negra en los tiempos 2 y 4 y toca solo en 1 y 3."],
  ["Ubica en el pentagrama las notas MI, FA, SOL y LA en registro grave. Despues tocalas en la cuerda MI.", "Lee una secuencia cromatica de cuatro notas: MI-FA-FA#-SOL y di que traste corresponde a cada una."],
  ["Lee dos compases de corcheas en una sola nota contando '1 y 2 y 3 y 4 y'.", "Escribe un patron de corcheas con silencios en los 'y' de 2 y 4; palmea antes de tocar."],
  ["Lee la escala de DO mayor en clave de fa, una nota por pulso, diciendo grados 1 a 8.", "Escribe los grados 1, 3, 5 y 8 de DO mayor en el pentagrama y tocalos como arpegio lento."],
  ["Lee saltos de raiz a quinta: DO-SOL, RE-LA, MI-SI. Nombra si el salto sube o baja.", "Escribe dos compases alternando raiz y tercera: DO-MI y DO-MIb. Marca cual tercera es mayor y cual menor."],
  ["Lee una partitura simple de 8 compases y marca con lapiz donde empieza cada seccion: A o B.", "Cuenta 4 compases en silencio y entra leyendo una nota larga en el compas 5."],
  ["Lee notas con indicacion corta/larga: cuatro negras staccato y cuatro negras legato.", "Escribe una ligadura entre dos blancas y leela como una sola nota de 4 tiempos."],
  ["Lee un riff de 2 compases usando LA, DO, RE, MI y SOL. Primero di los nombres, despues toca.", "Marca con circulo las notas que caen en tiempo fuerte y subraya las que caen en contratiempo."],
  ["Lee un patron donde las notas coinciden con los tiempos 1 y 3. Palmas en 2 y 4 para simular la caja.", "Escribe un compas con acentos en 1 y 3, y lee los acentos sin subir el tempo."],
  ["Lee una frase de 4 notas y canta el contorno antes de tocar: sube, baja o repite.", "Transcribe en papel una frase corta que escuches y revisa si el ritmo escrito coincide con lo que cantas."],
  ["Lee arpegios escritos como negras: DO-MI-SOL-MI y DO-MIb-SOL-MIb.", "Escribe las triadas de SOL mayor y LA menor en clave de fa y toca solo las notas escritas."],
  ["Lee patrones raiz-octava en corcheas. Asegurate de no confundir misma nota con distinto registro.", "Escribe MI grave y MI agudo en el pentagrama y une ambos con una linea para reconocer la octava."],
  ["Lee un compas que combine notas reales y ghost notes marcadas con 'x'.", "Palmea solo las ghost notes y toca solo las notas con altura; despues junta ambas capas."],
  ["Lee LA menor natural ascendente y descendente, una nota por pulso.", "Compara por escrito LA mayor y LA menor: marca en el pentagrama los grados 3, 6 y 7 que cambian."],
  ["Lee una progresion escrita con cifrado: | C | F | G | C | y toca solo las raices.", "Escribe I-IV-V-I en SOL mayor usando nombres de notas y luego leelo en negras."],
  ["Lee semicorcheas en una nota a tempo lento, acentuando solo el inicio de cada grupo.", "Escribe un compas de semicorcheas y coloca acentos sobre 1, 2, 3 y 4."],
  ["Lee un compas donde las notas caen solo en los 'y'. Mantén el pie en los numeros.", "Escribe una anticipacion en el 'y' de 4 que resuelva al compas siguiente."],
  ["Lee el mapa del blues de 12 compases como cifrado y toca raices: I, IV y V.", "Escribe el blues en DO en 12 casillas y lee una vuelta sin mirar el mastil."],
  ["Lee una linea de walking de cuatro negras por compas. Marca con color la nota objetivo del siguiente acorde.", "Escribe una aproximacion cromatica al acorde FA desde MI o FA# y leela en el tiempo 4."],
  ["Lee un motivo de un compas y tres variaciones. Encierra lo que se repite y subraya lo que cambia.", "Escribe una variacion ritmica conservando las mismas notas del motivo original."],
  ["Lee una hoja completa y separa forma, ritmo principal, notas objetivo y fills.", "Elige 8 compases de una cancion, escribe un mapa de lectura y toca lentamente solo lo esencial."]
];

const enReadingExercises = [
  ["Read four bass-clef notes out loud: open E, A, D, and G. Then locate them on the bass before playing.", "Write one 4/4 bar with four quarter notes on E and count 1-2-3-4 while clapping it."],
  ["Read one bar with a whole note, one with two half notes, and one with four quarter notes. Keep your foot marking quarter notes.", "Write quarter rests on beats 2 and 4 and play only on 1 and 3."],
  ["Locate E, F, G, and A in low bass-clef register. Then play them on the E string.", "Read a four-note chromatic sequence: E-F-F#-G and say the fret for each note."],
  ["Read two bars of eighth notes on one pitch while counting '1 and 2 and 3 and 4 and'.", "Write an eighth-note pattern with rests on the 'ands' of 2 and 4; clap it before playing."],
  ["Read the C major scale in bass clef, one note per beat, saying degrees 1 to 8.", "Write degrees 1, 3, 5, and 8 of C major on the staff and play them as a slow arpeggio."],
  ["Read root-to-fifth leaps: C-G, D-A, E-B. Name whether each leap moves up or down.", "Write two bars alternating root and third: C-E and C-Eb. Mark which third is major and which is minor."],
  ["Read a simple 8-bar chart and mark where each section starts: A or B.", "Count 4 bars of rest and enter with a long note on bar 5."],
  ["Read notes marked short/long: four staccato quarters and four legato quarters.", "Write a tie between two half notes and read it as one 4-beat note."],
  ["Read a 2-bar riff using A, C, D, E, and G. Say the note names first, then play.", "Circle notes that land on strong beats and underline notes that land off the beat."],
  ["Read a pattern where notes match beats 1 and 3. Clap 2 and 4 to simulate the snare.", "Write one bar with accents on 1 and 3, and read the accents without increasing tempo."],
  ["Read a 4-note phrase and sing the contour before playing: up, down, or repeated.", "Write down a short phrase you hear and check whether the rhythm matches what you sing."],
  ["Read arpeggios as quarter notes: C-E-G-E and C-Eb-G-Eb.", "Write G major and A minor triads in bass clef and play only the written notes."],
  ["Read root-octave patterns in eighth notes. Do not confuse same note name with different register.", "Write low E and high E on the staff and connect them to recognize the octave."],
  ["Read a bar that combines real notes and ghost notes marked with 'x'.", "Clap only the ghost notes and play only the pitched notes; then combine both layers."],
  ["Read A natural minor ascending and descending, one note per beat.", "Compare A major and A minor in writing: mark staff degrees 3, 6, and 7 that change."],
  ["Read a chord chart: | C | F | G | C | and play only roots.", "Write I-IV-V-I in G major using note names and read it as quarter notes."],
  ["Read sixteenth notes on one pitch at a slow tempo, accenting only the start of each group.", "Write one bar of sixteenths and place accents over beats 1, 2, 3, and 4."],
  ["Read a bar where notes land only on the 'ands'. Keep your foot on the numbers.", "Write an anticipation on the 'and' of 4 that resolves into the next bar."],
  ["Read the 12-bar blues map as a chord chart and play roots: I, IV, and V.", "Write blues in C in 12 boxes and read one chorus without looking at the fretboard."],
  ["Read a walking line with four quarter notes per bar. Mark the target note of the next chord.", "Write a chromatic approach to F from E or F# and read it on beat 4."],
  ["Read a one-bar motif and three variations. Circle what repeats and underline what changes.", "Write a rhythmic variation keeping the same notes as the original motif."],
  ["Read a full page and separate form, main rhythm, target notes, and fills.", "Choose 8 bars of a song, write a reading map, and slowly play only the essentials."]
];

const theoryIntrosEs = [
  "Bienvenida o bienvenido a la primera clase de teoria. Antes de cualquier escala o acorde, hay tres ideas que separar: el pulso es la regularidad del tiempo, la altura es que tan grave o agudo suena una nota, y el rol del bajo es sostener todo eso. Si las confundis, todo lo demas se mezcla.",
  "Hola, bienvenida o bienvenido. En esta clase el tiempo se vuelve medible: el compas de 4/4 corta la musica en bloques de 4 pulsos y cada figura — redonda, blanca, negra — ocupa una porcion precisa. El silencio no es 'no tocar': es parte de la musica.",
  "Bienvenida o bienvenido a la clase 3 de teoria. El bajo te muestra la teoria con el cuerpo: cada traste es exactamente un semitono. Dos trastes son un tono. En esta clase aprendes a nombrar notas naturales y alteradas, incluyendo enarmonias como FA#/SOLb.",
  "Hola, bienvenida o bienvenido. Cada pulso se puede dividir en partes iguales. Las corcheas son la primera division: dos por pulso, contadas como '1 y 2 y'. La 'y' tiene que pesar exactamente lo mismo que el numero — esa simetria es lo que hace que el groove respire.",
  "Bienvenida o bienvenido a la clase 5 de teoria. La escala mayor sigue una formula universal: T-T-S-T-T-T-S. Cada nota tiene un grado del 1 al 7. Pensar en grados — no en nombres de notas — te permite mover la misma idea a cualquier tonalidad sin reaprenderla.",
  "Hola, bienvenida o bienvenido. Hoy aparecen las dos distancias que mas usa un bajista: la tercera, que decide si el acorde es mayor o menor, y la quinta, que afirma el acorde. Con solo estas dos podes sostener casi cualquier armonia sin ambiguedad.",
  "Bienvenida o bienvenido a la clase 7 de teoria. Una cancion no es una sucesion de compases: es una estructura. Intro, verso, estribillo, puente. Aprender a escuchar donde cambian las secciones es lo que separa al musico que toca de memoria del que entiende la forma.",
  "Hola, bienvenida o bienvenido. Una nota no solo empieza — tambien termina, y con un caracter especifico. Staccato, legato, ligaduras y muting cambian como se siente una linea aunque las notas y el ritmo sean identicos. La articulacion es a la nota lo que la pronunciacion es a la palabra.",
  "Bienvenida o bienvenido a la clase 9 de teoria. Cinco notas alcanzan para componer riffs memorables: la pentatonica menor (1-b3-4-5-b7) elimina las notas mas conflictivas de la escala y deja solo lo esencial. Por eso suena bien en blues, rock, funk y pop.",
  "Hola, bienvenida o bienvenido. El bajo y la bateria son una sola seccion ritmica. El bombo te dice donde caer; la caja te indica donde dejar respirar. En esta clase aprendes a leer la bateria como un mapa y a decidir si tu nota refuerza, contesta o contradice.",
  "Bienvenida o bienvenido a la clase 11 de teoria. Sacar una linea de oido no es adivinar: es un metodo. Cantar primero, encontrar la nota estable, trabajar de a fragmentos cortos, comparar, corregir. La transcripcion es la herramienta que te libera de las tablaturas.",
  "Hola, bienvenida o bienvenido. Un acorde es una idea armonica; un arpegio es esa misma idea desplegada en el tiempo. Para el bajo, tocar arpegios significa convertir la armonia en una linea. Mayor o menor lo decide siempre la tercera.",
  "Bienvenida o bienvenido a la clase 13 de teoria. La misma nota en dos registros distintos no cambia la armonia — cambia la energia. Un patron raiz-octava es uno de los recursos mas usados en disco, funk y pop justamente porque suma movimiento sin complicar nada.",
  "Hola, bienvenida o bienvenido. No todas las notas tienen altura. Las ghost notes — ataques apagados — agregan textura ritmica sin sumar armonia. Combinadas con dinamica y silencio, te permiten construir un vocabulario percusivo dentro del bajo.",
  "Bienvenida o bienvenido a la clase 15 de teoria. El color menor se construye bajando tres grados de la mayor: la b3, la b6 y la b7. Para el bajo, la b3 es la senal mas rapida de que la cancion es menor. Reconocerla de oido cambia como eliges las notas.",
  "Hola, bienvenida o bienvenido. Hay tres funciones que mueven casi toda la musica tonal: la tonica descansa, la subdominante abre camino y la dominante pide volver. En cualquier tonalidad — DO, SOL, RE — el rol I-IV-V se repite. Pensa en funciones, no en nombres.",
  "Bienvenida o bienvenido a la clase 17 de teoria. Cada pulso se puede dividir en cuatro: las semicorcheas. Se cuentan '1 e y a 2 e y a'. La tension no nace de la velocidad sino de la mala colocacion: con subdivision interna firme, las semicorcheas suenan relajadas.",
  "Hola, bienvenida o bienvenido. La sincopa rompe la regla y a la vez la confirma: tocas fuera del tiempo fuerte, pero sentis el pulso por debajo. Si el cuerpo no sigue marcando los numeros mientras la mano contradice, la sincopa pierde su gracia.",
  "Bienvenida o bienvenido a la clase 19 de teoria. El blues de 12 compases es una de las formas mas importantes y mas simples de la musica popular: tres acordes (I-IV-V) distribuidos en un mapa fijo. Memorizarlo te abre la puerta al jazz, al rock y al soul.",
  "Hola, bienvenida o bienvenido. El walking bass camina entre acordes con cuatro negras por compas. La clave no es que nota tocas en el 1, sino con que nota llegas al siguiente acorde. Las notas de paso son los puentes que hacen que la linea avance.",
  "Bienvenida o bienvenido a la clase 21 de teoria. Una linea de bajo memorable casi nunca es larga: es una celula corta que se repite con cambios controlados. Repetir sin cambiar aburre; cambiar sin repetir desorienta. La musica vive entre las dos cosas.",
  "Hola, bienvenida o bienvenido a la ultima clase de teoria. Hoy juntas todo: forma, armonia, ritmo, articulacion y oido. Analizar una cancion no es saber mas sobre ella — es saber por que funciona. Y esa es la diferencia entre tocar y entender lo que tocas."
];

const theoryIntrosEn = [
  "Welcome to the first theory lesson. Before any scale or chord, three ideas need to be kept apart: pulse is the regularity of time, pitch is how low or high a note sounds, and the role of the bass is to hold all of that. If you mix them up, everything else gets muddled.",
  "Welcome. In this lesson, time becomes measurable: 4/4 cuts music into 4-beat blocks and every note value — whole, half, quarter — occupies an exact slice. Silence is not 'not playing': it is part of the music.",
  "Welcome to theory lesson 3. The bass makes theory physical: every fret is exactly a semitone. Two frets equal a whole tone. In this lesson you learn to name natural and altered notes, including enharmonic spellings like F#/Gb.",
  "Welcome. Every beat can be split into equal parts. Eighth notes are the first division: two per beat, counted as '1 and 2 and'. The 'and' has to weigh exactly the same as the number — that symmetry is what makes the groove breathe.",
  "Welcome to theory lesson 5. The major scale follows a universal formula: W-W-H-W-W-W-H. Every note has a degree from 1 to 7. Thinking in degrees — not note names — lets you move the same idea to any key without relearning it.",
  "Welcome. Today you meet the two intervals a bassist uses the most: the third, which decides whether a chord is major or minor, and the fifth, which confirms the chord. With just these two, you can hold almost any harmony without ambiguity.",
  "Welcome to theory lesson 7. A song is not a string of bars: it is a structure. Intro, verse, chorus, bridge. Learning to hear where sections change is what separates a player who memorizes from one who understands the form.",
  "Welcome. A note doesn't only start — it also ends, and it ends with a specific character. Staccato, legato, ties and muting change how a line feels even if the notes and rhythm are identical. Articulation is to the note what pronunciation is to the word.",
  "Welcome to theory lesson 9. Five notes are enough to compose memorable riffs: the minor pentatonic (1-b3-4-5-b7) removes the most conflicting notes of the scale and leaves only what's essential. That's why it sounds right in blues, rock, funk and pop.",
  "Welcome. Bass and drums are a single rhythm section. The kick tells you where to land; the snare tells you where to leave room. In this lesson you learn to read drums as a map and decide whether your note reinforces, answers or contradicts.",
  "Welcome to theory lesson 11. Figuring out a line by ear isn't guessing — it's a method. Sing first, find the stable note, work in short fragments, compare, correct. Transcription is the tool that frees you from tabs.",
  "Welcome. A chord is a harmonic idea; an arpeggio is that same idea spread out across time. For the bass, playing arpeggios means turning harmony into a line. Major or minor is always decided by the third.",
  "Welcome to theory lesson 13. The same note in two different registers doesn't change the harmony — it changes the energy. A root-octave pattern is one of the most common moves in disco, funk and pop precisely because it adds motion without adding complexity.",
  "Welcome. Not every note has pitch. Ghost notes — muted attacks — add rhythmic texture without adding any harmony. Combined with dynamics and silence, they let you build a percussive vocabulary inside the bass.",
  "Welcome to theory lesson 15. The minor color is built by lowering three degrees of the major scale: b3, b6 and b7. For the bass, b3 is the quickest signal that a song is minor. Recognizing it by ear changes how you pick your notes.",
  "Welcome. Three functions drive almost all tonal music: the tonic rests, the subdominant opens a path, and the dominant asks to come home. In any key — C, G, D — the I-IV-V roles repeat. Think in functions, not names.",
  "Welcome to theory lesson 17. Every beat can be split into four: sixteenth notes. They count '1 e and a 2 e and a'. Tension doesn't come from speed but from poor placement: with firm internal subdivision, sixteenths sound relaxed.",
  "Welcome. Syncopation breaks the rule and confirms it at the same time: you play off the strong beat, but you feel the pulse underneath. If your body stops marking the numbers while the hand contradicts, syncopation loses its charm.",
  "Welcome to theory lesson 19. The 12-bar blues is one of the most important and simplest forms in popular music: three chords (I-IV-V) arranged on a fixed map. Memorizing it opens the door to jazz, rock and soul.",
  "Welcome. A walking bass line walks between chords with four quarter notes per bar. The key is not what you play on beat 1, but how you arrive at the next chord. Passing notes are the bridges that make the line move forward.",
  "Welcome to theory lesson 21. A memorable bass line is rarely long: it's a short cell repeated with controlled changes. Repeating without change is boring; changing without repeating is disorienting. Music lives between those two extremes.",
  "Welcome to the final theory lesson. Today you bring everything together: form, harmony, rhythm, articulation and ear. Analyzing a song isn't knowing more about it — it's knowing why it works. And that's the difference between playing and understanding what you play."
];

export const theoryLessons = esLessons.map((es, index) => ({
  es: { ...es, intro: theoryIntrosEs[index] || "", readingExercises: esReadingExercises[index] || [] },
  en: { ...(enLessons[index] || es), intro: theoryIntrosEn[index] || theoryIntrosEs[index] || "", readingExercises: enReadingExercises[index] || esReadingExercises[index] || [] }
}));

export function getTheoryLesson(index, language = "es") {
  const lesson = theoryLessons[index] || theoryLessons[0];
  return lesson[language] || lesson.es;
}
