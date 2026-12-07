import { SAY } from "../learn/content.js";
import { VOICES } from "../audio/clips.js";
import { TOPICS } from "../learn/questions.js";
import { renderReport } from "./report.js";
import { ELEMENTS, wantedCounts, wantedSizes } from "../pond/elements.js";

const HOLD = 2000; // ms the button must be held, so small children don't wander in

// each alphabet gets its own switch
const SWITCHES = TOPICS.flatMap(({ id, name }) => (id === "letter"
  ? [{ id: "letter:en", name: "English letters", script: "en" }, { id: "letter:bn", name: "Bangla letters", script: "bn" }]
  : [{ id, name }]));
const NUMERIC = ["age", "bottle", "choices", "every"];
const SIZE_NAMES = { small: "Small", normal: "Normal", large: "Large" };

// The parents' settings: opened by holding the gear button.
export function initParentPanel({ button, tip, panel, settings, speech, progress, growth }) {
  let timer = 0, tipTimer = 0;
  const form = panel.querySelector("form");
  const topics = panel.querySelector("[data-topics]");
  const report = panel.querySelector("[data-report]");
  const solved = panel.querySelector("[data-solved]");
  const voiceNote = panel.querySelector("[data-voice-note]");

  topics.innerHTML = SWITCHES.map((s) =>
    `<label class="switch"><input type="checkbox" name="topic" value="${s.id}"> ${s.name}</label>`).join("");

  // one row for each kind of thing in the pond: how many, and how big
  const grown = panel.querySelector("[data-growth]");
  const options = (list) => list.map(([value, text]) => `<option value="${value}">${text}</option>`).join("");
  panel.querySelector("[data-elements]").innerHTML = ELEMENTS.map(({ id, name, min, max }) => {
    const amounts = max === 1 ? [[0, "Hidden"], [1, "Shown"]]
      : Array.from({ length: max - min + 1 }, (_, i) => [min + i, min + i || "None"]);
    return `<div class="element"><span>${name}</span>
      <select name="count:${id}" aria-label="${name}: how many">${options(amounts)}</select>
      <select name="size:${id}" aria-label="${name}: size">${options(Object.entries(SIZE_NAMES))}</select></div>`;
  }).join("");

  function showPond() {
    const counts = wantedCounts(settings.counts), sizes = wantedSizes(settings.sizes), auto = settings.pondMode === "auto";
    for (const { id } of ELEMENTS) {
      form.elements["count:" + id].value = String(counts[id]);
      form.elements["size:" + id].value = sizes[id];
    }
    for (const part of panel.querySelectorAll("[data-auto]")) part.hidden = !auto;
    if (!auto) return;
    const { here, total, next, after } = growth.status();
    const name = next && ELEMENTS.find((e) => e.id === next).name;
    grown.textContent = !settings.learning ? "Turn on the learning game: new things arrive as questions are answered."
      : next ? `${here} of ${total} new things have arrived. Next: ${name}, after ${after} more right ${after === 1 ? "answer" : "answers"}.`
        : "Everything has arrived.";
  }

  // under each section's title, what is chosen in it
  function showSummaries() {
    const say = (id, text) => { panel.querySelector(`[data-sum="${id}"]`).textContent = text; };
    const counts = wantedCounts(settings.counts);
    const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
    if (settings.pondMode === "auto") {
      const { here, total } = growth.status();
      say("pond", `Auto · ${here} of ${total} arrived`);
    } else {
      say("pond", `${counts.koi} koi · ${many(counts.turtles, "turtle", "turtles")}`);
    }
    const boxes = [...form.querySelectorAll("input[name=topic]:not(:disabled)")], on = boxes.filter((b) => b.checked).length;
    say("topics", on === boxes.length ? "All on" : `${on} of ${boxes.length} on`);
    say("level", `${settings.choices ? `${settings.choices} choices` : "Choices by age"} · ${settings.bottle} pellets`);
    say("voice", settings.rate === "slow" ? "Slow speed" : "Normal speed");
    say("learned", many(progress.solved, "question answered", "questions answered"));
  }

  // the recorded voices, then those installed on the device; the device's list can arrive late
  function listVoices() {
    for (const [lang, key] of [["en", "voiceEn"], ["bn", "voiceBn"]]) {
      const select = form.elements[key];
      const group = (label, choices) => {
        const box = document.createElement("optgroup");
        box.label = label;
        box.append(...choices);
        return box;
      };
      const recorded = VOICES.filter((v) => v.lang === lang)
        .map((v, i) => new Option(v.name, i ? "clip:" + v.id : ""));
      const device = speech.voices(lang).map((v) => new Option(`${v.name} (${v.lang})`, v.name));
      select.replaceChildren(group("Recorded", recorded), group("This device", [new Option("Automatic", "device"), ...device]));
      select.value = settings[key];
      if (select.selectedIndex < 0) select.value = "";
    }
  }

  function show() {
    form.elements.learning.checked = settings.learning;
    showPond();
    for (const name of ["age", "lang", "bottle", "choices", "rate", "pondMode", "every", "power"]) form.elements[name].value = String(settings[name]);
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
    showSummaries();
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
    } else if (name.includes(":")) { // how many, or how big, one kind of thing is
      const [what, id] = name.split(":"), key = what === "count" ? "counts" : "sizes";
      settings.set(key, { ...settings[key], [id]: what === "count" ? Number(value) : value });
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
  panel.querySelector("[data-regrow]").addEventListener("click", () => {
    if (!window.confirm("Start again with an almost empty pond?")) return;
    growth.restart();
    settings.set("pondMode", "auto"); // tells the pond to show the change
    show();
  });
  // a section that opens is brought into view
  for (const section of panel.querySelectorAll("details")) {
    section.addEventListener("toggle", () => {
      if (section.open) setTimeout(() => section.scrollIntoView({ block: "nearest", behavior: "smooth" }), 320);
    });
  }
  panel.querySelector(".panel-close").addEventListener("click", close);
  panel.addEventListener("click", (e) => { if (e.target === panel) close(); });
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  speech.onVoices(() => { if (!panel.hidden) show(); });
}
