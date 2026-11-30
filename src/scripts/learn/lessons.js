import { createBasket } from "./basket.js";
import { createProgress } from "./progress.js";
import { createQuiz } from "./quiz.js";
import { makeQuestion } from "./questions.js";
import { SAY } from "./content.js";

const ASK_AFTER = 3500; // ms after the last handful, so the koi can be watched eating it

// The learning loop: feeding empties the basket, a right answer fills it again.
export function createLessons({ basketButton, quizRoot, settings, speech, sound, onSolved }) {
  const basket = createBasket(basketButton);
  const progress = createProgress();
  const quiz = createQuiz({ root: quizRoot, settings, speech, sound });
  let timer = 0;

  function ask() {
    clearTimeout(timer);
    if (quiz.isOpen) return;
    quiz.open(
      () => {
        const q = makeQuestion({ age: settings.age, last: progress.last, weightOf: progress.weightOf });
        progress.asked(q.key);
        return q;
      },
      ({ key, misses }) => {
        progress.answered(key, misses);
        basket.fill();
        onSolved();
      },
    );
  }

  basketButton.addEventListener("click", () => {
    if (basket.left) speech.say(SAY.foodLeft(basket.left), settings.languages);
    else ask();
  });
  basketButton.hidden = !settings.learning;
  settings.onChange((key) => {
    clearTimeout(timer);
    basketButton.hidden = !settings.learning;
    if (key !== "learning") quiz.clear();
  });

  return {
    progress,
    // with the game on and the basket empty, the koi have nothing to look forward to
    get hungry() { return settings.learning && basket.left === 0; },
    // Called for a tap on open water. Returns how many pellets to drop:
    // undefined for the usual handful (learning off), 0 when the basket is empty.
    takeFood() {
      if (!settings.learning) return undefined;
      const n = basket.take();
      if (!n) ask();
      else if (!basket.left) timer = setTimeout(ask, ASK_AFTER);
      return n;
    },
  };
}
