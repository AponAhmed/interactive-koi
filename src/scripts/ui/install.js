// Offers to install the pond as an app. Browsers rarely ask on their own, so the page does:
// a card on the first visit, and a button that stays in the top corner.
//
// Chrome, Edge and Android announce that installing is possible with `beforeinstallprompt`.
// iPhones and iPads never do, so there the card explains how to do it by hand.
const DISMISSED = "koi:install-dismissed";
const ASK_AFTER = 2500; // ms, so the pond is on screen first

// storage can be blocked (private windows), and that must not break the page
const remember = () => { try { localStorage.setItem(DISMISSED, "1"); } catch {} };
const dismissed = () => { try { return localStorage.getItem(DISMISSED) === "1"; } catch { return false; } };

export function initInstall({ button, card, text, accept, dismiss }) {
  const installed = window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches
    || navigator.standalone === true;
  if (installed) return;

  const apple = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); // iPad posing as a Mac
  let offer = null; // the browser's saved install prompt
  let timer = 0;

  const close = () => { clearTimeout(timer); card.hidden = true; };
  const askSoon = () => {
    if (!dismissed()) timer = setTimeout(() => { card.hidden = false; }, ASK_AFTER);
  };

  async function install() {
    if (!offer) { card.hidden = false; return; } // nothing to trigger: show the instructions
    close();
    const prompt = offer;
    offer = null; // each prompt can be used once
    button.hidden = true;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "dismissed") remember();
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // we show our own card instead
    offer = e;
    button.hidden = false;
    askSoon();
  });
  window.addEventListener("appinstalled", () => { close(); button.hidden = true; });

  button.addEventListener("click", install);
  accept.addEventListener("click", install);
  dismiss.addEventListener("click", () => { close(); remember(); });

  if (apple) {
    text.textContent = "Install: tap Share, then Add to Home Screen.";
    accept.hidden = true;
    dismiss.textContent = "Got it";
    button.hidden = false;
    askSoon();
  }
}
