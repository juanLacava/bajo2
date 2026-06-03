export const LANGUAGE_STORAGE_KEY = "bajo_ui_language";
export const DEFAULT_LANGUAGE = "es";
export const SUPPORTED_LANGUAGES = ["es", "en"];

const lessonTitleEn = [
  "Role, Tuning and First Sound",
  "Pulse, Quarter Notes and Rests",
  "Semitones, Fretboard and Tab Reading",
  "Eighth Notes and Basic Ostinato",
  "Major Scale and Two-Bar Pattern",
  "Root, Fifth and Triads",
  "First Song with Form",
  "Muting, Duration and Cleanliness",
  "Blues, Pentatonics and Call-and-Response",
  "Groove with Drums and Kick",
  "Ear Training, Singing and Short Transcription",
  "Initial Integration Project",
  "Octaves, Shifts and Register",
  "Ghost Notes and Articulation",
  "Natural Minor Scale",
  "Diatonic Triads over Progressions",
  "Sixteenth Notes and Subdivisions",
  "Intro Slap",
  "Walking Bass and 12-Bar Blues",
  "Rhythmic Reading and Mixed Figures",
  "Building Your Own Lines",
  "Advanced Final Performance"
];

const lessonIntrosEn = [
  "Welcome to your very first session with the bass. Before patterns, scales or songs, we are after one thing only: a clean, in-tune note played without tension. This first lesson is not about how much you play — it is about how the little you do play actually sounds.",
  "Welcome to lesson 2. Today the bass becomes a metronome with body: you will play a single note for several bars and the goal is not what you play, but whether you land squarely on the pulse. This is the first time steadiness matters more than variety.",
  "Welcome. Up to now everything has been played on open strings; today your left hand joins the game. We will move through the first frets with 1-2-3-4 fingering and discover that every fret equals a semitone. The goal is to read a simple tab without your hand losing its grip on the position.",
  "Welcome. Today we double the density: each beat now carries two notes. Eighth notes are the first step toward a real groove, but they demand clean finger alternation and a precise '1 and 2 and 3 and 4 and' count. When the eighths land evenly, the groove shows up on its own.",
  "Welcome to lesson 5. Today your first melodic map appears: the major scale. Don't treat it as a 'go up and come down' drill — think of it as a menu of notes with the tonic as home. The goal is to build a 2-bar line that either starts or lands on that home note.",
  "Welcome. In this lesson you discover how the bass defines chords from underneath. Root and fifth hold any harmony together; adding the third decides whether the chord sounds major or minor. One different note changes the entire color.",
  "Welcome to lesson 7. For the first time you'll step out of isolated bars and play a song with a beginning, middle and end. Technique matters, but what gets measured today is different: entering each section at the right spot and holding the form without getting lost.",
  "Welcome. Until now you've been thinking about when a note starts; today you learn to decide when it ends. Silence is musical information: ringing strings or notes that stretch too long can wreck an otherwise perfect groove. Today the sound gets cleaned up.",
  "Welcome to lesson 9. This is your first time improvising: five notes, two bars, one call and one response. The minor pentatonic is the most generous scale on bass and in blues. You do not have to play a lot — you have to say something.",
  "Welcome. Today the bass is no longer alone: the drums show up. Your job is not to compete with them but to lock in — especially with the kick drum. A good groove sounds the same on round 1 and round 8, without losing energy.",
  "Welcome to lesson 11. Time to drop the tab: today you learn to figure out a simple line by ear. The rule is clear — sing it first, then play it. If you can't sing it, you haven't understood it yet.",
  "Welcome. You've reached the first milestone of the course. This lesson introduces nothing new — it integrates. You'll play a full song bringing together everything you've learned so far: sound, pulse, cleanliness and form, all in a single take.",
  "Welcome to lesson 13. The fretboard opens up: until now you've lived in the lower positions; today you'll use the same note at two different heights. Octaves are the simplest way to add energy without touching the harmony. Jump cleanly.",
  "Welcome. Today a note that barely sounds appears: the ghost note. It's a muted attack that fills the rhythm without adding any harmony. Combining real notes, ghost notes and rests, a single root turns into a groove.",
  "Welcome to lesson 15. You already know the major sound; today you meet its darker relative. The natural minor scale lowers three notes — the third, sixth and seventh — and that completely changes the color of the line. Your job is to hear it, not just play it.",
  "Welcome. Today the bass stops playing 'over' a song and starts explaining it. With root, third and fifth you can define each chord of a I-IV-V; choosing target notes on time, you make the harmonic change audible even if no one else is playing.",
  "Welcome to lesson 17. We step up another density level: four notes per beat. Sixteenth notes are not a race — they're about internal subdivision. Accent only where it belongs and let the right hand breathe, and fast groove appears without tension.",
  "Welcome. Today a new technique enters that changes the bass sound entirely: slap. The thumb hits the string, the index finger pulls it up, and the rest is noise control. You won't play many notes today — you'll learn to mute them.",
  "Welcome to lesson 19. The bass turns melodic. Instead of holding the root, you'll walk between chords with four quarter notes per bar — chord tones, passing notes and chromatic approaches. The 12-bar blues form is your map.",
  "Welcome. Today the focus goes to reading. You'll execute combinations of quarters, eighths, rests and ties read in real time. It's not about memorizing — it's about subdividing before you play.",
  "Welcome to lesson 21. For the first time, no one tells you what to play — you have to invent it. A short motif, a clear repetition and one controlled variation are enough to make a line sound yours. The hard part is knowing when to stop.",
  "Welcome to the final lesson. Today you don't learn anything new — you show everything. Pick a song or study and play it from start to finish, with stable sound, recognizable form and a sustained groove. This is the close of the course."
];

const lessonDetailsEn = [
  {
    goal: "Understand the role of the bass, tune the instrument and produce a clear note without tension.",
    content: ["Bass role between rhythm and melody", "Parts of the instrument", "E, A, D and G tuning", "Posture and strap", "Alternating index-middle plucking"],
    exercise: "Tune, name each string and play it open for 4 beats with the metronome at 60 BPM.",
    delivery: "Record 30 seconds of open strings in quarter notes with even volume.",
    rhythmGuide: "Pulse: quarter notes. Count: 1 2 3 4.",
    fingering: "Left hand free. Play open strings with index and middle fingers on the right hand.",
    development: {
      summary: "Understand the bass as a bridge between drums and harmony, and find a clean note without tension.",
      steps: ["Tune string by string.", "Play one note per beat with i-m alternation.", "Listen to the attack and leave space between notes."],
      mistakes: ["Squeezing too hard with the left hand.", "Hitting the string without volume control.", "Cutting the sound too early."],
      criteria: ["Recognizes the open strings.", "Holds 4 beats without rushing.", "Keeps volume even and tuning stable."]
    }
  },
  {
    goal: "Hold a steady pulse and stop the sound intentionally.",
    content: ["Internal pulse", "Quarter notes and quarter rests", "Entering on beat 1", "Phrase ending", "First basic muting"],
    exercise: "Play the E string in quarter notes for 8 bars, alternating bars with sound and silence.",
    delivery: "Record 8 bars at 65 BPM, counting before entering.",
    rhythmGuide: "Pulse: quarter notes. Count: 1 2 3 4 | 1 2 3 4.",
    fingering: "Left hand free. Alternating right hand: i-m-i-m.",
    development: {
      summary: "Build internal pulse and learn to enter and leave the sound with control.",
      steps: ["Count out loud before entering.", "Play quarter notes on E with a clear final cutoff.", "Alternate bars with sound and silence."],
      mistakes: ["Starting without counting.", "Letting notes ring too long.", "Losing the pulse during silence."],
      criteria: ["Enters on beat 1 confidently.", "Cuts cleanly when there is a rest.", "Does not change tempo between bars."]
    }
  },
  {
    goal: "Locate basic notes, read simple tablature and use 1-2-3-4 fingering.",
    content: ["Semitones and frets", "Notes on E and A strings", "Tab reading", "Fingers 1 to 4", "Chromatic exercise"],
    exercise: "Play frets 1, 2, 3 and 4 on the E and A strings while reading the tab.",
    delivery: "Record the chromatic exercise at 60 BPM with one note per beat.",
    rhythmGuide: "Pulse: slow quarter notes. One note per beat.",
    fingering: "Use 1-2-3-4 per fret: index, middle, ring and pinky.",
    development: {
      summary: "Locate semitones on the fretboard and read a simple tab without losing the fingering.",
      steps: ["Play 1-2-3-4 on E and A.", "Name each note before playing it.", "Use 1-2-3-4 so you do not jump position."],
      mistakes: ["Looking only at the tab and not listening.", "Confusing one fret with another.", "Moving the hand unnecessarily."],
      criteria: ["Reads the tab without stopping.", "Identifies basic notes and frets.", "Keeps the 1-2-3-4 fingering."]
    }
  },
  {
    goal: "Play two notes per beat without losing stability or alternation.",
    content: ["Eighth notes", "Counting 1 and 2 and 3 and 4 and", "Ostinato", "Finger alternation", "Soft accents"],
    exercise: "Play E in eighth notes for 4 bars, alternating index and middle.",
    delivery: "Record 30 seconds of eighth notes at 70 BPM without rushing.",
    rhythmGuide: "Pulse: eighth notes. Count: 1 and 2 and 3 and 4 and.",
    fingering: "Constant right-hand alternation: i-m-i-m in eighth notes.",
    development: {
      summary: "Hold steady eighth notes and feel the flow of the ostinato without speeding up.",
      steps: ["Count 1 and 2 and 3 and 4 and.", "Alternate index and middle on every eighth note.", "Keep the same strength through the whole bar."],
      mistakes: ["Accenting everything equally.", "Tensing the right hand.", "Rushing in the second bar."],
      criteria: ["The eighth notes sound even.", "There are no sudden tempo changes.", "Finger alternation stays consistent."]
    }
  },
  {
    goal: "Use the major scale to create a simple line with a clear root.",
    content: ["Major scale", "Whole steps and half steps", "G major", "Root and degrees", "Two-bar line"],
    exercise: "Play G major ascending and descending, then create a line that starts on the root.",
    delivery: "Record the scale and your own line at 65 BPM.",
    rhythmGuide: "Pulse: even quarter notes. Go up and down without cutting the tempo.",
    fingering: "Suggested fingering: 2 on G, 4 on A/B, 1 on C, 3 on D, 1 on E, 3 on F#.",
    development: {
      summary: "Use the major scale as a map, not as a mechanical exercise.",
      steps: ["Play the full scale and return to the root.", "Build a 2-bar line that lands on a strong beat.", "Listen for which note defines the phrase best."],
      mistakes: ["Going up and down without intention.", "Ending far from the root.", "Leaving the phrase without closure."],
      criteria: ["Recognizes the major sound.", "Closes on a clear note.", "The root appears at the beginning or end."]
    }
  },
  {
    goal: "Build lines that define major and minor chords.",
    content: ["Root and fifth", "Major triad", "Minor triad", "Sound difference", "Application over two chords"],
    exercise: "Play G major and E minor in quarter notes, alternating root-fifth and full arpeggio.",
    delivery: "Record both arpeggios and two short lines over G and Em.",
    rhythmGuide: "Pulse: quarter notes. Each arpeggio takes one bar.",
    fingering: "G major: 2-4-1. E minor: 1-3-0 or 1-3-4 depending on position.",
    development: {
      summary: "Connect root, fifth and triad to make harmony audible in the bass.",
      steps: ["Play root and fifth first.", "Then add the third to define major or minor.", "Connect both chords without rough jumps."],
      mistakes: ["Playing notes outside the chord.", "Forgetting to resolve to the root.", "Changing chords too late."],
      criteria: ["The chord is clearly heard.", "The line follows the harmonic change.", "The fingering stays clean."]
    }
  },
  {
    goal: "Apply technique and rhythm in a real song or long section.",
    content: ["Intro", "Verse", "Chorus", "Form", "Practice with backing track"],
    exercise: "Learn a complete simple song or a long section and mark every section change.",
    delivery: "Record 60 seconds playing with the original song or backing track.",
    rhythmGuide: "Pulse follows the song. Prioritize entering on beat 1.",
    fingering: "Use the most stable fingering possible and prioritize continuity over speed.",
    development: {
      summary: "Apply what you learned to a simple form with intro, verse and ending.",
      steps: ["Divide the song into sections.", "Mark where the energy changes.", "Practice each part separately and then together."],
      mistakes: ["Practicing the whole song as one block.", "Ignoring each section entrance.", "Getting lost in the changes."],
      criteria: ["Can name the sections.", "Enters each part in the right place.", "Does not fall apart when the form changes."]
    }
  },
  {
    goal: "Control how long each note lasts and avoid unwanted open-string noise.",
    content: ["Left-hand muting", "Right-hand muting", "Short notes", "Silence control", "Neighbor-string noise"],
    exercise: "Play a note and mute it exactly on beat 2 on different strings.",
    delivery: "Record 8 bars with controlled notes and rests.",
    rhythmGuide: "Pulse: quarter notes with controlled rests. Count the cutoff.",
    fingering: "Press and release with the left hand; rest the right hand on the neighboring string to mute.",
    development: {
      summary: "Control duration and muting to clean the sound between notes.",
      steps: ["Play one note and mute it intentionally.", "Try muting with both hands.", "Listen to silence as part of the rhythm."],
      mistakes: ["Leaving strings ringing.", "Cutting too aggressively.", "Muting too early and losing the note."],
      criteria: ["Notes last as long as they should.", "There is no extra noise.", "Silence is also controlled."]
    }
  },
  {
    goal: "Create simple phrases with blues and rock vocabulary.",
    content: ["Minor pentatonic", "Major pentatonic", "Blues scale", "A minor", "Call and response"],
    exercise: "Play A minor pentatonic and improvise 2-bar phrases with a response.",
    delivery: "Record 2 minutes over an A minor or slow blues backing track.",
    rhythmGuide: "Pulse: mixed eighth notes and quarter notes over 2 bars.",
    fingering: "A minor pentatonic: 1-4 on E, 1-3 on A, 1-3 on D.",
    development: {
      summary: "Improvise with blues vocabulary using call-and-response.",
      steps: ["Use the minor pentatonic as your base.", "Make a 2-bar phrase.", "Answer with another phrase that closes the idea."],
      mistakes: ["Playing scales without phrasing.", "Repeating the same thing every time.", "Leaving no space between ideas."],
      criteria: ["The phrase has a beginning and an ending.", "The response answers the call.", "The scale sounds musical, not mechanical."]
    }
  },
  {
    goal: "Lock the bass with kick drum, snare and stable repetition.",
    content: ["Bass function in the band", "Relationship with the kick", "Snare and space", "Two-bar ostinato", "Small variations"],
    exercise: "Create a 2-bar groove and play it with a drum loop without changing it every repeat.",
    delivery: "Record 60 seconds with drums while keeping the same pattern.",
    rhythmGuide: "Pulse: 2-bar groove. Stable repetition.",
    fingering: "Keep the root with finger 1 and use 3 or 4 for resolutions.",
    development: {
      summary: "Align the bass with the kick and leave space for the drums to breathe.",
      steps: ["Listen to the kick before playing.", "Repeat the same groove two rounds in a row.", "Make small variations without losing the foundation."],
      mistakes: ["Changing the pattern every bar.", "Playing too much over the drums.", "Playing ahead of the pulse."],
      criteria: ["The groove stays the same over both rounds.", "Accents lock with the kick.", "There is space between notes."]
    }
  },
  {
    goal: "Depend less on tablature and recognize simple phrases.",
    content: ["Listening", "Singing", "Finding the first note", "Learning phrase by phrase", "Comparing with the reference"],
    exercise: "Learn 4 bars of a simple line by singing before playing.",
    delivery: "Record the sung reference and the version played by the student.",
    rhythmGuide: "Pulse follows the reference. Short 1-bar phrases.",
    fingering: "Sing first and find the shortest position before playing.",
    development: {
      summary: "Learn a short phrase by ear, sing it first and then play it.",
      steps: ["Sing the first note.", "Repeat in 1- or 2-bar blocks.", "Compare what you played with the reference."],
      mistakes: ["Starting to play without listening.", "Guessing notes randomly.", "Not correcting rhythm errors."],
      criteria: ["Can sing the idea before playing.", "Recognizes the melodic contour.", "The phrase is complete and recognizable."]
    }
  },
  {
    goal: "Integrate sound, timing, cleanliness and form in a complete performance.",
    content: ["Song choice", "Section practice", "Form map", "Final recording", "General review"],
    exercise: "Play a complete simple song or a reduced 2- to 3-minute version.",
    delivery: "Record complete video or audio with backing track or reference.",
    rhythmGuide: "Pulse follows the chosen piece. Keep the complete form.",
    fingering: "Choose fingering that minimizes jumps and keeps the pulse steady.",
    development: {
      summary: "Integrate technique, time and form in a longer performance without losing the thread.",
      steps: ["Separate the song into parts.", "Practice transitions.", "Play the full form from beginning to end."],
      mistakes: ["Getting stuck in one part.", "Not planning changes.", "Breaking continuity by playing too hard."],
      criteria: ["The full form comes out without stopping.", "Section changes are clear.", "The sound remains stable."]
    }
  },
  {
    goal: "Move around the fretboard using the same note in different positions.",
    content: ["Octaves", "Root on E and A", "Low and high register", "Clean jumps", "Position shift"],
    exercise: "Play roots and octaves in quarter notes and eighth notes without noise.",
    delivery: "Record 45 seconds with an octave pattern at 70 BPM.",
    rhythmGuide: "Pulse: quarter notes and eighth notes. Let the full octave ring.",
    fingering: "Root with 1, octave with 3 or 4 depending on reach.",
    development: {
      summary: "Move across the fretboard using octaves to expand register without changing the idea.",
      steps: ["Play a root and its octave.", "Try different positions.", "Return to the tonal center without unnecessary jumps."],
      mistakes: ["Moving without a plan.", "Leaving gaps between root and octave.", "Losing the reference of the original note."],
      criteria: ["Identifies the octave confidently.", "Keeps the pulse during jumps.", "The register choice sounds intentional."]
    }
  },
  {
    goal: "Add more groove with muted attacks and accents.",
    content: ["Ghost notes", "Accents", "Dynamics", "Short notes"],
    exercise: "Alternate root notes with ghost notes in a 2-bar pattern.",
    delivery: "Record 45 seconds with controlled articulation at 75 BPM.",
    rhythmGuide: "Pulse: eighth notes with ghost notes between strong attacks.",
    fingering: "Root with 1 or 2, ghost notes with a relaxed hand and quick muting.",
    development: {
      summary: "Add ghost notes and articulation to make the line groovier.",
      steps: ["Play a real note and a ghost note.", "Keep the hand relaxed.", "Let silence be part of the pattern."],
      mistakes: ["Playing ghost notes too loud.", "Not muting in time.", "Tensing the wrist."],
      criteria: ["Real notes and ghost notes are clearly different.", "The pattern remains stable.", "No unnecessary noise appears."]
    }
  },
  {
    goal: "Apply the natural minor sound in functional bass lines.",
    content: ["Natural minor scale", "Formula", "A minor", "Harmonic application"],
    exercise: "Play the A minor scale and create a 4-bar line.",
    delivery: "Record the scale and your own line at 70 BPM.",
    rhythmGuide: "Pulse: quarter notes. Seek continuity ascending and descending.",
    fingering: "A minor: 1-3-4 on E and A, then 1-3-4 on D.",
    development: {
      summary: "Build a natural minor sound and use it as a functional resource.",
      steps: ["Play the scale in one position.", "Return to the root on a strong beat.", "Build a meaningful 4-bar line."],
      mistakes: ["Going up and down without a phrase.", "Ending on an unstable note.", "Losing the tonal center."],
      criteria: ["The minor sound is clear.", "The line has direction.", "The root returns with authority."]
    }
  },
  {
    goal: "Follow harmonic changes clearly and choose notes with intention.",
    content: ["Diatonic triads", "I-IV-V", "Root-third-fifth", "Chord changes", "Target notes"],
    exercise: "Build a line over a simple progression using triads and one passing note.",
    delivery: "Record 8 bars over an I-IV-V progression.",
    rhythmGuide: "Pulse: quarter notes. One harmonic change per bar.",
    fingering: "Triads with 1-2-4 or 1-3-4 depending on comfort.",
    development: {
      summary: "Use diatonic triads and target notes to follow harmony precisely.",
      steps: ["Identify I-IV-V.", "Play root-third-fifth for each chord.", "Choose a passing note that connects the changes."],
      mistakes: ["Ignoring the chord that is sounding.", "Skipping the third.", "Resolving by habit to the same note every time."],
      criteria: ["Each chord is defined.", "Changes are heard clearly.", "There is harmonic direction."]
    }
  },
  {
    goal: "Improve rhythmic precision in denser subdivisions.",
    content: ["Sixteenth notes", "Counting", "Internal accents", "Tempo control"],
    exercise: "Play one note in sixteenth notes with accents on different beats.",
    delivery: "Record 30 seconds of sixteenth notes at 60 BPM.",
    rhythmGuide: "Pulse: sixteenth notes. Count: 1 e and a 2 e and a.",
    fingering: "Use fixed right-hand alternation; left hand relaxed on one note.",
    development: {
      summary: "Improve internal subdivision so the right hand stays organized.",
      steps: ["Count sixteenth notes out loud.", "Keep the finger relaxed and repetitive.", "Accent only one of every four notes."],
      mistakes: ["Tensing up to go fast.", "Losing the internal count.", "Accenting everything equally."],
      criteria: ["The subdivision is steady.", "Accents land where they should.", "Tempo does not speed up at the edges."]
    }
  },
  {
    goal: "Introduce basic slap and pop with control.",
    content: ["Thumb slap", "Pop", "Muting", "Simple pattern"],
    exercise: "Alternate slap on the root and pop on the octave with the metronome.",
    delivery: "Record 30 seconds of a simple slap pattern at 70 BPM.",
    rhythmGuide: "Pulse: eighth notes and quarter notes. Short, controlled attack.",
    fingering: "Relaxed thumb slap, index pop and palm muting.",
    development: {
      summary: "Introduce slap and pop with noise control, not as isolated hits.",
      steps: ["Practice slap on a low string.", "Add pop on the octave.", "Mute the strings that should not ring."],
      mistakes: ["Using too much attack.", "Forgetting muting.", "Forcing the thumb."],
      criteria: ["The attack is clear and controlled.", "The pop sounds clean.", "No open-string noise remains."]
    }
  },
  {
    goal: "Build lines that connect chords step by step.",
    content: ["12-bar blues form", "Walking bass", "Passing notes", "Arpeggios", "Melodic direction"],
    exercise: "Build a walking line over simple blues using root, third, fifth and passing notes.",
    delivery: "Record 12 bars of slow walking bass.",
    rhythmGuide: "Pulse: walking quarter notes. One note per beat.",
    fingering: "Plan positions by chord so you do not chase the line.",
    development: {
      summary: "Build walking bass by connecting chords with passing notes and direction.",
      steps: ["Look at each bar's root.", "Connect with third or fifth.", "Use passing notes to reach the next chord."],
      mistakes: ["Walking without a harmonic plan.", "Repeating the same figure every time.", "Not landing on the new chord."],
      criteria: ["Each bar points to the next.", "The progression is recognizable.", "The line moves naturally."]
    }
  },
  {
    goal: "Read and execute combinations of rhythmic figures with confidence.",
    content: ["Quarter notes", "Eighth notes", "Rests", "Ties", "Reading in tab and rhythmic grid"],
    exercise: "Play a mixed rhythmic pattern from a grid and sing it before playing.",
    delivery: "Record 8 bars of rhythmic reading at 65 BPM.",
    rhythmGuide: "Pulse: mixed figures. Count subdivisions before playing.",
    fingering: "Count out loud and prepare fingers before each attack.",
    development: {
      summary: "Read mixed figures without losing count or internal subdivision.",
      steps: ["Read before playing.", "Mark rests and ties.", "Sing the rhythmic grid before playing."],
      mistakes: ["Skipping rests.", "Ignoring ties.", "Playing everything as quarter notes."],
      criteria: ["The reading matches the grid.", "Rests are in the right place.", "Tempo remains stable."]
    }
  },
  {
    goal: "Design bass lines that support a complete song tastefully.",
    content: ["Motifs", "Repetition and variation", "Space", "Relationship with drums", "Tension and resolution"],
    exercise: "Create an original line for verse and chorus with a repeatable motif and one variation.",
    delivery: "Record a 16-bar structure with two sections.",
    rhythmGuide: "Pulse: verse and chorus with a repeatable motif.",
    fingering: "Repeat one motif with consistent fingering between sections.",
    development: {
      summary: "Design your own line with motif, repetition and controlled variation.",
      steps: ["Create a short motif.", "Repeat it with one variation.", "Make the verse and chorus feel different."],
      mistakes: ["Inventing too much and losing the form.", "Repeating with no change.", "Leaving no space for the rest of the band."],
      criteria: ["The line has identity.", "The variation does not break the groove.", "The complete form is understandable."]
    }
  },
  {
    goal: "Close the course with a complete, musical and recordable performance.",
    content: ["Final preparation", "Sound and tone", "Expression", "Stability", "Full review"],
    exercise: "Choose a complete song or study and play it from beginning to end with a form map.",
    delivery: "Record a final 3- to 5-minute video or audio.",
    rhythmGuide: "Pulse follows your final performance. Do not break the form.",
    fingering: "Keep the fingering that lets you sound clean from beginning to end.",
    development: {
      summary: "Close the course with a complete, musical and secure interpretation.",
      steps: ["Prepare the song map.", "Rehearse sound and entrance.", "Play the full piece from start to finish."],
      mistakes: ["Rushing to finish.", "Neglecting sound because of excitement.", "Forgetting the global form."],
      criteria: ["The complete performance stays stable.", "Time and tone are controlled.", "Musical intention is clear."]
    }
  }
];

const dictionaries = {
  es: {
    languageLabel: "Idioma",
    languageSpanish: "Español",
    languageEnglish: "English",
    methodEyebrow: "Metodo interactivo",
    unauthenticated: "Sin autenticar",
    signOut: "Cerrar sesion",
    student: "Alumno",
    teacher: "Profesor",
    views: "Vistas",
    heroAria: "Resumen del metodo",
    heroKicker: "22 clases + feedback inmediato + revision humana",
    heroTitle: "Aprende bajo electrico con entregas grabadas y seguimiento real.",
    heroCopy: "Practica cada clase, graba tu ejercicio final, recibe una devolucion automatica y envia tu entrega al profesor cuando necesites una correccion personalizada.",
    noSession: "Sin sesion",
    chooseUser: "Selecciona un alumno o profesor",
    zeroStudents: "0 alumnos",
    progressServer: "Progreso y entregas persistidos en servidor",
    access: "Acceso",
    authInitial: "Inicia sesion o crea una cuenta de alumno.",
    enterDemo: "Entrar en modo demo",
    demoStudentName: "Nombre de alumno demo",
    createDemoStudent: "Crear alumno demo",
    fullName: "Nombre completo",
    email: "Email",
    password: "Contrasena",
    signIn: "Ingresar",
    signUp: "Crear cuenta",
    lessonsAria: "Clases",
    program: "Programa",
    approvedProgress: "{approved}/{total} aprobadas",
    practicing: "En practica",
    approved: "Aprobada",
    available: "Disponible",
    approveLesson: "Aprobar clase",
    goal: "Objetivo",
    content: "Contenido",
    development: "Desarrollo",
    howToPractice: "Como practicar",
    commonMistakes: "Errores comunes",
    advanceCriteria: "Criterio de avance",
    podcast: "Podcast de la clase",
    notebookScript: "Guion NotebookLM",
    browserVoice: "Voz navegador",
    stop: "Detener",
    voice: "Voz",
    viewScript: "Ver guion",
    exercise: "Ejercicio",
    delivery: "Entrega",
    tablature: "Tablatura",
    generateVariant: "Generar variante",
    original: "Original",
    copyTab: "Copiar tab",
    copied: "Copiada",
    copyFailed: "No se pudo copiar",
    staff: "Pentagrama",
    staffAria: "Pentagrama en clave de fa",
    bassClef: "Clave de fa",
    rhythm: "Ritmo",
    fingering: "Digitacion sugerida",
    recording: "Grabacion",
    recordingActive: "Grabando",
    recordingReady: "Grabacion lista",
    audioReady: "Audio listo",
    takeLabel: "Toma {id} · {size} · {type}",
    durationCalculating: "duracion calculando...",
    readyToAnalyze: "Lista para analizar",
    countingIn: "Contando: {beat}...",
    emptyRecording: "Grabacion vacia",
    audioCaptureFailed: "No se capturo audio. Revisa el microfono o subi un archivo.",
    micLevelEmpty: "Nivel microfono: grabacion vacia",
    micLevelNotSupported: "Nivel microfono: medidor no soportado",
    micLevelLowPeak: "Nivel microfono: pico {peak}% · señal muy baja",
    micLevelPeak: "Nivel microfono: pico {peak}%",
    micLevelLive: "Nivel microfono: {level}% · pico {peak}%",
    micLevelLiveLow: "Nivel microfono: muy bajo · pico {peak}%",
    micBlocked: "Microfono bloqueado",
    micBlockedHint: "No se pudo acceder al microfono: {message}. Revisa permisos del navegador o subi un audio.",
    metronomeUnsupported: "Este navegador no soporta audio para el metronomo.",
    fullscreenUnsupported: "Pantalla completa no disponible",
    fullscreenEnter: "⛶ Pantalla completa",
    fullscreenExit: "⛶ Salir pantalla completa",
    ready: "Listo",
    record: "Grabar",
    stopRecording: "Detener",
    analyzeAi: "Analizar IA",
    clearTake: "Borrar toma",
    uploadAudio: "Subir audio",
    micLevelNoSignal: "Nivel microfono: sin señal",
    takeNone: "Toma: ninguna",
    recordingHelper: "La IA corrige la entrega tecnica de esta clase. Podes grabarla con microfono o subir un audio en WAV, MP3, M4A o WebM; las canciones sugeridas se practican aparte con AlphaTab.",
    simulateDemo: "Simular demo",
    aiFeedback: "Feedback IA",
    noSubmission: "Sin entrega",
    feedbackEmpty: "Graba una entrega para recibir una devolucion.",
    analysisEmpty: "Aca vas a ver el detalle tecnico de la toma: tempo, errores de entrada y comparacion nota por nota.",
    segmentationLabel: "Segmentacion",
    segmentationOnset: "por ataques",
    segmentationGrid: "por grilla esperada",
    sendTeacher: "Enviar al profesor",
    alphaTabLoad: "Cargá un archivo GP/MusicXML",
    loadFile: "Cargar archivo",
    alphaTabWorkflow: "Cada lección tiene canciones sugeridas que corresponden al contenido de la clase. Cargá el archivo .gp de la canción, escuchá solo la pista de bajo hasta aprenderla y después reproducí la canción completa silenciando únicamente la pista de bajo para tocarla vos.",
    searchingLocalFiles: "Buscando archivos locales",
    tracks: "Pistas",
    loadFileForTracks: "Cargá un archivo para ver sus pistas",
    suggestedRepertoire: "Repertorio sugerido",
    useOwnFiles: "Usa tus archivos propios",
    alphaTabHelper: "AlphaTab abre archivos Guitar Pro 3-7 y MusicXML. La app no incluye transcripciones comerciales; cargá tus propios archivos para practicar estas canciones.",
    inbox: "Bandeja",
    submissionsCount: "{count} entregas",
    students: "Alumnos",
    assignedCount: "{count} asignados",
    studentName: "Nombre del alumno",
    studentEmail: "Email del alumno",
    initialPassword: "Contrasena inicial",
    createStudent: "Crear alumno",
    selectStudent: "Seleccionar alumno",
    assign: "Asignar",
    teacherReview: "Revision del profesor",
    noSubmissionSelected: "Sin entrega seleccionada",
    teacherEmpty: "Las entregas que el alumno envie al profesor apareceran aca.",
    demoMode: "Modo demo",
    localMode: "Modo local",
    signInPrompt: "Inicia sesion",
    demoPickUser: "Elegi un alumno o profesor demo para probar la app",
    supabasePrompt: "Usa Supabase Auth para entrar como alumno o profesor",
    supabaseSetup: "Configura Supabase para habilitar autenticacion real",
    studentCount: "{count} alumnos",
    teacherOverview: "Vista general de profesor con todas las entregas",
    activeStudentProgress: "Alumno activo · {count} clases aprobadas",
    demoUserSelect: "Seleccionar usuario demo",
    onlyStudents: "Solo alumnos",
    noTechnicalDetail: "No hay detalle tecnico disponible para esta entrega.",
    selectedStudentRequired: "Selecciona un usuario demo.",
    demoActive: "Modo demo activo. Selecciona un alumno o profesor para probar la app.",
    demoSelectLabel: "Usuarios existentes",
    demoCreateLabel: "O crea un alumno nuevo",
    demoStartHint: "Listo. Empeza por la Clase 1 en el panel de la izquierda.",
    localActive: "Modo local activo. Selecciona un usuario o crea un alumno para probar la app.",
    metronome: "Metronomo",
    bassMidi: "MIDI bajo",
    fullSongMidi: "MIDI cancion completa",
    downloadMidi: "Descargar MIDI",
    variantPracticeNote: "{label}. Practica esta variacion; para entregar con IA usa el ejercicio original o reinicia la variante.",
    practiceSong: "Cancion de practica: {title}",
    podcastSummary: "Audio-guia de 5 minutos para preparar {title}.",
    lessonPrefix: "Clase {number}: {title}",
    electricBass: "Bajo Eléctrico",
    musicTheory: "Teoría Musical",
    tuneBass: "Afinar bajo",
    stopTuner: "Detener afinador",
    tunerPlayString: "Toca una cuerda",
    rhythmLabel: "Ritmo",
    fingeringLabel: "Digitacion"
  },
  en: {
    languageLabel: "Language",
    languageSpanish: "Español",
    languageEnglish: "English",
    methodEyebrow: "Interactive method",
    unauthenticated: "Not signed in",
    signOut: "Sign out",
    student: "Student",
    teacher: "Teacher",
    views: "Views",
    heroAria: "Method summary",
    heroKicker: "22 lessons + instant feedback + human review",
    heroTitle: "Learn electric bass with recorded assignments and real progress tracking.",
    heroCopy: "Practice each lesson, record your final exercise, get automatic feedback, and send your take to the teacher when you need personalized correction.",
    noSession: "No session",
    chooseUser: "Choose a student or teacher",
    zeroStudents: "0 students",
    progressServer: "Progress and submissions are saved on the server",
    access: "Access",
    authInitial: "Sign in or create a student account.",
    enterDemo: "Enter demo mode",
    demoStudentName: "Demo student name",
    createDemoStudent: "Create demo student",
    fullName: "Full name",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    signUp: "Create account",
    lessonsAria: "Lessons",
    program: "Program",
    approvedProgress: "{approved}/{total} approved",
    practicing: "Practicing",
    approved: "Approved",
    available: "Available",
    approveLesson: "Approve lesson",
    goal: "Goal",
    content: "Content",
    development: "Development",
    howToPractice: "How to practice",
    commonMistakes: "Common mistakes",
    advanceCriteria: "Advancement criteria",
    podcast: "Lesson podcast",
    notebookScript: "NotebookLM script",
    browserVoice: "Browser voice",
    stop: "Stop",
    voice: "Voice",
    viewScript: "View script",
    exercise: "Exercise",
    delivery: "Submission",
    tablature: "Tablature",
    generateVariant: "Generate variation",
    original: "Original",
    copyTab: "Copy tab",
    copied: "Copied",
    copyFailed: "Could not copy",
    staff: "Staff",
    staffAria: "Bass clef staff",
    bassClef: "Bass clef",
    rhythm: "Rhythm",
    fingering: "Suggested fingering",
    recording: "Recording",
    recordingActive: "Recording",
    recordingReady: "Recording ready",
    audioReady: "Audio ready",
    takeLabel: "Take {id} · {size} · {type}",
    durationCalculating: "calculating duration...",
    readyToAnalyze: "Ready to analyze",
    countingIn: "Counting: {beat}...",
    emptyRecording: "Empty recording",
    audioCaptureFailed: "No audio was captured. Check the microphone or upload a file.",
    micLevelEmpty: "Mic level: empty recording",
    micLevelNotSupported: "Mic level: meter not supported",
    micLevelLowPeak: "Mic level: peak {peak}% · very weak signal",
    micLevelPeak: "Mic level: peak {peak}%",
    micLevelLive: "Mic level: {level}% · peak {peak}%",
    micLevelLiveLow: "Mic level: very low · peak {peak}%",
    micBlocked: "Microphone blocked",
    micBlockedHint: "Could not access the microphone: {message}. Check browser permissions or upload audio.",
    metronomeUnsupported: "This browser does not support audio for the metronome.",
    fullscreenUnsupported: "Fullscreen unavailable",
    fullscreenEnter: "⛶ Fullscreen",
    fullscreenExit: "⛶ Exit fullscreen",
    ready: "Ready",
    record: "Record",
    stopRecording: "Stop",
    analyzeAi: "Analyze with AI",
    clearTake: "Clear take",
    uploadAudio: "Upload audio",
    micLevelNoSignal: "Mic level: no signal",
    takeNone: "Take: none",
    recordingHelper: "The AI reviews the technical submission for this lesson. You can record with a microphone or upload WAV, MP3, M4A, or WebM audio; suggested songs are practiced separately with AlphaTab.",
    simulateDemo: "Simulate demo",
    aiFeedback: "AI feedback",
    noSubmission: "No submission",
    feedbackEmpty: "Record a submission to receive feedback.",
    analysisEmpty: "Technical details for the take will appear here: tempo, entry errors, and note-by-note comparison.",
    segmentationLabel: "Segmentation",
    segmentationOnset: "by onsets",
    segmentationGrid: "by expected grid",
    sendTeacher: "Send to teacher",
    alphaTabLoad: "Load a GP/MusicXML file",
    loadFile: "Load file",
    alphaTabWorkflow: "Each lesson has suggested songs that match the lesson content. Load the song's .gp file, listen to the bass track on its own until you learn it, then play the full song with only the bass track muted so you can play that part yourself.",
    searchingLocalFiles: "Searching local files",
    tracks: "Tracks",
    loadFileForTracks: "Load a file to see its tracks",
    suggestedRepertoire: "Suggested repertoire",
    useOwnFiles: "Use your own files",
    alphaTabHelper: "AlphaTab opens Guitar Pro 3-7 and MusicXML files. The app does not include commercial transcriptions; load your own files to practice these songs.",
    inbox: "Inbox",
    submissionsCount: "{count} submissions",
    students: "Students",
    assignedCount: "{count} assigned",
    studentName: "Student name",
    studentEmail: "Student email",
    initialPassword: "Initial password",
    createStudent: "Create student",
    selectStudent: "Select student",
    assign: "Assign",
    teacherReview: "Teacher review",
    noSubmissionSelected: "No submission selected",
    teacherEmpty: "Submissions sent by students will appear here.",
    demoMode: "Demo mode",
    localMode: "Local mode",
    signInPrompt: "Sign in",
    demoPickUser: "Choose a demo student or teacher to test the app",
    supabasePrompt: "Use Supabase Auth to sign in as student or teacher",
    supabaseSetup: "Configure Supabase to enable real authentication",
    studentCount: "{count} students",
    teacherOverview: "Teacher overview with all submissions",
    activeStudentProgress: "Active student · {count} approved lessons",
    demoUserSelect: "Select demo user",
    onlyStudents: "Students only",
    noTechnicalDetail: "No technical detail is available for this submission.",
    selectedStudentRequired: "Select a demo user.",
    demoActive: "Demo mode is active. Select a student or teacher to test the app.",
    demoSelectLabel: "Existing users",
    demoCreateLabel: "Or create a new student",
    demoStartHint: "All set. Start with Lesson 1 in the left panel.",
    localActive: "Local mode is active. Select a user or create a student to test the app.",
    metronome: "Metronome",
    bassMidi: "Bass MIDI",
    fullSongMidi: "Full song MIDI",
    downloadMidi: "Download MIDI",
    variantPracticeNote: "{label}. Practice this variation; for AI submission, use the original exercise or reset the variation.",
    practiceSong: "Practice song: {title}",
    podcastSummary: "Five-minute audio guide to prepare {title}.",
    lessonPrefix: "Lesson {number}: {title}",
    electricBass: "Electric Bass",
    musicTheory: "Music Theory",
    tuneBass: "Tune bass",
    stopTuner: "Stop tuner",
    tunerPlayString: "Play a string",
    rhythmLabel: "Rhythm",
    fingeringLabel: "Fingering"
  }
};

export function localizeSong(song, language) {
  const normalized = normalizeLanguage(language);
  if (normalized === "es" || !song) return song;
  return {
    ...song,
    title: song.title === "Canciones de practica" ? "Practice songs" : song.title,
    style: song.style?.startsWith("Repertorio extra:")
      ? "Extra repertoire: choose one and load your GP/MusicXML file in AlphaTab. Correction is based on the technical assignment."
      : song.style
  };
}

export function localizeRepertoireData(blocks, language) {
  const normalized = normalizeLanguage(language);
  if (normalized === "es") return blocks;
  const blockTitles = ["Block 1: Fundamentals", "Block 2: Musical Application", "Block 3: Technical Expansion", "Block 4: Musical Development"];
  const classNames = [
    "Lesson 1 — Open strings, long notes",
    "Lesson 2 — Pulse and quarter notes",
    "Lesson 3 — First notes on the fretboard",
    "Lesson 4 — Eighth notes and basic groove",
    "Lesson 5 — Major scale",
    "Lesson 6 — Major and minor arpeggios",
    "Lesson 7 — First complete song",
    "Lesson 8 — Muting and cleanliness",
    "Lesson 9 — Pentatonic and blues",
    "Lesson 10 — Groove with drums",
    "Lesson 11 — Learning lines by ear",
    "Lesson 12 — Initial final project",
    "Lesson 13 — Octaves and shifts",
    "Lesson 14 — Ghost notes and articulation",
    "Lesson 15 — Natural minor scale",
    "Lesson 16 — Triads over progressions",
    "Lesson 17 — Sixteenth notes and subdivisions",
    "Lesson 18 — Intro slap",
    "Lesson 19 — Basic walking bass",
    "Lesson 20 — Rhythmic reading and mixed figures",
    "Lesson 21 — Building your own lines",
    "Lesson 22 — Advanced final performance"
  ];
  let classIndex = 0;
  return blocks.map((block, index) => ({
    ...block,
    title: blockTitles[index] || block.title,
    items: block.items.map((item) => ({
      ...item,
      className: classNames[classIndex++] || item.className
    }))
  }));
}

const staticBindings = [
  [".language-picker span", "languageLabel"],
  ['#language-select option[value="es"]', "languageSpanish"],
  ['#language-select option[value="en"]', "languageEnglish"],
  [".brand-block .eyebrow", "methodEyebrow"],
  ["#auth-badge", "unauthenticated"],
  ["#sign-out-button", "signOut"],
  ['.view-tab[data-view="student"]', "student"],
  ['.view-tab[data-view="teacher"]', "teacher"],
  [".hero", "heroAria", "aria-label"],
  [".hero .kicker", "heroKicker"],
  [".hero-copy h2", "heroTitle"],
  [".hero-copy > p:not(.kicker)", "heroCopy"],
  ["#current-user-name", "noSession"],
  ["#current-user-role", "chooseUser"],
  ["#current-student-count", "zeroStudents"],
  [".hero-meta > div:nth-child(2) span", "progressServer"],
  [".auth-card strong", "access"],
  ["#auth-message", "authInitial"],
  ["#demo-select-label", "demoSelectLabel"],
  ["#demo-enter-button", "enterDemo"],
  ["#demo-create-label", "demoCreateLabel"],
  ["#demo-student-name", "demoStudentName", "placeholder"],
  ["#demo-create-student-button", "createDemoStudent"],
  ["#auth-name", "fullName", "placeholder"],
  ["#auth-email", "email", "placeholder"],
  ["#auth-password", "password", "placeholder"],
  ["#sign-in-button", "signIn"],
  ["#sign-up-button", "signUp"],
  [".lesson-list[aria-label]", "lessonsAria", "aria-label"],
  [".lesson-list .section-title p", "program"],
  ["#mark-approved", "approveLesson", "title"],
  ["#variant-exercise-button", "generateVariant"],
  ["#reset-variant-button", "original"],
  ["#copy-tab-button", "copyTab"],
  [".staff-panel", "staffAria", "aria-label"],
  [".staff-header strong", "staff"],
  [".staff-header span", "bassClef"],
  ["#play-bass-midi", "bassMidi"],
  ["#play-song-midi", "fullSongMidi"],
  ["#metronome-button", "metronome"],
  ["#download-song-midi", "downloadMidi"],
  [".tool-panel:nth-child(1) .tool-header h3", "recording"],
  ["#recording-state", "ready"],
  ["#record-toggle", "record"],
  ["#analyze-button", "analyzeAi"],
  ["#clear-recording", "clearTake"],
  [".file-picker[for='audio-file-input'] span", "uploadAudio"],
  ["#mic-meter-label", "micLevelNoSignal"],
  ["#take-meta", "takeNone"],
  [".practice-tools .tool-panel:nth-child(1) .helper-text", "recordingHelper"],
  ["#demo-analysis", "simulateDemo"],
  [".practice-tools .tool-panel:nth-child(2) .tool-header h3", "aiFeedback"],
  ["#ai-readiness", "noSubmission"],
  ["#feedback-box", "feedbackEmpty"],
  ["#analysis-detail", "analysisEmpty"],
  ["#send-teacher", "sendTeacher"],
  ["#alphatab-status", "alphaTabLoad"],
  [".file-picker[for='alphatab-file-input'] span", "loadFile"],
  [".alphatab-workflow", "alphaTabWorkflow"],
  [".alphatab-track-picker .tool-header h3", "tracks"],
  ["#alphatab-track-hint", "loadFileForTracks"],
  [".alphatab-library .tool-header h3", "suggestedRepertoire"],
  [".alphatab-library .tool-header span", "useOwnFiles"],
  [".alphatab-panel > .helper-text:not(.alphatab-workflow)", "alphaTabHelper"],
  ["#view-instrument", "electricBass"],
  ["#view-theory", "musicTheory"],
  ["#tuner-toggle", "tuneBass"],
  ["#tuner-status", "tunerPlayString"],
  [".tab-meta > div:nth-child(1) > strong", "rhythmLabel"],
  [".tab-meta > div:nth-child(2) > strong", "fingeringLabel"],
  ["#teacher-view .lesson-list > .section-title p", "inbox"],
  [".teacher-assignment-box > .section-title p", "students"],
  ["#create-student-name", "studentName", "placeholder"],
  ["#create-student-email", "studentEmail", "placeholder"],
  ["#create-student-password", "initialPassword", "placeholder"],
  ["#create-student-button", "createStudent"],
  ["#assign-student-button", "assign"],
  ["#teacher-view .lesson-heading .eyebrow", "teacherReview"],
  ["#submission-title", "noSubmissionSelected"],
  ["#submission-detail", "teacherEmpty"]
];

const headingBindings = [
  ["goal", "Objetivo", "Goal"],
  ["content", "Contenido", "Content"],
  ["development", "Desarrollo", "Development"],
  ["howToPractice", "Como practicar", "How to practice"],
  ["commonMistakes", "Errores comunes", "Common mistakes"],
  ["advanceCriteria", "Criterio de avance", "Advancement criteria"],
  ["exercise", "Ejercicio", "Exercise"],
  ["delivery", "Entrega", "Submission"],
  ["tablature", "Tablatura", "Tablature"]
];

export function normalizeLanguage(language) {
  return SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
}

export function getInitialLanguage() {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (SUPPORTED_LANGUAGES.includes(stored)) return stored;
  } catch {
    // Ignore storage errors; browser language fallback is enough.
  }
  const browserLanguage = navigator.language?.slice(0, 2);
  return SUPPORTED_LANGUAGES.includes(browserLanguage) ? browserLanguage : DEFAULT_LANGUAGE;
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, normalizeLanguage(language));
  } catch {
    // Persistence is optional.
  }
}

export function t(language, key, values = {}) {
  const normalized = normalizeLanguage(language);
  const template = dictionaries[normalized]?.[key] || dictionaries.es[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}

export function translateStaticDom(language, root = document) {
  const normalized = normalizeLanguage(language);
  document.documentElement.lang = normalized;
  for (const [selector, key, attribute] of staticBindings) {
    const element = root.querySelector(selector);
    if (!element) continue;
    const value = t(normalized, key);
    if (attribute) element.setAttribute(attribute, value);
    else element.textContent = value;
  }
  const headings = [...root.querySelectorAll(".info-block h3")];
  for (const [, spanish, english] of headingBindings) {
    const heading = headings.find((element) => element.textContent.trim() === spanish || element.textContent.trim() === english);
    if (!heading) continue;
    const icon = heading.querySelector("svg");
    heading.textContent = "";
    if (icon) heading.append(icon);
    heading.append(` ${normalized === "en" ? english : spanish}`);
  }
}

export function localizeLesson(lesson, index, language) {
  const normalized = normalizeLanguage(language);
  if (normalized === "es") return lesson;
  const title = lessonTitleEn[index] || lesson.title.replace(/^Clase \d+:\s*/, "");
  const details = lessonDetailsEn[index] || {};
  return {
    ...lesson,
    ...details,
    title: t(normalized, "lessonPrefix", { number: index + 1, title }),
    intro: lessonIntrosEn[index] || lesson.intro || "",
    song: localizeSong(lesson.song, normalized)
  };
}
