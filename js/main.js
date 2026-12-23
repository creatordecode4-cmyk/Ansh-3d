(function () {
  "use strict";

  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var motion = root.classList.contains("motion");
  var ADS = window.ADS || [];
  var CONTACT = window.CONTACT || {};

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* Accepts a bare ID or any normal YouTube link */
  function youtubeId(value) {
    var v = String(value || "").trim();
    if (/^[\w-]{11}$/.test(v)) return v;
    var m = v.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function isTall(ad) { return String(ad.aspect).replace(/\s/g, "") === "9:16"; }

  /* ---------- Posters ---------- */
  function wireframe(ad) {
    var name = /^(stack|bottle|drop|voice)$/.test(ad.placeholder) ? ad.placeholder : "bottle";
    return "assets/img/wire-" + name + (isTall(ad) ? "-tall" : "-wide") + ".webp";
  }
  function posterList(ad, id) {
    var list = [];
    if (ad.poster) list.push(ad.poster);
    if (id) {
      var base = "https://i.ytimg.com/vi/" + id + "/";
      if (isTall(ad)) list.push(base + "oar2.jpg"); // vertical cover, exists for most Shorts
      list.push(base + "maxresdefault.jpg", base + "hqdefault.jpg");
    }
    list.push(wireframe(ad));
    return list;
  }
  function setPoster(img, list) {
    var i = 0;
    function next() { if (i < list.length) img.src = list[i++]; }
    img.addEventListener("error", next);
    // YouTube answers a missing size with a tiny grey image
    img.addEventListener("load", function () { if (img.naturalWidth <= 120) next(); });
    next();
  }

  /* ---------- Cards ---------- */
  var grid = $("#cards");
  ADS.forEach(function (ad, i) {
    var id = youtubeId(ad.youtubeId), tall = isTall(ad);
    var card = el("article", "card " + (tall ? "is-tall" : "is-wide") + (id ? "" : " is-empty"));

    var open = el("button", "card-open");
    open.type = "button";
    open.setAttribute("aria-label", (id ? "Play " : "Coming soon: ") + ad.title);
    var media = el("span", "card-media");
    var img = el("img");
    img.alt = "";
    img.loading = "lazy";
    img.width = tall ? 800 : 1600;
    img.height = tall ? 1000 : 900;
    setPoster(img, posterList(ad, id));
    var play = el("span", "play");
    play.append(el("i"), el("span", "", id ? "Play with sound" : "Video coming soon"));
    media.append(img);
    if (ad.tag) media.append(el("span", "tag", ad.tag));
    media.append(play);
    open.append(media);
    open.addEventListener("click", function () { openPlayer(ad); });

    var text = el("div", "card-text");
    text.append(el("h3", "", ad.title), el("p", "", ad.description));
    if (ad.tools && ad.tools.length) text.append(el("p", "tools", "Tools: " + ad.tools.join(", ")));
    card.append(open, text);
    grid.append(card);
  });

  /* A vertical card with no vertical neighbour gets its own row */
  (function () {
    var cards = $$(".card"), i = 0;
    while (i < cards.length) {
      if (cards[i].classList.contains("is-wide")) { i++; continue; }
      if (cards[i + 1] && cards[i + 1].classList.contains("is-tall")) { i += 2; continue; }
      cards[i++].classList.add("is-solo");
    }
  })();

  /* ---------- Popup player ---------- */
  var player = $(".player"), frame = $(".player-frame"), heroVideo = null, heroPaused = false;

  function openPlayer(ad) {
    var id = youtubeId(ad.youtubeId), link = $(".player-bar a");
    frame.textContent = "";
    player.classList.toggle("is-tall", isTall(ad));
    player.setAttribute("aria-label", ad.title);
    $(".player-bar p").textContent = ad.title;
    if (id) {
      // Created only now, so nothing from YouTube's player loads before a tap
      var f = el("iframe");
      f.title = ad.title;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin"; // YouTube refuses embeds without a referrer
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&mute=0&playsinline=1&rel=0";
      frame.append(f);
      link.href = "https://youtu.be/" + id;
    } else {
      var img = el("img");
      img.alt = "";
      img.src = ad.poster || wireframe(ad);
      frame.append(img, el("p", "", "Video coming soon"));
      link.removeAttribute("href");
    }
    if (heroVideo) heroVideo.pause();
    root.style.overflow = "hidden";
    player.showModal();
  }
  player.addEventListener("close", function () {
    frame.textContent = ""; // stops the sound
    root.style.overflow = "";
    if (heroVideo && !heroPaused && scrollY < innerHeight) heroVideo.play().catch(function () {});
  });
  $(".player-close").addEventListener("click", function () { player.close(); });
  player.addEventListener("click", function (e) { if (e.target === player) player.close(); });

  /* ---------- Hero loop ---------- */
  (function () {
    var data = window.HERO_VIDEO, saveData = navigator.connection && navigator.connection.saveData;
    if (!data || !motion || saveData) return; // the still image stays
    var set = (matchMedia("(orientation: landscape)").matches ? data.wide : data.tall) || data.wide || data.tall;
    if (!set) return;
    var v = heroVideo = el("video"), btn = $(".hero-pause");
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.preload = "auto";
    [["webm", "video/webm"], ["mp4", "video/mp4"]].forEach(function (t) {
      if (!set[t[0]]) return;
      var s = el("source");
      s.src = set[t[0]]; s.type = t[1];
      v.append(s);
    });
    v.addEventListener("playing", function () { v.classList.add("on"); btn.hidden = false; });
    $(".hero-media").append(v);
    var go = function () { v.play().catch(function () {}); };
    btn.addEventListener("click", function () {
      heroPaused = !heroPaused;
      heroPaused ? v.pause() : go();
      btn.classList.toggle("paused", heroPaused);
      btn.setAttribute("aria-label", (heroPaused ? "Play" : "Pause") + " background video");
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        e[e.length - 1].intersectionRatio > 0.15 ? (heroPaused || player.open || go()) : v.pause();
      }, { threshold: [0, 0.15, 0.3] }).observe($(".hero"));
    } else go();
  })();

  /* ---------- Contact links ---------- */
  (function () {
    var wa = String(CONTACT.whatsapp || "").replace(/\D/g, "");
    var mail = String(CONTACT.email || "").trim();
    var ig = String(CONTACT.instagram || "").trim().replace(/^@/, "");
    var hello = CONTACT.message || "";
    function fill(name, href, label) {
      if (!href) return;
      var a = $('[data-contact="' + name + '"]');
      a.href = href;
      $("em", a).textContent = label;
      if (name !== "email") { a.target = "_blank"; a.rel = "noopener"; }
    }
    function waLink(msg) { return "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg); }
    function mailLink(msg) { return "mailto:" + mail + "?subject=" + encodeURIComponent("3D ad") + "&body=" + encodeURIComponent(msg); }
    fill("whatsapp", wa && waLink(hello), "Message me");
    fill("email", mail && mailLink(hello), mail);
    fill("instagram", ig && "https://www.instagram.com/" + encodeURIComponent(ig) + "/", "@" + ig);

    // Service links open a chat that already names the service
    $$("[data-ask]").forEach(function (a) {
      var msg = "Hi Ansh, I'd like to ask about a " + a.dataset.ask + ".";
      if (wa) { a.href = waLink(msg); a.target = "_blank"; a.rel = "noopener"; }
      else if (mail) a.href = mailLink(msg);
    });
  })();

  /* ---------- Header ---------- */
  var header = $(".top");
  function onScroll() { header.classList.toggle("solid", scrollY > innerHeight * 0.6); }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ============================================================
     Scroll motion. Everything above works without it, so if the
     CDN is blocked or motion is reduced the page is still complete.
     ============================================================ */
  if (!motion || !window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });

  /* Headings: letter by letter */
  $$("[data-letters]").forEach(function (h) {
    var text = h.textContent;
    h.textContent = "";
    h.append(el("span", "sr", text));
    var vis = el("span");
    vis.setAttribute("aria-hidden", "true");
    text.split(" ").forEach(function (w, i) {
      if (i) vis.append(" ");
      var s = el("span", "lw");
      w.split("").forEach(function (c) { s.append(el("b", "", c)); });
      vis.append(s);
    });
    h.append(vis);
    gsap.from($$("b", vis), {
      yPercent: 110, rotate: 5, duration: 0.9, ease: "expo.out", stagger: 0.03,
      scrollTrigger: { trigger: h, start: "top 88%", once: true }
    });
  });

  /* About line: words light up as you scroll through them */
  $$("[data-lines]").forEach(function (p) {
    var words = p.textContent.trim().split(/\s+/);
    p.textContent = "";
    words.forEach(function (w, i) { if (i) p.append(" "); p.append(el("span", "w", w)); });
    gsap.from($$(".w", p), {
      opacity: 0.16, stagger: 0.2, ease: "none",
      scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 62%", scrub: 0.4 }
    });
  });

  $$("[data-reveal], .card-text, .links li").forEach(function (n) {
    gsap.from(n, { y: 48, opacity: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: n, start: "top 92%", once: true } });
  });

  /* Hero: the type leaves faster than the product */
  gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
    .to(".hero-media", { yPercent: 22, scale: 1.08, ease: "none" }, 0)
    .to("h1", { yPercent: -14, ease: "none" }, 0);

  /* Cards: rise in, then drift inside their frame */
  $$(".card").forEach(function (c) {
    gsap.from($(".card-open", c), { y: 90, scale: 0.94, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 90%", once: true } });
    gsap.fromTo($(".card-media img", c), { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* Section hand-offs: the outgoing section sinks as the next slides over it */
  gsap.to(".work .cards", { opacity: 0.35, ease: "none", scrollTrigger: { trigger: ".process", start: "top 60%", end: "top top", scrub: true } });
  gsap.to(".services > *", { y: 90, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".contact", start: "top 75%", end: "top 10%", scrub: true } });

  /* Process: each step renders over the last, top to bottom */
  (function () {
    var stage = $(".stage"), imgs = $$("img", stage), scan = el("div", "scan");
    stage.append(scan);
    $$(".steps li").forEach(function (li, i) {
      if (!i) return;
      var img = imgs[i];
      img.style.setProperty("--p", 0);
      ST.create({
        trigger: li, scrub: true,
        // text sits beside the picture on wide screens and below it on phones
        start: function () { return innerWidth >= 900 ? "top 62%" : "top 98%"; },
        end: function () { return innerWidth >= 900 ? "top 18%" : "top 66%"; },
        onUpdate: function (s) {
          var p = s.progress;
          img.style.setProperty("--p", p.toFixed(4));
          scan.style.transform = "translateY(" + p * stage.clientHeight + "px)";
          scan.style.opacity = p > 0.005 && p < 0.995 ? 1 : 0;
        },
        onRefresh: function (s) { img.style.setProperty("--p", s.progress.toFixed(4)); }
      });
    });
  })();

  /* Card tilt: only with a real mouse */
  gsap.matchMedia().add("(hover: hover) and (pointer: fine)", function () {
    var undo = $$(".card-open").map(function (b) {
      var m = $(".card-media", b), o = { duration: 0.6, ease: "power3.out" };
      var rx = gsap.quickTo(m, "rotationX", o), ry = gsap.quickTo(m, "rotationY", o);
      function move(e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        var k = Math.min(1, 640 / r.width); // big cards need a smaller angle
        rx((0.5 - y) * 11 * k); ry((x - 0.5) * 13 * k);
        m.style.setProperty("--mx", x * 100 + "%");
        m.style.setProperty("--my", y * 100 + "%");
      }
      function leave() { rx(0); ry(0); }
      b.addEventListener("pointermove", move);
      b.addEventListener("pointerleave", leave);
      return function () { b.removeEventListener("pointermove", move); b.removeEventListener("pointerleave", leave); gsap.set(m, { rotationX: 0, rotationY: 0 }); };
    });
    return function () { undo.forEach(function (f) { f(); }); };
  });

  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ST.refresh(); });
})();
