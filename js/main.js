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

  /* ---------- Silent loops: created near the screen, playing only in view ---------- */
  var saveData = navigator.connection && navigator.connection.saveData;
  function sources(v, base) {
    [["webm", "video/webm"], ["mp4", "video/mp4"]].forEach(function (t) {
      var s = el("source");
      s.src = base + "." + t[0]; s.type = t[1];
      v.append(s);
    });
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
  }
  function loopIn(box, base, after, delay) {
    if (!motion || saveData || !("IntersectionObserver" in window)) return; // the still image stays
    var v = null, wait = 0, inView = false;
    new IntersectionObserver(function (list) {
      inView = list[list.length - 1].intersectionRatio >= 0.45;
      if (inView && !v) {
        v = el("video");
        sources(v, base);
        v.addEventListener("playing", function () { v.classList.add("on"); });
        after.after(v);
      }
      clearTimeout(wait);
      if (!v) return;
      if (!inView) v.pause();
      else wait = setTimeout(function () { if (inView && !player.open) v.play().catch(function () {}); }, delay || 0);
    }, { threshold: [0, 0.45, 0.8] }).observe(box);
  }
  $$("[data-loop]").forEach(function (b) { loopIn(b, b.dataset.loop, $("img", b)); });

  /* ---------- Cards ---------- */
  var grid = $("#cards");
  ADS.forEach(function (ad, i) {
    var id = youtubeId(ad.youtubeId), tall = isTall(ad);
    var card = el("article", "card " + (tall ? "is-tall" : "is-wide") + (tall || ad.size === "half" ? " is-half" : " is-full") + (id ? "" : " is-empty") + (ad.preview ? " has-preview" : ""));
    var label = id ? "Play with sound" : ad.preview ? "Watch preview" : "Video coming soon";

    var open = el("button", "card-open");
    open.type = "button";
    open.setAttribute("aria-label", label + ": " + ad.title);
    var media = el("span", "card-media");
    var img = el("img");
    img.alt = "";
    img.loading = "lazy";
    img.width = tall ? 800 : 1600;
    img.height = tall ? 1000 : 900;
    setPoster(img, posterList(ad, id));
    var play = el("span", "play");
    play.append(el("i"), el("span", "", label));
    media.append(img);
    if (ad.tag) media.append(el("span", "tag", ad.tag));
    media.append(play);
    open.append(media);
    open.addEventListener("click", function () { openPlayer(ad); });
    if (ad.preview) loopIn(media, ad.preview, img, 900); // the thumbnail gets a moment first

    var text = el("div", "card-text");
    text.append(el("h3", "", ad.title), el("p", "", ad.description));
    if (ad.tools && ad.tools.length) text.append(el("p", "tools", "Tools: " + ad.tools.join(", ")));
    card.append(open, text);
    grid.append(card);
  });

  /* A half card with no neighbour gets its own row */
  (function () {
    var cards = $$(".card"), i = 0;
    while (i < cards.length) {
      if (cards[i].classList.contains("is-full")) { i++; continue; }
      if (cards[i + 1] && cards[i + 1].classList.contains("is-half")) { i += 2; continue; }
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
    } else if (ad.preview) {
      var v = el("video");
      sources(v, ad.preview);
      v.poster = ad.poster || wireframe(ad);
      v.controls = true;
      frame.append(v);
      v.play().catch(function () {});
      $(".player-bar p").textContent = ad.title + ": silent preview, full ad coming soon";
      link.removeAttribute("href");
    } else {
      var img = el("img");
      img.alt = "";
      img.src = ad.poster || wireframe(ad);
      frame.append(img, el("p", "", "Video coming soon"));
      link.removeAttribute("href");
    }
    $$("main video").forEach(function (m) { m.pause(); });
    root.style.overflow = "hidden";
    player.showModal();
  }
  player.addEventListener("close", function () {
    frame.textContent = ""; // stops the sound
    root.style.overflow = "";
    if (heroVideo && !heroPaused && scrollY < innerHeight) heroVideo.play().catch(function () {});
    $$("main video.on").forEach(function (m) { // the previews that are on screen carry on
      var r = m.getBoundingClientRect();
      if (m !== heroVideo && r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4) m.play().catch(function () {});
    });
  });
  $(".player-close").addEventListener("click", function () { player.close(); });
  player.addEventListener("click", function (e) { if (e.target === player) player.close(); });

  /* ---------- Hero loop ---------- */
  (function () {
    var data = window.HERO_VIDEO, btn = $(".hero-pause");
    if (!data || !motion || saveData) return; // the still image stays
    var set = (matchMedia("(orientation: landscape)").matches ? data.wide : data.tall) || data.wide || data.tall;
    if (!set) return;
    var v = heroVideo = el("video");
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

  /* ---------- Drag to turn: 40 Blender renders per look, loaded on demand ---------- */
  (function () {
    var box = $(".spinner"), cv = $("canvas", box), ctx = cv.getContext("2d"), N = 40;
    var sets = {}, look = "a", old = null, wipe = 1, angle = 0, speed = 0, raf = 0, ready = false;
    function src(l, i) { return "assets/spin/" + l + (i < 10 ? "0" : "") + i + ".webp"; }
    function index() { return ((Math.round(angle / 360 * N) % N) + N) % N; }
    function load(l) {
      if (sets[l]) return sets[l];
      var set = sets[l] = [], first = index();
      for (var k = 0; k < N; k++) (function (i) {
        var im = new Image();
        im.onload = function () { im.ok = true; if (l === look || l === old) draw(); };
        im.src = src(l, i);
        set[i] = im;
      })((first + k) % N);
      return set;
    }
    function pick(set) { // nearest frame that has arrived
      var i = index();
      for (var d = 0; d <= N / 2; d++) {
        if (set[(i + d) % N].ok) return set[(i + d) % N];
        if (set[(i - d + N) % N].ok) return set[(i - d + N) % N];
      }
    }
    function draw() {
      var a = sets[look] && pick(sets[look]), b = old && pick(sets[old]), y = Math.round(cv.height * wipe);
      if (b && wipe < 1) ctx.drawImage(b, 0, 0);
      if (a && y > 0) ctx.drawImage(a, 0, 0, cv.width, y, 0, 0, cv.width, y);
      if (a && wipe > 0 && wipe < 1) { ctx.fillStyle = "#F6E7DF"; ctx.fillRect(0, y - 2, cv.width, 4); }
    }
    function say() {
      var d = ((Math.round(angle) % 360) + 360) % 360;
      box.setAttribute("aria-valuenow", d);
      box.setAttribute("aria-valuetext", d + " degrees");
    }
    function coast() {
      speed *= 0.94; angle += speed; draw();
      raf = Math.abs(speed) > 0.15 ? requestAnimationFrame(coast) : 0;
      if (!raf) say();
    }
    function begin() {
      if (ready) return;
      ready = true;
      load("a");
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e, o) { if (e[e.length - 1].isIntersecting) { begin(); o.disconnect(); } }, { rootMargin: "600px" }).observe(box);
    } else begin();

    var x0 = null;
    box.addEventListener("pointerdown", function (e) {
      begin(); cancelAnimationFrame(raf); x0 = e.clientX; speed = 0;
      box.setPointerCapture(e.pointerId);
    });
    box.addEventListener("pointermove", function (e) {
      if (x0 === null) return;
      var d = (e.clientX - x0) / box.clientWidth * 270;
      x0 = e.clientX; angle += d; speed = d; draw();
      box.classList.add("used");
    });
    ["pointerup", "pointercancel"].forEach(function (n) {
      box.addEventListener(n, function () { if (x0 === null) return; x0 = null; motion ? coast() : say(); });
    });
    box.addEventListener("keydown", function (e) {
      var s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (e.key === "Home") angle = 0; else if (s) angle += s * 360 / N; else return;
      e.preventDefault(); begin(); cancelAnimationFrame(raf); box.classList.add("used"); draw(); say();
    });

    /* The new look renders over the old one, top to bottom */
    $$(".looks button").forEach(function (b) {
      b.addEventListener("click", function () {
        var l = b.dataset.look;
        if (l === look) return;
        begin();
        $$(".looks button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
        old = look; look = l;
        var im = load(l)[index()], t0 = 0;
        wipe = 0;
        function step(t) {
          if (look !== l) return;
          t0 = t0 || t;
          wipe = motion ? Math.min(1, (t - t0) / 650) : 1;
          draw();
          if (wipe < 1) requestAnimationFrame(step);
        }
        function go() { if (look === l) requestAnimationFrame(step); }
        im.ok || im.complete ? go() : im.addEventListener("load", go);
      });
    });

    window.spinTo = function (deg) { angle = deg; draw(); };
    window.spinTouched = function () { return box.classList.contains("used"); };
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

  /* 3D pieces: each depth moves at its own speed, and leans to the mouse */
  $$(".floaters img").forEach(function (n, i) {
    var d = +n.dataset.depth;
    gsap.from(n, { scale: 0, duration: 1.2, ease: "back.out(1.6)", delay: (root.classList.contains("loading") ? 1.3 : 0.5) + i * 0.12 });
    gsap.to(n, { y: "+=" + 14 * (1 + d), duration: 2.6 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to(n, { yPercent: -170 * d, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.5 } });
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var to = gsap.quickTo(n, "x", { duration: 1, ease: "power3.out" });
      $(".hero").addEventListener("pointermove", function (e) { to((0.5 - e.clientX / innerWidth) * 70 * d); });
    }
  });

  /* ---------- Drifting pieces ----------
     Each piece is a sheet of 40 Blender renders of one full tumble. Scroll
     moves it up the screen at its own speed and turns it; fast scrolling
     spins it faster. Nothing runs while the page is still.
     [sheet, section, where in it (0-1), x on phones, x on wide screens (0-1),
      size, speed (below 1 is far, above 1 is near), turns per screen] */
  if (!saveData) (function () {
    var layer = $(".drift"), N = 40, COLS = 8, CELL = 300, sheets = {}, items = [], raf = 0, last = 0, cur = scrollY, spin = 0, W, H;
    [
      ["ring", ".hero", 0.95, 0.8, 0.56, 0.7, 0.62, 0.5],
      ["can", ".work", 0.045, 0.86, 0.84, 1.25, 1.18, -0.55],
      ["play", ".work", 0.2, 0.9, 0.62, 0.62, 0.7, 0.6],
      ["jar", ".work", 0.33, 0.84, 0.9, 1.05, 1.12, 0.5],
      ["ring", ".work", 0.52, 0.92, 0.5, 0.6, 0.66, -0.6],
      ["bottle", ".work", 0.735, 0.97, 0.95, 1.3, 1.2, 0.55],
      ["play", ".work", 0.97, 0.8, 0.72, 1, 1.1, -0.5],
      ["jar", ".build", 0.2, 0.05, 0.06, 0.6, 0.6, 0.5],
      ["ring", ".build", 0.55, 0.95, 0.93, 0.7, 0.72, -0.5],
      ["can", ".process", 0.07, 0.88, 0.86, 1.2, 1.15, 0.55],
      ["play", ".process", 0.4, 0.93, 0.95, 0.7, 0.7, 0.6],
      ["bottle", ".process", 0.72, 0.9, 0.9, 1.05, 1.1, -0.5],
      ["ring", ".spin", 0.12, 0.88, 0.45, 0.95, 1.12, 0.5],
      ["can", ".about", 0.24, 0.86, 0.8, 1.35, 1.16, -0.5],
      ["jar", ".about", 0.8, 0.8, 0.6, 0.7, 0.68, 0.6],
      ["play", ".services", 0.08, 0.86, 0.82, 1.15, 1.15, 0.55],
      ["ring", ".services", 0.5, 0.98, 0.66, 0.6, 0.66, -0.5],
      ["bottle", ".services", 0.8, 0.9, 0.95, 0.95, 1.1, 0.5]
    ].forEach(function (d, i) {
      var far = d[6] < 1, cv = el("canvas"), px = far ? 110 : CELL; // far pieces are drawn small, so they look out of focus
      cv.width = cv.height = px;
      layer.append(cv);
      items.push({ n: d[0], sec: $(d[1]), at: d[2], xs: d[3], xw: d[4], size: d[5], v: d[6], turn: d[7], far: far, cv: cv, ctx: cv.getContext("2d"), px: px, f: -1, seed: i * 0.37, on: false });
    });
    function sheet(n) {
      var s = sheets[n];
      if (!s) {
        s = sheets[n] = new Image();
        s.src = "assets/3d/tumble-" + n + ".webp";
        s.decode().then(function () { s.ok = true; wake(); }, function () {}); // decoded off the main thread, so scrolling stays smooth
      }
      return s;
    }
    function measure() {
      W = doc.documentElement.clientWidth; H = innerHeight;
      items.forEach(function (o) {
        var r = o.sec.getBoundingClientRect();
        o.y = r.top + scrollY + r.height * o.at;
        o.w = Math.round(Math.min(Math.max(W * 0.2, 104), 230) * o.size);
        o.x = W * (W < 760 ? o.xs : o.xw) - o.w / 2;
        o.cv.style.width = o.cv.style.height = o.w + "px";
      });
    }
    function frame(now) {
      var dt = last ? Math.min(100, now - last) : 16, to = scrollY, step = (to - cur) * (1 - Math.exp(-dt / 105)); // same feel at any frame rate
      if (Math.abs(to - cur) < 0.3) { cur = to; step = 0; }
      if (Math.abs(step) > H) { step = 0; cur = to; } // a jump, not a scroll
      cur += step;
      spin += step / H * 0.5;
      var lean = Math.max(-14, Math.min(14, step / dt * 5.6));
      items.forEach(function (o) {
        var d = (o.y - cur - H / 2) / H, y = H / 2 + d * H * o.v - o.w / 2;
        var near = y > -o.w * 1.6 && y < H + o.w * 1.6;
        if (near) sheet(o.n);
        var on = near && sheets[o.n].ok;
        if (on !== o.on) { o.on = on; o.cv.style.visibility = on ? "visible" : "hidden"; }
        if (!on) return;
        var t = o.seed - d * o.turn + spin * (o.turn < 0 ? -1 : 1), f = ((Math.round(t * N) % N) + N) % N;
        if (f !== o.f) {
          var c = o.ctx;
          o.f = f;
          c.globalCompositeOperation = "source-over";
          c.clearRect(0, 0, o.px, o.px);
          c.drawImage(sheets[o.n], f % COLS * CELL, Math.floor(f / COLS) * CELL, CELL, CELL, 0, 0, o.px, o.px);
          var dim = o.far ? 0.5 : W < 760 ? 0.3 : 0; // text sits over them on phones
          if (dim) { c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(52,17,27," + dim + ")"; c.fillRect(0, 0, o.px, o.px); }
        }
        var x = o.x + Math.sin(d * 2.2 + o.seed * 6) * o.w * 0.22;
        o.cv.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + (lean * (o.x > W / 2 ? 1 : -1)).toFixed(2) + "deg)";
      });
      raf = cur !== to ? requestAnimationFrame(frame) : 0;
      last = raf ? now : 0;
    }
    function wake() { if (!raf) raf = requestAnimationFrame(frame); }
    addEventListener("scroll", wake, { passive: true });
    ST.addEventListener("refresh", function () { measure(); wake(); });
    measure(); wake();
  })();

  /* ---------- Taken apart: 60 renders, scrubbed by scroll ----------
     Files are fetched once. Only the frames near the current one are kept
     decoded, off the main thread, so drawing is cheap and memory stays low. */
  (function () {
    var box = $(".build"), stage = $(".build-stage"), cv = $("canvas", stage), ctx = cv.getContext("2d"), N = 60, AHEAD = 7;
    var blobs = [], maps = [], busy = [], s = { f: 0 }, shown = -1;
    if (saveData || !window.createImageBitmap || !window.fetch) return; // the still stays
    box.classList.add("is-live");
    function near(i) { return Math.abs(i - Math.round(s.f)) <= AHEAD; }
    function prepare() {
      for (var i = 0; i < N; i++) (function (i) {
        if (!near(i)) {
          if (maps[i] && i !== shown) { maps[i].close(); maps[i] = null; }
        } else if (blobs[i] && !maps[i] && !busy[i]) {
          busy[i] = true;
          createImageBitmap(blobs[i]).then(function (m) {
            busy[i] = false; maps[i] = m;
            if (near(i)) draw();
          }, function () { busy[i] = false; });
        }
      })(i);
    }
    function draw() {
      var i = Math.round(s.f), best = -1;
      for (var d = 0; d < N && best < 0; d++) best = maps[i - d] ? i - d : maps[i + d] ? i + d : -1;
      if (best < 0 || best === shown) return;
      if (shown < 0) $("img", stage).style.visibility = "hidden";
      shown = best;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(maps[best], 0, 0);
    }
    function load() { // every 4th frame first, so it works early on slow networks
      [0, 2, 1, 3].forEach(function (o) {
        for (var i = o; i < N; i += 4) (function (i) {
          fetch("assets/build/" + (i < 10 ? "0" : "") + i + ".webp")
            .then(function (r) { if (!r.ok) throw 0; return r.blob(); })
            .then(function (b) { blobs[i] = b; if (near(i)) prepare(); })
            .catch(function () {}); // a missing frame is skipped
        })(i);
      });
    }
    ST.create({ trigger: box, start: "top 250%", once: true, onEnter: load });
    gsap.timeline({ scrollTrigger: { trigger: box, start: "top 35%", end: "bottom bottom", scrub: 0.35 } })
      .to(s, { f: N - 1, ease: "none", duration: 1, onUpdate: function () { prepare(); draw(); } }, 0)
      .from(".build h2 span:first-child", { xPercent: -45, ease: "power2.out", duration: 0.3 }, 0)
      .from(".build h2 span:last-child", { xPercent: 45, ease: "power2.out", duration: 0.3 }, 0)
      .from(".build .lead", { opacity: 0, y: 40, ease: "power2.out", duration: 0.14 }, 0.3);
  })();

  /* The bottle turns to face you as it arrives */
  (function () {
    var s = { a: -150 };
    gsap.to(s, {
      a: 0, ease: "none", onUpdate: function () { if (!window.spinTouched()) window.spinTo(s.a); },
      scrollTrigger: { trigger: ".spinner", start: "top 95%", end: "top 20%", scrub: 0.3 }
    });
  })();
  gsap.fromTo(".contact-bottle", { y: 120, rotate: 14 }, { y: -30, rotate: -5, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom bottom", scrub: 0.5 } });

  /* Cards: rise in, then drift inside their frame */
  $$(".card").forEach(function (c) {
    gsap.from($(".card-open", c), { y: 90, scale: 0.94, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 90%", once: true } });
    gsap.fromTo($(".card-media", c), { "--drift": "-4%" }, { "--drift": "4%", ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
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
