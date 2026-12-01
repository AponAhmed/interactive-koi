// A press on a hyacinth drags it, and on a koi or turtle scares it. Anywhere else counts as open
// water, except that a stone or grass there can be dragged: pressing without moving still feeds.
// `getPond` returns the pond once it is ready.
const SLACK = 8; // pixels a finger may wander and still count as a tap

export function initInput({ element: pondEl, hint, sound, getPond, onWater }) {
  const held = new Map(); // pointer id -> what it is holding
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
    const hold = (thing, tap) => {
      held.set(e.pointerId, { thing, tap, x, y, time: e.timeStamp });
      pondEl.setPointerCapture(e.pointerId);
    };
    const plant = pond.grab(x, y);
    if (plant) {
      hold(plant, false);
      pondEl.style.cursor = "grabbing";
      sound.pick();
      return;
    }
    const hit = pond.scare(x, y);
    if (hit === "koi") sound.fishTap();
    else if (hit) sound.flee();
    else {
      const rooted = pond.grabBed(x, y);
      if (rooted) hold(rooted, true); // a tap or a drag: not known yet
      else onWater(x, y);
    }
  });
  pondEl.addEventListener("pointermove", (e) => {
    const [x, y] = spot(e), drag = held.get(e.pointerId);
    if (drag) {
      if (drag.tap) {
        if (Math.hypot(x - drag.x, y - drag.y) < SLACK) return;
        drag.tap = false; // it has moved: a drag after all
        pondEl.style.cursor = "grabbing";
        sound.pick();
      }
      getPond()?.drag(drag.thing, x, y);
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
    getPond()?.release(drag.thing);
    pondEl.style.cursor = "";
    if (!drag.tap) sound.place();
    else if (e.type === "pointerup") onWater(drag.x, drag.y);
  }
  pondEl.addEventListener("pointerup", drop);
  pondEl.addEventListener("pointercancel", drop);
  pondEl.addEventListener("lostpointercapture", drop);
}
