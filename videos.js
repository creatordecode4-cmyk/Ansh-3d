/* ============================================================
   ALL VIDEO DATA LIVES HERE. This is the only file to edit
   when you add, rename or reorder an ad.

   youtubeId    The YouTube ID or the full YouTube link.
                Leave "" to show the wireframe placeholder.
                Upload as Public or Unlisted, with embedding allowed.
   aspect       "16:9" for wide ads, "9:16" for reels and Shorts.
   tools        Shown on the card. Replace with what you really used.
   poster       Optional. Your own cover image, for example
                "assets/img/mac-cover.webp". Leave "" to use the
                YouTube thumbnail.
   placeholder  Wireframe shown while youtubeId is empty:
                "stack", "bottle", "drop" or "voice".
   ============================================================ */

window.ADS = [
  {
    title: "MAC 60s",
    description: "A 60 second concept film, made fully in 3D.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "16:9",
    poster: "",
    placeholder: "stack"
  },
  {
    title: "PlumpX Serum",
    description: "A concept product film for a serum.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "9:16",
    poster: "",
    placeholder: "bottle"
  },
  {
    title: "Nectara 30s",
    description: "A 30 second concept spot, made fully in 3D.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "9:16",
    poster: "",
    placeholder: "drop"
  },
  {
    title: "Ad with Voiceover", // working title, change it here
    description: "A concept ad led by a voiceover.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "16:9",
    poster: "",
    placeholder: "voice"
  }
];

/* The muted loop behind "3D ADS". Keep each file under about 2 MB.
   "wide" is used on landscape screens, "tall" on phones. */
window.HERO_VIDEO = {
  wide: { webm: "assets/video/hero-wide.webm", mp4: "assets/video/hero-wide.mp4" },
  tall: { webm: "assets/video/hero-tall.webm", mp4: "assets/video/hero-tall.mp4" }
};
