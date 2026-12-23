/* ============================================================
   ALL VIDEO DATA LIVES HERE. This is the only file to edit
   when you add, rename or reorder an ad.

   youtubeId    The YouTube ID or the full YouTube link.
                Leave "" and a tap opens the short silent preview.
                Upload as Public or Unlisted, with embedding allowed.
   aspect       "16:9" for wide ads, "9:16" for reels and Shorts.
   size         "full" for the whole row, "half" for two side by side
                (computers and tablets; phones always use one column).
   tools        Shown on the card. Replace with what you really used.
   poster       The thumbnail: a good frame from the ad.
                Leave "" to use the YouTube thumbnail.
   preview      A few silent seconds that play on the card. Path without
                the ending; both .webm and .mp4 must exist. "" for none.
   placeholder  Wireframe shown if there is no thumbnail at all:
                "stack", "bottle", "drop" or "voice".
   ============================================================ */

window.ADS = [
  {
    title: "MAC 60s",
    description: "A 60 second launch film for an energy drink. Ice, citrus and one very cold can.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "16:9",
    size: "full",
    poster: "assets/ads/mac.webp",
    preview: "assets/ads/mac",
    placeholder: "stack"
  },
  {
    title: "PlumpX Serum",
    description: "A skincare film that moves from macro droplets to a clean product shot.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "16:9",
    size: "half",
    poster: "assets/ads/plumpx.webp",
    preview: "assets/ads/plumpx",
    placeholder: "bottle"
  },
  {
    title: "Nectara 30s",
    description: "Raw honey in 30 seconds: from the first drip, through the comb, to the jar.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "16:9",
    size: "half",
    poster: "assets/ads/nectara.webp",
    preview: "assets/ads/nectara",
    placeholder: "drop"
  },
  {
    title: "Ad with Voiceover", // working title, change it here
    description: "A grape prebiotic soda with a loud can and a voiceover to match.",
    tools: ["Add tools here"],
    tag: "Concept ad",
    youtubeId: "",
    aspect: "16:9",
    size: "full",
    poster: "assets/ads/voiceover.webp",
    preview: "assets/ads/voiceover",
    placeholder: "voice"
  }
];

/* The muted loop behind "3D ADS": five seconds of the MAC ad.
   Keep each file under about 2 MB. "wide" is used on landscape
   screens, "tall" on phones. */
window.HERO_VIDEO = {
  wide: { webm: "assets/video/hero-wide.webm", mp4: "assets/video/hero-wide.mp4" },
  tall: { webm: "assets/video/hero-tall.webm", mp4: "assets/video/hero-tall.mp4" }
};
