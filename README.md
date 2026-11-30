# Interactive Koi
An interactive koi pond in the browser: feed and scare the koi, drag the water hyacinths, and hear the water.

```sh
npm install
npm run dev      # local server that reloads as you edit
npm run build    # production files in dist/
npm run preview  # serve the built files
```

| Folder | What is in it |
|---|---|
| `src/scripts/main.js` | Starts everything |
| `src/scripts/pond/` | Frame loop and slow-machine detection |
| `src/scripts/fish/` | Koi movement, collisions and drawing |
| `src/scripts/effects/` | Food, bubbles, ripples and mouths |
| `src/scripts/garden/` | Lily pads, water hyacinths and branches |
| `src/scripts/background/` | Pond floor and the moving light |
| `src/scripts/audio/`, `src/scripts/ui/` | Sounds, buttons, loading screen and pointer input |
| `src/scripts/koi.js` | List of koi images (files in `public/images/`) |

`koi-pond.html` is a standalone reference page and is not part of the build.
