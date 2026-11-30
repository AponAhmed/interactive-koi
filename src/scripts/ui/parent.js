import { SAY } from "../learn/content.js";
import { TOPICS } from "../learn/questions.js";
import { renderReport } from "./report.js";

const HOLD = 2000; // ms the button must be held, so small children don't wander in

// each alphabet gets its own switch
const SWITCHES = TOPICS.flatMap(({ id, name }) => (id === "letter"
  ? [{ id: "letter:en", name: "English letters", script: "en" }, { id: "letter:bn", name: "Bangla letters", script: "bn" }]
  : [{ id, name }]));
const NUMERIC = ["age", "bottle", "choices"];

// The parents' settings: opened by holding the gear button.
export function initParentPanel({ button, tip, panel, settings, speech, progress }) {
  let timer = 0, tipTimer = 0;
  const form = panel.querySelector("form");
  const topics = panel.querySelector("[data-topics]");
  const report = panel.querySelector("[data-report]");
  const solved = panel.querySelector("[data-solved]");
  const voiceNote = panel.querySelector("[data-voice-note]");

  topics.innerHTML = SWITCHES.map((s) =>
    `<label class="switch"><input type="checkbox" name="topic" value="${s.id}"> ${s.name}</label>`).join("");

  // the voices installed for each language; the list can arrive late
  function listVoices() {
    for (const [lang, key] of [["en", "voiceEn"], ["bn", "voiceBn"]]) {
      const select = form.elements[key], found = speech.voices(lang);
      select.replaceChildren(new Option(found.length ? "Automatic" : "None on this device", ""),
        ...found.map((v) => new Option(`${v.name} (${v.lang})`, v.name)));
      select.value = found.some((v) => v.name === settings[key]) ? settings[key] : "";
      select.disabled = !found.length;
    }
  }

  function show() {
    form.elements.learning.checked = settings.learning;
    for (const name of ["age", "lang", "bottle", "choices", "rate"]) form.elements[name].value = String(settings[name]);
    for (const box of form.querySelectorAll("input[name=topic]")) {
      const script = SWITCHES.find((s) => s.id === box.value).script;
      const unused = !!script && !settings.languages.includes(script); // that language is off
      box.disabled = unused;
      box.checked = !unused && !settings.off.includes(box.value);
    }
    listVoices();
    solved.textContent = progress.solved;
    voiceNote.hidden = speech.has("bn") || settings.lang === "en";
    renderReport(report, { settings, progress });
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
    if (name === "topic") {
      const others = settings.off.filter((id) => id !== value);
      settings.set("off", checked ? others : [...others, value]);
    } else if (name === "learning") {
      settings.set(name, checked);
    } else {
      settings.set(name, NUMERIC.includes(name) ? Number(value) : value);
    }
    show();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  panel.querySelector("[data-test-voice]").addEventListener("click", () => speech.say(SAY.hello(), settings.languages));
  panel.querySelector("[data-reset]").addEventListener("click", () => {
    if (!window.confirm("Forget everything that has been learned?")) return;
    progress.reset();
    show();
  });
  panel.querySelector(".panel-close").addEventListener("click", close);
  panel.addEventListener("click", (e) => { if (e.target === panel) close(); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  speech.onVoices(() => { if (!panel.hidden) show(); });
}
