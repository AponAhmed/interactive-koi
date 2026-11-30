import { SAY } from "../learn/content.js";

const HOLD = 2000; // ms the button must be held, so small children don't wander in

// The parents' settings: opened by holding the gear button.
export function initParentPanel({ button, tip, panel, settings, speech, progress }) {
  let timer = 0, tipTimer = 0;
  const form = panel.querySelector("form");
  const solved = panel.querySelector("[data-solved]");
  const voiceNote = panel.querySelector("[data-voice-note]");

  function show() {
    const age = form.elements.age, lang = form.elements.lang;
    form.elements.learning.checked = settings.learning;
    age.value = String(settings.age);
    lang.value = settings.lang;
    solved.textContent = progress.solved;
    voiceNote.hidden = speech.has("bn") || settings.lang === "en";
  }
  function open() {
    tip.hidden = true;
    show();
    panel.hidden = false;
    panel.querySelector(".panel-close").focus({ preventScroll: true });
  }
  const close = () => { panel.hidden = true; speech.stop(); };

  function press() {
    if (timer) return;
    button.classList.add("is-holding");
    timer = setTimeout(() => { release(); open(); }, HOLD);
  }
  function release() {
    clearTimeout(timer);
    timer = 0;
    button.classList.remove("is-holding");
  }
  // let go too soon: say what to do
  function lift() {
    if (!timer) return;
    release();
    tip.hidden = false;
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => { tip.hidden = true; }, 2500);
  }

  button.style.setProperty("--hold", `${HOLD}ms`);
  button.addEventListener("pointerdown", (e) => { if (e.button === 0) press(); });
  button.addEventListener("pointerup", lift);
  button.addEventListener("pointerleave", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("contextmenu", (e) => e.preventDefault()); // long press on phones
  button.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); press(); } });
  button.addEventListener("keyup", (e) => { if (e.key === "Enter" || e.key === " ") lift(); });

  form.addEventListener("change", (e) => {
    const { name, value, checked } = e.target;
    settings.set(name, name === "learning" ? checked : name === "age" ? Number(value) : value);
    show();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  panel.querySelector("[data-test-voice]").addEventListener("click", () => speech.say(SAY.hello(), settings.languages));
  panel.querySelector("[data-reset]").addEventListener("click", () => { progress.reset(); show(); });
  panel.querySelector(".panel-close").addEventListener("click", close);
  panel.addEventListener("click", (e) => { if (e.target === panel) close(); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}
