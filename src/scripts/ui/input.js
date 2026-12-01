// A press on a hyacinth drags it, on a koi scares it, anywhere else counts as open water.
// `getPond` returns the pond once it is ready.
export function initInput({ element: pondEl, hint, sound, getPond, onWater }) {
  const held = new Map(); // pointer id -> the plant it is dragging
  const spot = (e) => {
    const r = pondEl.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  pondEl.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || e.button !== 0) return;
    sound.unlock();
    hint.classList.add("is-done");
    const [x, y] = spot(e);
    const pond = getPond();
    if (!pond) return; // still loading
    const plant = pond.grab(x, y);
    if (plant) {
      held.set(e.pointerId, { plant, x, y, time: e.timeStamp });
      pondEl.setPointerCapture(e.pointerId);
      pondEl.style.cursor = "grabbing";
      sound.pick();
    } else {
      const hit = pond.scare(x, y);
      if (hit === "koi") sound.fishTap();
      else if (hit) sound.flee();
      else onWater(x, y);
    }
  });
  pondEl.addEventListener("pointermove", (e) => {
    const [x, y] = spot(e), drag = held.get(e.pointerId);
    if (drag) {
      getPond()?.drag(drag.plant, x, y);
      const dt = Math.max(8, e.timeStamp - drag.time) / 1000;
      sound.swish(Math.hypot(x - drag.x, y - drag.y) / dt);
      Object.assign(drag, { x, y, time: e.timeStamp });
    } else if (e.pointerType === "mouse") {
      const what = e.target.closest("button") ? "" : getPond()?.under(x, y);
      pondEl.style.cursor = what === "plant" ? "grab" : what === "fish" ? "pointer" : "";
    }
  });
  function drop(e) {
    sound.unlock(); // some phones only allow audio once the finger lifts
    const drag = held.get(e.pointerId);
    if (!drag) return;
    held.delete(e.pointerId);
    getPond()?.release(drag.plant);
    pondEl.style.cursor = "";
    sound.place();
  }
  pondEl.addEventListener("pointerup", drop);
  pondEl.addEventListener("pointercancel", drop);
  pondEl.addEventListener("lostpointercapture", drop);
}
