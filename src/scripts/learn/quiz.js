import { NUMBERS } from "./content.js";
import * as pictures from "./pictures.js";
import { paintArt } from "./painted.js";
import { TOPICS } from "./questions.js";

const DONE_AFTER = 2600; // ms to enjoy the right answer before the card closes

// The question card. It shows and speaks a question, and reports when it is answered.
export function createQuiz({ root, settings, speech, sound }) {
  const topic = root.querySelector(".quiz-topic");
  const prompt = root.querySelector(".quiz-prompt");
  const picture = root.querySelector(".quiz-picture");
  const choices = root.querySelector(".quiz-choices");
  const replay = root.querySelector(".quiz-replay");
  let question = null, onDone = null, onTask = null, misses = 0, solved = false, timer = 0;
  let answers = []; // the element for each choice, in the same order

  // letter questions are in their own alphabet's language, whatever the setting
  const languages = () => question.languages ?? settings.languages;
  const speak = (words) => speech.say(words, languages());

  const names = (choice) => languages().map((l) => choice.label[l]).join(", ");

  // a card to press: a picture, or a number
  function card(choice) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.setAttribute("aria-label", names(choice));
    const digits = settings.languages.map((l) => (l === "bn" ? NUMBERS.bnDigits[choice.number] : choice.number)).join(" · ");
    button.innerHTML = choice.number ? pictures.number(choice.number, digits, !choice.plain) : choice.html;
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

  // a ring of stars flying out of the right answer
  function celebrate(element) {
    const box = element.getBoundingClientRect(), burst = document.createElement("div");
    burst.className = "burst";
    burst.style.left = `${box.x + box.width / 2}px`;
    burst.style.top = `${box.y + box.height / 2}px`;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, far = 90 + (i % 3) * 45;
      const star = document.createElement("i");
      star.style.cssText = `--x: ${Math.cos(a) * far}px; --y: ${Math.sin(a) * far}px; --c: ${["#FFD21F", "#FF7EB3", "#6FE0FF", "#8BE36B"][i % 4]}`;
      burst.append(star);
    }
    document.body.append(burst);
    setTimeout(() => burst.remove(), 1100);
  }

  function render() {
    const about = TOPICS.find((t) => t.id === question.topic);
    topic.innerHTML = pictures.emoji(about.icon) + `<span>${about.name}</span>`;
    // "listen and find" only works if it can be heard; otherwise write the whole question
    const heard = languages().some((l) => speech.hears(l));
    const words = (heard && question.shown) || question.prompt;
    prompt.innerHTML = languages().map((l) => `<span lang="${l}">${words[l]}</span>`).join("");
    picture.innerHTML = question.picture.join("");
    picture.hidden = !question.picture.length;
    if (question.figure) {
      choices.innerHTML = question.figure;
      answers = question.choices.map(spot);
    } else {
      answers = question.choices.map(card);
      choices.replaceChildren(...answers);
    }
    paintArt(root);
  }

  function answer(choice, element) {
    if (solved || element.getAttribute("aria-disabled") === "true") return;
    if (choice.start) { // a task to do in the pond: close the card and begin
      solved = true;
      const begin = onTask, task = question;
      close();
      begin(task);
      return;
    }
    if (choice.correct) {
      solved = true;
      element.classList.add("is-right");
      celebrate(element);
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
    if (!solved) close(); // a solved card closes itself, and fills the bottle
  });
  replay.addEventListener("click", () => speak(question.prompt));
  root.addEventListener("keydown", (e) => { if (e.key === "Escape" && !solved) close(); });

  return {
    get isOpen() { return !root.hidden; },
    // shows `next`; an unfinished question comes back as it was, so it can't be skipped
    open(next, done, task) {
      if (!question || solved) { question = next(); misses = 0; solved = false; render(); }
      onDone = done;
      onTask = task;
      root.classList.remove("is-solved");
      root.hidden = false;
      (choices.querySelector("button:not([aria-disabled])") ?? replay).focus({ preventScroll: true });
      speak(question.prompt);
    },
    // forget the waiting question, e.g. after the age or language changes
    clear() { close(); question = null; },
  };
}
