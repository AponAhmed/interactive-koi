import { TOPICS, itemsFor } from "../learn/questions.js";

// "What has been learned", for the parents: one line per topic.
export function renderReport(box, { settings, progress }) {
  const rows = TOPICS.flatMap(({ id, name }) => {
    if (id !== "letter") return [{ name, items: itemsFor(id, settings.age) }];
    return settings.languages.map((script) => ({
      name: script === "en" ? "English letters" : "Bangla letters",
      items: itemsFor("letter", settings.age, [script]),
    }));
  });

  box.replaceChildren(...rows.map(({ name, items }) => {
    const known = items.filter((i) => progress.status(i.key) === "learned").length;
    const practise = items.filter((i) => progress.status(i.key) === "practise").map((i) => i.name);
    const row = document.createElement("li");
    row.innerHTML = `<div class="report-line"><span></span><span>${known} of ${items.length}</span></div>
      <progress max="${items.length}" value="${known}"></progress>`;
    row.querySelector("span").textContent = name;
    row.querySelector("progress").setAttribute("aria-label", `${name}: ${known} of ${items.length} learned`);
    if (practise.length) {
      const note = document.createElement("p");
      note.className = "report-practise";
      note.textContent = "Practise: " + practise.join(", ");
      row.append(note);
    }
    return row;
  }));
}
