import { createBasket } from "./basket.js";
import { createProgress } from "./progress.js";
import { createQuiz } from "./quiz.js";
import { makeQuestion } from "./questions.js";
import { createTask } from "./task.js";
import { SAY } from "./content.js";

const ASK_AFTER = 3500; // ms after the last handful, so the koi can be watched eating it

// The learning loop: feeding empties the basket, a right answer fills it again.
export function createLessons({ basketButton, quizRoot, taskBanner, settings, speech, sound, onSolved }) {
  const basket = createBasket(basketButton, () => settings.basket);
  const progress = createProgress();
  const quiz = createQuiz({ root: quizRoot, settings, speech, sound });
  let timer = 0;

  function reward(key, misses) {
    progress.answered(key, misses);
    basket.fill();
    onSolved();
  }
  const task = createTask({ banner: taskBanner, settings, speech, sound, onDone: (key) => reward(key, 0) });

  function ask() {
    clearTimeout(timer);
    if (quiz.isOpen || task.isActive) return;
    quiz.open(
      () => {
        const { age, languages, off, choices } = settings;
        const q = makeQuestion({ age, languages, off, choices, last: progress.last, weightOf: progress.weightOf });
        progress.asked(q.key);
        return q;
      },
      ({ key, misses }) => reward(key, misses),
      task.start,
    );
  }

  basketButton.addEventListener("click", () => {
    if (task.isActive) task.remind();
    else if (basket.left) speech.say(SAY.foodLeft(basket.left), settings.languages);
    else ask();
  });
  basketButton.hidden = !settings.learning;
  // settings that change which question should be asked
  const RESTART = ["learning", "age", "lang", "off", "choices"];
  settings.onChange((key) => {
    if (key === "basket") basket.resize();
    if (!RESTART.includes(key)) return;
    clearTimeout(timer);
    basketButton.hidden = !settings.learning;
    quiz.clear();
    task.cancel();
  });

  return {
    progress,
    // with the game on and the basket empty, the koi have nothing to look forward to
    get hungry() { return settings.learning && basket.left === 0; },
    // Called for a tap on open water. Returns how many pellets to drop:
    // undefined for the usual handful (learning off), 0 when the basket is empty.
    takeFood() {
      if (!settings.learning) return undefined;
      if (task.isActive) return task.feed(); // these handfuls are for counting
      const n = basket.take();
      if (!n) ask();
      else if (!basket.left) timer = setTimeout(ask, ASK_AFTER);
      return n;
    },
  };
}
