# Ansh-3d

Portfolio site for Ansh, 3D ad creator. Plain HTML, CSS and JavaScript with GSAP ScrollTrigger from a CDN. No build step.

## What to edit

| File | What it holds |
|---|---|
| `videos.js` | Every ad: title, description, tools, YouTube ID, 16:9 or 9:16. Also the hero loop |
| `config.js` | Email, Instagram |
| `index.html` | All other text |

### Add or change an ad

Each ad plays in full: silently on its card, and with sound after a tap.

1. Make a small web copy of the ad (720p MP4, under about 10 MB). With ffmpeg:
   `ffmpeg -i ad.mp4 -vf scale=1280:-2 -c:v libx264 -b:v 1200k -c:a aac -b:a 128k -movflags +faststart name-full.mp4`
2. Save it in `assets/ads/` and put its path in `video` in `videos.js`.
3. Set `aspect` to `"16:9"` or `"9:16"`.

To play an ad from YouTube instead, upload it as **Public** or **Unlisted** and paste the link into `youtubeId`. A tap then opens YouTube.

### Change a thumbnail

Thumbnails are frames from the ads, saved in `assets/ads/` as 1600 x 900 WebP. To use another frame, save it there and update `poster` in `videos.js`.

### Scroll animation

The pieces that tumble behind the page are listed at "Drifting pieces" in `js/main.js`: which piece, where, how big, how fast. They stay off for visitors who have reduced motion or data saving on.

"Made by Ansh" turns a spiral of frames from the ads. The frames are in `assets/reel/` (800 x 450 WebP). To add one, save it there and add a line to the "reel" section in `index.html`. With reduced motion on, visitors see the same frames as a plain grid.

### Replace the hero loop

The hero shows five seconds of the MAC ad. To change it, put short, silent clips in `assets/video/`, keep each file under about 2 MB, and update `HERO_VIDEO` in `videos.js`. Replace `assets/img/hero-wide.webp` and `hero-tall.webp` too: they show while the video loads and when a visitor has reduced motion on.

Do not commit the original ad files: they are 19 to 70 MB each. Only the small web copies in `assets/ads/` belong here.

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
