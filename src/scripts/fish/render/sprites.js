// Load sprite images and copy each into a power-of-two canvas so mipmaps work everywhere.
export function loadSprites(list, onProgress) {
  let done = 0;
  const tick = () => onProgress && onProgress(++done / list.length);
  return Promise.all(list.map((item, index) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      tick();
      const w = img.naturalWidth >= 1500 ? 2048 : 1024;
      const c = document.createElement("canvas");
      c.width = w; c.height = w / 2;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      resolve({ canvas: c, aspect: img.naturalHeight / img.naturalWidth, index });
    };
    img.onerror = () => { tick(); console.warn("Koi sprite failed to load:", item.src); resolve(null); };
    img.src = item.src;
  }))).then((r) => r.filter(Boolean).map((s, i) => ({ ...s, index: i })));
}
