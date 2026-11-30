// The loading screen stays up until the koi images are in and the first frame is drawn.
export function createLoader({ loader, bar, percent }) {
  const shownAt = performance.now();
  function progress(share) {
    bar.style.transform = `scaleX(${share})`;
    percent.textContent = `${Math.round(share * 100)}%`;
  }
  let revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    progress(1);
    // show it for at least 0.7 s so it never just flickers
    setTimeout(() => {
      loader.classList.add("is-done");
      setTimeout(() => loader.remove(), 700);
    }, Math.max(250, 700 - (performance.now() - shownAt)));
  }
  setTimeout(reveal, 15000); // never trap the visitor if something stalls

  return { progress, reveal };
}
