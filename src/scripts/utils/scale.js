// How big to draw things on this screen: 1 on a 1280x720 window, smaller on phones, larger on big screens.
export const pondScale = (W, H) => Math.max(0.45, Math.min(2.4, Math.sqrt(W * H) / 960));
