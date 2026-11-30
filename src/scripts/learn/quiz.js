import { NUMBERS } from "./content.js";
import * as pictures from "./pictures.js";

const DONE_AFTER = 2600; // ms to enjoy the right answer before the card closes

// The question card. It shows and speaks a question, and reports when it is answered.
export function createQuiz({ root, settings, speech, sound }) {
  const prompt = root.querySelector(".quiz-prompt");
  const picture = root.querySelector(".quiz-picture");
  const choices = root.querySelector(".quiz-choices");
  const replay = root.querySelector(".quiz-replay");
  let question = null, onDone = null, misses = 0, solved = false, timer = 0;
  let answers = []; // the element for each choice, in the same order

  const speak = (words) => speech.say(words, settings.languages);

  const names = (choice) => settings.languages.map((l) => choice.label[l]).join(", ");

  // a card to press: a picture, or a number
  function card(choice) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.setAttribute("aria-label", names(choice));
    const digits = settings.languages.map((l) => (l === "bn" ? NUMBERS.bnDigits[choice.number] : choice.number)).join(" · ");
    button.innerHTML = choice.number ? pictures.number(choice.number, digits) : choice.html;
    button.addEventListener("click", () => answer(choice, button));
    return button;
  }

  // a place on the drawing to touch
  function spot(choice) {
    const part = choices.querySelector(`[data-part="${choice.part}"]`);
    part.setAttribute("aria-label", names(choice));
    part.addEventListener("click", () => answer(choice, part));
    part.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); answer(choice, part); }
    });
    return part;
  }

  function render() {
    prompt.innerHTML = settings.languages.map((l) => `<span lang="${l}">${question.prompt[l]}</span>`).join("");
    picture.innerHTML = question.picture.join("");
    picture.hidden = !question.picture.length;
    if (question.figure) {
      choices.innerHTML = question.figure;
      answers = question.choices.map(spot);
    } else {
      answers = question.choices.map(card);
      choices.replaceChildren(...answers);
    }
  }

  function answer(choice, element) {
    if (solved || element.getAttribute("aria-disabled") === "true") return;
    if (choice.correct) {
      solved = true;
      element.classList.add("is-right");
      root.classList.add("is-solved");
      sound.cheer();
      speak(question.reward);
      timer = setTimeout(() => {
        const done = onDone, result = { key: question.key, misses };
        close();
        done(result);
      }, DONE_AFTER);
      return;
    }
    misses++;
    element.classList.add("is-wrong");
    element.setAttribute("aria-disabled", "true"); // each wrong answer counts once
    sound.oops();
    speak(choice.miss);
    // after two misses (or when only one answer is left) show which it is
    if (misses >= 2 || question.choices.length - misses === 1) {
      answers[question.choices.findIndex((c) => c.correct)].classList.add("is-hint");
    }
  }

  function close() {
    clearTimeout(timer);
    speech.stop();
    root.hidden = true;
  }

  root.querySelector(".quiz-close").addEventListener("click", () => {
    if (!solved) close(); // a solved card closes itself, and fills the basket
  });
  replay.addEventListener("click", () => speak(question.prompt));
  root.addEventListener("keydown", (e) => { if (e.key === "Escape" && !solved) close(); });

  return {
    get isOpen() { return !root.hidden; },
    // shows `next`; an unfinished question comes back as it was, so it can't be skipped
    open(next, done) {
      if (!question || solved) { question = next(); misses = 0; solved = false; render(); }
      onDone = done;
      root.classList.remove("is-solved");
      root.hidden = false;
      (choices.querySelector("button:not([aria-disabled])") ?? replay).focus({ preventScroll: true });
      speak(question.prompt);
    },
    // forget the waiting question, e.g. after the age or language changes
    clear() { close(); question = null; },
  };
}
