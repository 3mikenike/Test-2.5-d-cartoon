# Ghar Kahani: 2.5D Hindi cartoon (1280x720, 24 fps, about 5 min 15 s)

## Render the full MP4 (one command)
Needs Node.js 18+ and internet on the first run (downloads npm packages and Remotion's headless Chrome).

    npm run full

Output: `out/ghar_kahani_full.mp4`. Voices, sound and artwork are already included; no API key.

- Slow or failing GPU rendering: `GL=swangle npm run full` (PowerShell: `$env:GL="swangle"; npm run full`)
- Low memory: `CONCURRENCY=1 npm run full`
- Minimal Linux may need `libnss3 libnspr4`.

## Other commands (after the first run)
    node render.mjs preview      # 5 s MP4 + 4 stills
    node render.mjs stills       # one still per shot into images/scenes
    node art/build.mjs           # rebuild character and prop PNGs from vector code
    pip install edge-tts numpy imageio-ffmpeg && python audio.py   # rebuild voices and timing after editing lines
    pip install pillow && python prep_bg.py                        # rebuild backgrounds from images/plates

## Folders
| Path | Content |
|---|---|
| `images/scenes` | a still from every shot |
| `images/reference` | locked character sheets |
| `images/plates` | raw local-model backgrounds |
| `images/test_iterations` | test-scene revisions |
| `public/char`, `public/props`, `public/bg` | transparent character parts, props/foreground, background layers |
| `voice`, `public/audio` | line recordings and the final mix |
| `src`, `art` | Remotion + Three.js renderer, vector art code |
| `STYLE.md`, `BIBLE.md`, `CHANGES.md` | style, bible and shot list, script changes |

## How the images were made
- Backgrounds: SD-Turbo (GGUF q8 + TAESD) through stable-diffusion.cpp on a 2-core CPU, 768x448, then cropped, upscaled and sharpened. Prompts and seeds: `gen_plates.sh` (paths refer to the build sandbox).
- Characters, props, fire, lantern: original vector code (`art/`).
- Voices: `edge-tts`, a free client for Microsoft's online Hindi voices. Music, wind, fire, knock and birds are synthesised in `audio.py`.
- Before commercial use, check the Stability AI licence for SD-Turbo, Microsoft's terms for the voices, and the Remotion licence.
