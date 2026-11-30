const SLOW_FRAME = 0.025; // averaging worse than this (40 fps) switches to low quality

// Watches the gaps between frames and calls onSlow once if the machine can't keep up.
export function createSpeedWatcher(onSlow) {
  let slow = false, time = -2, frames = 0; // the first 2 s are not counted
  return (gap) => {
    if (slow || gap > 0.5) return; // a long gap means the tab was asleep
    time += gap;
    if (time <= 0) return;
    frames++;
    if (time < 3) return;
    if (time / frames > SLOW_FRAME) {
      slow = true;
      onSlow();
    }
    time = 0; frames = 0;
  };
}
