// Averaging worse than this (28 fps) switches to low quality. Phones saving power run at
// 30 fps on purpose, and must not lose sharpness for it.
const SLOW_FRAME = 0.036;

// Watches the gaps between frames and calls onSlow once if the machine can't keep up.
// `meant` is the gap that was aimed for, in seconds.
export function createSpeedWatcher(onSlow) {
  let slow = false, time = -2, frames = 0; // the first 2 s are not counted
  return (gap, meant = 0) => {
    if (slow || gap > 0.5) return; // a long gap means the tab was asleep
    time += gap;
    if (time <= 0) return;
    frames++;
    if (time < 3) return;
    if (time / frames > Math.max(SLOW_FRAME, meant * 1.35)) {
      slow = true;
      onSlow();
    }
    time = 0; frames = 0;
  };
}
