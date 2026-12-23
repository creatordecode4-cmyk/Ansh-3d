# Ansh-3d

Portfolio site for Ansh, 3D ad creator. Plain HTML, CSS and JavaScript with GSAP ScrollTrigger from a CDN. No build step.

## What to edit

| File | What it holds |
|---|---|
| `videos.js` | Every ad: title, description, tools, YouTube ID, 16:9 or 9:16. Also the hero loop |
| `config.js` | WhatsApp, email, Instagram |
| `index.html` | All other text |

### Add a video

1. Upload it to YouTube as **Public** or **Unlisted**, with embedding allowed.
2. Copy the link or the ID.
3. In `videos.js`, paste it into `youtubeId` and set `aspect` to `"16:9"` or `"9:16"`.

An empty `youtubeId` shows a wireframe placeholder.

### Replace the hero loop

The bottle in the hero and the process section is an unbranded illustration made in Blender for this site. To use your own footage, put short, silent clips in `assets/video/`, keep each file under about 2 MB, and update `HERO_VIDEO` in `videos.js`. Replace `assets/img/hero-wide.webp` and `hero-tall.webp` too: they show while the video loads and when a visitor has reduced motion on.

Do not commit full ads as MP4. They belong on YouTube.

## Preview on your computer

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. YouTube videos may refuse to play if you open `index.html` directly as a file.

## Publish

GitHub repo **Settings > Pages > Build and deployment**: Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.

If you use a custom domain, update the `canonical` and `og:` links at the top of `index.html`.

## Credits

Fonts: League Gothic, Hanken Grotesk and Reenie Beanie, all under the SIL Open Font License 1.1.
