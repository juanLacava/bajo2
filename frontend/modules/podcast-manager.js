import { t, localizeLesson } from "../i18n.js";
import { slugifyFileName } from "./tab-manager.js";
import { 
  playPodcastButton, 
  podcastVoiceSelect, 
  authMessage 
} from "../app-dom.js";

export const PODCAST_VOICE_KEY = "bajo_podcast_voice";

export function buildLessonPodcastScript(lesson, lessonIndex, language) {
  const content = lesson.content.join(", ");
  const practiceSteps = lesson.development.steps.join(" ");
  const commonMistakes = lesson.development.mistakes.join(" ");
  const criteria = lesson.development.criteria.join(" ");
  const songTitle = lesson.song?.songs?.length 
    ? lesson.song.songs.join(", ") 
    : lesson.song?.title || (language === "en" ? "the lesson repertoire" : "el repertorio de la clase");

  if (language === "en") {
    return [
      lesson.intro || `Hello, welcome to lesson ${lessonIndex + 1}: ${lesson.title}. In this episode we will prepare the lesson before playing, so you know what to listen for, what to practice and how to evaluate your progress.`,
      `The main goal is: ${lesson.goal}. On bass, every lesson has a concrete musical function. We are not playing isolated notes just to repeat a tab; we are building time, sound and judgment. Today's theory is based on: ${content}.`,
      `The most important idea is: ${lesson.development.summary} If you can explain this in your own words before playing, your practice will have more direction. The bass works as a reference for pulse and harmony, so even a simple exercise needs each note in the right place, with clear duration and intention.`,
      `The lesson has four moments. First, listen and count. Before playing, mark the pulse with your body or voice. Second, play slowly and control the sound. Third, use tablature as a map, not as autopilot. Fourth, record a short take to check whether the result matches the goal.`,
      `The concrete practice is: ${lesson.exercise} To organize it, follow these steps: ${practiceSteps} Work in short blocks. If something fails, do not repeat the whole piece from the beginning. Isolate the bar or change that is difficult, lower the tempo and integrate it again when it is stable.`,
      `In this lesson you will also use the practice song ${songTitle}. Treat it as a musical lab, not as a song to show off. First play the bass alone. Then use the metronome. Then try the full MIDI or the AlphaTab track if you are working with a Guitar Pro file. The goal is to hold the line without losing the pulse when musical context appears.`,
      `The most common mistakes to watch are: ${commonMistakes} When one of these problems appears, do not hide it by playing louder or faster. The correction is usually to slow down, listen to each note's duration and relax the hand.`,
      `To approve the lesson, use this criterion: ${criteria} The expected assignment is: ${lesson.delivery} A good take does not need to be perfect, but it must show control. If time falls apart, notes blur or the form is unclear, repeat it slower.`,
      `Lesson closing: before recording, do one test round counting out loud. Then record a complete take without stopping. When listening back, ask three things: is the tempo steady, is the sound clean, and is the musical intention clear. If the answer is yes, you are ready to move on.`
    ].join("\n\n");
  }

  return [
    lesson.intro || `Hola, bienvenida o bienvenido a la clase ${lessonIndex + 1}: ${lesson.title}. En este episodio vamos a preparar la leccion antes de tocar, para que sepas que escuchar, que practicar y como evaluar tu avance.`,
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

export function getSpeechVoices() {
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

export function scorePodcastVoice(voice) {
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

export function selectPodcastVoice(voices, language) {
  const selectedVoiceURI = window.localStorage?.getItem(PODCAST_VOICE_KEY);
  if (selectedVoiceURI) {
    const selectedVoice = voices.find((voice) => voice.voiceURI === selectedVoiceURI);
    if (selectedVoice) return selectedVoice;
  }
  if (language === "en") {
    return voices
      .filter((voice) => String(voice.lang || "").toLowerCase().startsWith("en"))
      .sort((a, b) => Number(Boolean(b.localService)) - Number(Boolean(a.localService)))[0] || null;
  }
  return voices
    .filter((voice) => String(voice.lang || "").toLowerCase().startsWith("es"))
    .sort((a, b) => scorePodcastVoice(b) - scorePodcastVoice(a))[0] || null;
}

export async function renderPodcastVoiceOptions(language) {
  if (!podcastVoiceSelect || !window.speechSynthesis) return;
  const voices = await getSpeechVoices();
  const matchingVoices = voices
    .filter((voice) => String(voice.lang || "").toLowerCase().startsWith(language))
    .sort((a, b) => language === "es" ? scorePodcastVoice(b) - scorePodcastVoice(a) : Number(Boolean(b.localService)) - Number(Boolean(a.localService)));
  
  if (!matchingVoices.length) {
    podcastVoiceSelect.innerHTML = `<option value="">${t(language, "browserVoice")}</option>`;
    podcastVoiceSelect.disabled = true;
    return;
  }
  const selectedVoice = selectPodcastVoice(matchingVoices, language);
  podcastVoiceSelect.disabled = false;
  podcastVoiceSelect.innerHTML = matchingVoices.map((voice) => {
    const label = `${voice.name} (${voice.lang})${String(voice.lang).toLowerCase() === "es-es" ? " - España" : ""}`;
    return `<option value="${escapeHtml(voice.voiceURI)}">${escapeHtml(label)}</option>`;
  }).join("");
  if (selectedVoice) podcastVoiceSelect.value = selectedVoice.voiceURI;
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function stopLessonPodcast(language) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  if (playPodcastButton) playPodcastButton.textContent = t(language, "browserVoice");
}

export async function playLessonPodcast(lessons, currentLesson, language) {
  if (!window.speechSynthesis) {
    authMessage.textContent = "Tu navegador no soporta lectura de voz.";
    return;
  }
  if (speechSynthesis.speaking) {
    stopLessonPodcast(language);
    return;
  }
  const lesson = localizeLesson(lessons[currentLesson], currentLesson, language);
  const utterance = new SpeechSynthesisUtterance(buildLessonPodcastScript(lesson, currentLesson, language));
  const podcastVoice = selectPodcastVoice(await getSpeechVoices(), language);
  if (podcastVoice) utterance.voice = podcastVoice;
  utterance.lang = language === "en" ? "en-US" : "es-AR";
  utterance.rate = 0.9;
  utterance.pitch = 1.04;
  utterance.volume = 0.96;
  utterance.onend = () => {
    if (playPodcastButton) playPodcastButton.textContent = t(language, "browserVoice");
  };
  utterance.onerror = () => {
    if (playPodcastButton) playPodcastButton.textContent = t(language, "browserVoice");
  };
  if (playPodcastButton) playPodcastButton.textContent = t(language, "stop");
  window.speechSynthesis.speak(utterance);
}

export function downloadPodcastScript(lessons, currentLesson, language) {
  const lesson = localizeLesson(lessons[currentLesson], currentLesson, language);
  const script = buildLessonPodcastScript(lesson, currentLesson, language);
  const notebookPrompt = language === "en"
    ? [
        "Instructions for NotebookLM:",
        "Generate audio in English, with a clear teacher tone for beginner/intermediate electric bass students.",
        "Keep the explanation practical, natural and around 5 minutes if the tool allows that format.",
        "",
        "Lesson script source:",
        script
      ].join("\n")
    : [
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
  link.download = `${String(currentLesson + 1).padStart(2, "0")}-${language === "en" ? "notebooklm-script" : "guion-notebooklm"}-${slugifyFileName(lesson.title)}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}
