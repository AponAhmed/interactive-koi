# Interactive Koi
An interactive koi pond in the browser: feed and scare the koi, watch the turtles and tiny fish, drag the water hyacinths, and hear the water.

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
| `src/scripts/turtle/` | Turtle painting and swimming |
| `src/scripts/minnows/` | Shoals of tiny fish |
| `src/scripts/bed/` | Stones, shells and underwater grass |
| `src/scripts/effects/` | Food, bubbles, ripples and mouths |
| `src/scripts/garden/` | Lily pads, water hyacinths and branches |
| `src/scripts/background/` | Pond floor and the moving light |
| `src/scripts/audio/`, `src/scripts/ui/` | Sounds, buttons, loading screen and pointer input |
| `src/scripts/koi.js` | List of koi images (files in `public/images/`) |

`koi-pond.html` is a standalone reference page and is not part of the build.

## Learning game

Feeding empties the glass food bottle; a spoken question fills it again. It teaches colours, counting, animals,
birds, fruits, flowers, vehicles, everyday English words, shapes, big and small, body parts, English and Bangla letters, and numbers, for ages 2 to 5.
The topics take turns; one of them is done in the pond itself ("Feed the koi three times").

- **Hungry koi:** with the bottle empty they turn slow, and after about 20 seconds start swimming off
  the screen. They come back when there is food. Timings are in `src/scripts/fish/constants.js`.
- **Parents:** press and hold the gear button to choose age, language, topics, number of answers,
  bottle size and voice, to see what has been learned, or to switch the game off.
- **Letters:** edit [src/scripts/learn/alphabets.js](src/scripts/learn/alphabets.js). The language setting
  picks the alphabet.
- **Words, animals and levels:** edit [src/scripts/learn/content.js](src/scripts/learn/content.js).
- **Voice:** the device's own text-to-speech. A Bangla voice isn't installed on every device.
- **Privacy:** settings and progress are saved on the device only.

Photographs of animals, fruit and objects are in `public/photos/`, from Wikimedia Commons. Their
authors and licences are listed in [public/photos/credits.html](public/photos/credits.html), which the
app links to; update it when changing pictures. Fish, flowers, leaves and food are painted by the app.

## The pond

Under **Pond** in the parents' settings, choose how many koi, turtles, shoals of tiny fish, lily pad
groups, hyacinths, branches, underwater grass tufts, stone groups, and shells and starfish there are, and their size. Stones,
shells and grass can be dragged, and stay where they are put. In **Auto** mode the pond starts with two koi, one
group of lily pads and a little grass, a few stones and a starfish, and one more thing arrives after every few right answers, up to the
chosen numbers. The order is in [src/scripts/pond/elements.js](src/scripts/pond/elements.js).

## Warmth and battery

On touch screens the pond draws 30 frames a second instead of 60, at slightly lower sharpness, and
20 after a minute without a touch. Parents can choose **Smoothest** or **Keep cool** under **Pond**.
The numbers are in [src/scripts/pond/pace.js](src/scripts/pond/pace.js).

## Voices

Sentences are recorded in advance, in `public/voice/`: a child, a woman and a man in English, and three
voices in Bangla, chosen by parents under **Voice**. The device's own voices can be chosen instead,
and are used for anything not recorded. After changing words, run `python tools/voice/generate.py`
(it explains what it needs, and the terms of the voices).

## Install as an app

The built site is a Progressive Web App: the page offers to install it (a card on the first visit and
a button in the top corner; on iPhone and iPad it explains the steps), and after the first visit it
opens without a connection. The service worker only runs in the built site (`npm run build`, then
`npm run preview`), not in `npm run dev`. A new deployment replaces the old one automatically.

Icons are in `public/icons/`, and the app name and colours are in `vite.config.js`.

## Deploy to Vercel

Import the GitHub repository at <https://vercel.com/new> and press **Deploy**. [vercel.json](vercel.json)
already sets the build command, output folder and cache headers. Each push to `main` then deploys again.

From a terminal instead: `npx vercel` for a preview, `npx vercel --prod` for the live site.
