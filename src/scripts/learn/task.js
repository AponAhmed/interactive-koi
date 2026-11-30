import { SAY } from "./content.js";

const HANDFUL = 3;      // pellets per counted tap
const DONE_AFTER = 3000; // ms to enjoy finishing before the reward

// A task done in the pond: "Feed the koi three times". A banner shows how far along it is,
// and each handful is counted aloud.
export function createTask({ banner, settings, speech, sound, onDone }) {
  const prompt = banner.querySelector(".task-prompt");
  const dots = banner.querySelector(".task-count");
  let question = null, count = 0, timer = 0;

  const speak = (words) => speech.say(words, settings.languages);

  function cancel() {
    clearTimeout(timer);
    question = null;
    banner.hidden = true;
  }

  return {
    get isActive() { return !!question; },
    cancel,
    remind() { if (question && count < question.task.times) speak(question.prompt); },
    start(next) {
      question = next;
      count = 0;
      prompt.innerHTML = settings.languages.map((l) => `<span lang="${l}">${question.prompt[l]}</span>`).join("");
      dots.innerHTML = "<i></i>".repeat(question.task.times);
      banner.hidden = false;
      speak(question.prompt);
    },
    // a tap on the water during the task; returns how many pellets to drop
    feed() {
      const { times } = question.task;
      if (count >= times) return 0; // that's enough
      dots.children[count++].classList.add("is-done");
      if (count < times) {
        speak(SAY.counted(count));
      } else {
        sound.cheer();
        speak(SAY.fedAll(times));
        const { key } = question;
        timer = setTimeout(() => { cancel(); onDone(key); }, DONE_AFTER);
      }
      return HANDFUL;
    },
  };
}
