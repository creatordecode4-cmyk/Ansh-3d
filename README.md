# Ansh-3d

Portfolio site for Ansh, 3D ad creator. Plain HTML, CSS and JavaScript with GSAP ScrollTrigger from a CDN. No build step.

## What to edit

| File | What it holds |
|---|---|
| `videos.js` | Every ad: title, description, tools, YouTube ID, 16:9 or 9:16. Also the hero loop |
| `config.js` | Email, Instagram |
| `index.html` | All other text |

### Add a video

1. Upload it to YouTube as **Public** or **Unlisted**, with embedding allowed.
2. Copy the link or the ID.
3. In `videos.js`, paste it into `youtubeId` and set `aspect` to `"16:9"` or `"9:16"`.

While `youtubeId` is empty, a tap plays the short silent preview instead.

### Change a thumbnail or preview

Thumbnails are frames from the ads, saved in `assets/ads/` as 1600 x 900 WebP. To use another frame, save it there and update `poster` in `videos.js`. `preview` is the silent clip that plays on the card: give the path without the ending, and keep a `.webm` and an `.mp4` version.

### Scroll animation

The pieces that tumble behind the page are listed at "Drifting pieces" in `js/main.js`: which piece, where, how big, how fast. They stay off for visitors who have reduced motion or data saving on.

"Made by Ansh" turns a spiral of frames from the ads. The frames are in `assets/reel/` (800 x 450 WebP). To add one, save it there and add a line to the "reel" section in `index.html`. With reduced motion on, visitors see the same frames as a plain grid.

### Replace the hero loop

The hero shows five seconds of the MAC ad. To change it, put short, silent clips in `assets/video/`, keep each file under about 2 MB, and update `HERO_VIDEO` in `videos.js`. Replace `assets/img/hero-wide.webp` and `hero-tall.webp` too: they show while the video loads and when a visitor has reduced motion on.

Do not commit full ads as MP4. They belong on YouTube. The clips in `assets/ads/` are silent previews of about six seconds.

The camera, clapperboard, phone, box and other shapes are illustrations made in Blender for this site, not client work.

## Preview on your computer

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. YouTube videos may refuse to play if you open `index.html` directly as a file.

## Publish

The site is on Vercel: https://ansh-3d.vercel.app. Vercel publishes the `main` branch on every push. There is no build step: Framework Preset "Other", root folder.

It also works on GitHub Pages: **Settings > Pages**, "Deploy from a branch", `main`, `/ (root)`.

If you use a custom domain, update the `canonical` and `og:` links at the top of `index.html`.

## Credits

Fonts: League Gothic, Hanken Grotesk and Reenie Beanie, all under the SIL Open Font License 1.1.
