export function initSoundButton(button, sound) {
  button.addEventListener("click", () => {
    const on = sound.toggle();
    button.setAttribute("aria-pressed", String(on));
    button.title = on ? "Turn sound off" : "Turn sound on";
  });
}

export function initFullscreenButton(fullBtn) {
  // The button stays hidden where the browser can't do it (iPhone Safari, for one).
  const root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  const leave = document.exitFullscreen || document.webkitExitFullscreen;
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function toggleFull() {
    // older Safari returns nothing here instead of a promise
    Promise.resolve(isFull() ? leave.call(document) : enter.call(root))
      .catch((err) => console.warn("Full screen failed:", err));
  }
  // an installed app that opens full screen has nothing for the button to do
  const alreadyFull = window.matchMedia("(display-mode: fullscreen)").matches && !isFull();
  if (!alreadyFull && enter && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    fullBtn.hidden = false;
    fullBtn.addEventListener("click", toggleFull);
    document.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() === "f" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFull();
    });
    // also fires when the visitor leaves with Esc
    const sync = () => {
      const full = isFull(), label = full ? "Exit full screen" : "Full screen";
      fullBtn.classList.toggle("is-full", full);
      fullBtn.setAttribute("aria-label", label);
      fullBtn.title = `${label} (F)`;
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
  }
}
