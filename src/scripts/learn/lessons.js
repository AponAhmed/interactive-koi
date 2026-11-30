import { createBottle } from "./bottle.js";
import { createProgress } from "./progress.js";
import { createQuiz } from "./quiz.js";
import { makeQuestion } from "./questions.js";
import { createTask } from "./task.js";
import { SAY } from "./content.js";

const ASK_AFTER = 3500; // ms after the last handful, so the koi can be watched eating it

// The learning loop: feeding empties the bottle, a right answer fills it again.
export function createLessons({ bottleButton, quizRoot, taskBanner, settings, speech, sound, onSolved }) {
  const bottle = createBottle(bottleButton, () => settings.bottle);
  const progress = createProgress();
  const quiz = createQuiz({ root: quizRoot, settings, speech, sound });
  let timer = 0;

  function reward(key, misses) {
    progress.answered(key, misses);
    bottle.fill();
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

  bottleButton.addEventListener("click", () => {
    if (task.isActive) task.remind();
    else if (bottle.left) speech.say(SAY.foodLeft(bottle.left), settings.languages);
    else ask();
  });
  bottleButton.hidden = !settings.learning;
  // settings that change which question should be asked
  const RESTART = ["learning", "age", "lang", "off", "choices"];
  settings.onChange((key) => {
    if (key === "bottle") bottle.resize();
    if (!RESTART.includes(key)) return;
    clearTimeout(timer);
    bottleButton.hidden = !settings.learning;
    quiz.clear();
    task.cancel();
  });

  return {
    progress,
    // with the game on and the bottle empty, the koi have nothing to look forward to
    get hungry() { return settings.learning && bottle.left === 0; },
    // Called for a tap on open water. Returns how many pellets to drop:
    // undefined for the usual handful (learning off), 0 when the bottle is empty.
    takeFood() {
      if (!settings.learning) return undefined;
      if (task.isActive) return task.feed(); // these handfuls are for counting
      const n = bottle.take();
      if (!n) ask();
      else if (!bottle.left) timer = setTimeout(ask, ASK_AFTER);
      return n;
    },
  };
}
