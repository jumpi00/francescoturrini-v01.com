/* Francesco Turrini — concept. Nessuna libreria esterna. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
    sget(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
    sset(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
  };

  /* ---------- Lingua ---------- */
  const detect = () => {
    const saved = store.get("ft-lang");
    if (saved === "it" || saved === "en") return saved;
    const langs = navigator.languages || [navigator.language || "en"];
    return langs.some((l) => String(l).toLowerCase().startsWith("it")) ? "it" : "en";
  };
  let lang = detect();
  const t = (key, vars = {}) => {
    let s = (I18N[lang] && I18N[lang][key]) || (I18N.it[key] ?? key);
    s = s.replace("{studio}", SITE.studio);
    for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
    return s;
  };
  const L = (obj) => (obj ? obj[lang] ?? obj.it : "");

  /* ---------- Link: onda di colore che attraversa le lettere al passaggio ---------- */
  /* macchia grigia che segue il mouse sulle lettere dei link */
  const WAVE_R = 4.5; // raggio in "lettere" (circa 5 lettere per lato)
  const waveMove = (e) => {
    const a = e.currentTarget, chs = a.querySelectorAll(".ch");
    if (!chs.length) return;
    const btn = false; // tutti i pulsanti ora sono a contorno: stessa macchia grigia dei link
    const em = parseFloat(getComputedStyle(chs[0]).fontSize) * .6;
    chs.forEach((c) => {
      const r = c.getBoundingClientRect();
      const d = Math.hypot((r.left + r.width / 2 - e.clientX) / (em * WAVE_R), (r.top + r.height / 2 - e.clientY) / (em * 2.2));
      const k = Math.min(1, Math.max(0, 1 - d) * 1.7); // nucleo pieno di grigio, bordi sfumati
      const g = Math.round(k * k * (3 - 2 * k) * 100); // 0..100, sfumatura morbida
      if (!g) { c.style.color = ""; return; }
      c.style.transitionDuration = ".12s";
      c.style.color = btn ? `rgba(255,255,255,${(1 - g * .5 / 100).toFixed(2)})` : `color-mix(in srgb, var(--muted) ${g}%, var(--accent))`;
    });
  };
  const waveLeave = (e) => e.currentTarget.querySelectorAll(".ch").forEach((c) => { c.style.color = ""; c.style.transitionDuration = ""; });
  const waveLinks = () => {
    const targets = new Set();
    const textOnly = (el) => [...el.childNodes].every((n) => n.nodeType === 3) && el.textContent.trim();
    $$("main a, footer a, .nav a").forEach((a) => {
      if (a.matches(".hero__cell--cta")) return; // cella arancio al passaggio: testo bianco, niente effetto lettere
      if (textOnly(a)) targets.add(a);
      else $$(":scope > span", a).forEach((sp) => { if (textOnly(sp)) targets.add(sp); });
    });
    targets.forEach((el) => {
      const txt = el.textContent;
      const link = el.closest("a");
      if (!link.classList.contains("wave") && matchMedia("(hover: hover)").matches) {
        link.addEventListener("pointermove", waveMove);
        link.addEventListener("pointerleave", waveLeave);
      }
      link.classList.add("wave");
      el.textContent = "";
      [...txt].forEach((c, i) => {
        const s = document.createElement("span");
        s.className = "ch";
        s.style.setProperty("--i", i);
        s.textContent = c;
        el.appendChild(s);
      });
    });
  };
  const applyLang = () => {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    fillSite();
    $$("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    $$("[data-i18n-alt]").forEach((el) => el.setAttribute("alt", t(el.dataset.i18nAlt)));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    if (document.body.dataset.page === "home") {
      renderWorks();
      const tag = $(".hero__tag span");
      if (tag) tag.textContent = `${L(PROJECTS[0].title)} · ${PROJECTS[0].year}`;
      const coverImgAlt = $(".cover__img");
      if (coverImgAlt) coverImgAlt.alt = t("img.alt", { title: L(PROJECTS[0].title), place: L(PROJECTS[0].place) });
      const st = $("[data-stage]");
      if (st && st.classList.contains("is-done")) $(".stage__count", st).innerHTML = `${t("draw.done")} <b class="found">4</b>/4`;
      // striscia che scorre (stile Heron): due copie per un loop continuo
      const mq = $(".marquee__track");
      if (mq) {
        const items = t("marquee.items").split("|").map((x) => `<span class="mq"><i></i>${x}</span>`).join("");
        mq.innerHTML = items + items;
      }
    }
    if (document.body.dataset.page === "project") { renderProject(); }
    document.title = document.body.dataset.page === "project" && current ? `${L(current.title)} — ${SITE.name}` : document.body.dataset.page === "legal" ? `${t("footer.legal")} — ${SITE.name}` : t("meta.title");
    splitAll();
    waveLinks();
    requestAnimationFrame(() => { measureWorks(); onScroll(); });
  };
  $$(".lang button").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.lang === lang) return;
      lang = b.dataset.lang;
      store.set("ft-lang", lang);
      applyLang();
    })
  );

  /* ---------- Testo a righe (stile PDA) ---------- */
  const splitEl = (el) => {
    if (!el.dataset.src) el.dataset.src = el.textContent.trim();
    const words = el.dataset.src.split(/\s+/);
    el.textContent = "";
    const spans = words.map((w, i) => {
      const s = document.createElement("span");
      s.textContent = w + (i < words.length - 1 ? " " : "");
      el.appendChild(s);
      return s;
    });
    const lines = [];
    let top = null;
    spans.forEach((s) => {
      const y = s.offsetTop;
      if (top === null || Math.abs(y - top) > 4) { lines.push([]); top = y; }
      lines[lines.length - 1].push(s.textContent);
    });
    el.textContent = "";
    lines.forEach((ln, i) => {
      const outer = document.createElement("span");
      outer.className = "ln";
      const inner = document.createElement("span");
      if (el.classList.contains("scrub")) ln.forEach((w) => { const ws = document.createElement("span"); ws.className = "w"; ws.textContent = w; inner.appendChild(ws); });
      else inner.textContent = ln.join("");
      inner.style.transitionDelay = `${i * 90 + (+el.dataset.delay || 0)}ms`;
      outer.appendChild(inner);
      el.appendChild(outer);
    });
    el.setAttribute("aria-label", el.dataset.src);
  };
  const splitAll = () => {
    $$(".split").forEach((el) => {
      if (el.hasAttribute("data-i18n")) delete el.dataset.src; // testo cambiato con la lingua
      splitEl(el);
    });
  };
  let rw;
  addEventListener("resize", () => { clearTimeout(rw); rw = setTimeout(() => { $$(".split").forEach(splitEl); measureWorks(); onScroll(); }, 200); });

  /* ---------- Rivelazioni allo scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  const observeReveals = () => $$(".split:not(.is-in), .fade:not(.is-in), [data-reveal]:not(.is-in)").forEach((el) => io.observe(el));

  /* ---------- Cambi di tono (bianco/nero) ---------- */
  const toneEls = $$("main [data-tone], footer[data-tone]");
  const toneIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) document.body.dataset.tone = e.target.dataset.tone; });
  }, { rootMargin: "-50% 0px -50% 0px" });
  toneEls.forEach((el) => toneIO.observe(el));

  /* ---------- Contatori (stile KS) ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, dur = reduced ? 0 : 1600, t0 = performance.now();
      const step = (now) => {
        const p = dur ? Math.min(1, (now - t0) / dur) : 1;
        el.firstChild.nodeValue = String(Math.round(to * (1 - Math.pow(1 - p, 3)))).padStart(String(to).length, "0");
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: .6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Menu ---------- */
  const burger = $(".burger"), nav = $(".nav");
  const closeMenu = () => { burger?.setAttribute("aria-expanded", "false"); nav?.classList.remove("is-open"); document.body.classList.remove("is-locked"); };
  burger?.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", String(open));
    $(".head")?.classList.remove("is-hidden");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  });
  $$(".nav a").forEach((a) => a.addEventListener("click", closeMenu));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* Voce di menu attiva */
  const sections = $$("main section[id]");
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      $$(".nav a").forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navIO.observe(s));

  /* ---------- Puntatore: croce + coordinate, segue il mouse senza ritardo ---------- */
  /* ---------- Scia del cursore: linea rossa ad angoli retti che segue il mouse ---------- */
  let trailAdd = () => {};
  if (finePointer && !reduced) {
    const cv = document.createElement("canvas");
    cv.className = "trail"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#ff4a1c";
    let pts = [], raf = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
    size(); addEventListener("resize", size);
    const LIFE = 520, STEP = 16;           // durata della scia (ms) e passo minimo tra due vertici (px)
    trailAdd = (x, y) => {
      const now = performance.now(), last = pts[pts.length - 1];
      if (last && Math.abs(x - last.x) + Math.abs(y - last.y) < STEP) return;
      // spezzata ortogonale: prima in orizzontale, poi in verticale (angoli netti, come una linea a squadra)
      if (last) pts.push({ x, y: last.y, t: now });
      pts.push({ x, y, t: now });
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const draw = () => {
      const now = performance.now();
      pts = pts.filter((p) => now - p.t < LIFE);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.strokeStyle = accent; ctx.lineWidth = 1.5; ctx.lineJoin = "miter"; ctx.lineCap = "butt";
      for (let i = 1; i < pts.length; i++) {
        ctx.globalAlpha = Math.max(0, 1 - (now - pts[i].t) / LIFE);
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = pts.length > 1 ? requestAnimationFrame(draw) : (ctx.clearRect(0, 0, innerWidth, innerHeight), 0);
    };
  }

  const pointer = $(".pointer");
  if (pointer && finePointer && !reduced) {
    const coord = $(".pointer__coord", pointer);
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      pointer.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      coord.textContent = `X:${Math.round(e.clientX)}PX\nY:${Math.round(e.clientY + scrollY)}PX`;
      pointer.classList.add("is-on");
      pointer.classList.toggle("no-coord", !!(e.target.closest && e.target.closest(".contact")));   // in Contatti niente coordinate
      trailAdd(e.clientX, e.clientY);
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => pointer.classList.remove("is-on"));
    document.addEventListener("pointerover", (e) => {
      pointer.classList.toggle("is-hover", !!e.target.closest("a, button, .card"));
    });
  }

  /* ---------- Progetti: scorrimento orizzontale ---------- */
  const works = $(".works"), track = $(".works__track"), bar = $(".works__progress i"), counter = $(".works__count .big");
  let travel = 0;
  const horizontal = () => innerWidth > 768;
  const measureWorks = () => {
    if (!works || !track) return;
    if (!horizontal()) { works.style.removeProperty("--works-h"); track.style.transform = ""; return; }
    travel = Math.max(0, track.scrollWidth - innerWidth);
    works.style.setProperty("--works-h", `${innerHeight + travel}px`);
  };

  const filterWorks = (cat) => {
    $$(".filters button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === cat)));
    $$(".card[data-cat]").forEach((c) => {
      const off = cat !== "all" && c.dataset.cat !== cat;
      c.classList.toggle("is-dim", off);
      c.setAttribute("aria-hidden", String(off));
      c.tabIndex = off ? -1 : 0;
    });
  };

  const renderWorks = () => {
    if (!track) return;
    const counts = PROJECTS.reduce((a, p) => ((a[p.cat] = (a[p.cat] || 0) + 1), a), {});
    const filters = $(".filters");
    const active = $(".filters button[aria-pressed='true']")?.dataset.cat || "all";
    filters.innerHTML =
      `<button type="button" data-cat="all" aria-pressed="false">${t("works.all")}<sup>${PROJECTS.length}</sup></button>` +
      Object.keys(counts).map((c) => `<button type="button" data-cat="${c}" aria-pressed="false">${L(CATEGORIES[c])}<sup>${counts[c]}</sup></button>`).join("");
    $$("button", filters).forEach((b) => b.addEventListener("click", () => filterWorks(b.dataset.cat)));

    track.innerHTML = PROJECTS.map((p, i) => {
      const n = String(i + 1).padStart(2, "0");
      return `<a class="card" data-cat="${p.cat}" href="progetto.html?p=${p.slug}">
        <div class="card__media">
          <span class="card__no">N°${n}</span>
          <img src="${p.cover}" alt="${t("img.alt", { title: L(p.title), place: L(p.place) })}" loading="lazy" decoding="async">
          <span class="card__open"><span>${t("works.open")}</span><i class="sq" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 12.5l9-9M5.5 3.5h7v7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></i></span>
        </div>
        <div class="card__meta">
          <h3 class="card__title">${L(p.title)}</h3>
          <span class="card__info label">${L(p.place)} · ${p.year}</span>
          <p class="card__tag">${L(CATEGORIES[p.cat])} — ${L(p.tagline)}</p>
        </div>
      </a>`;
    }).join("") +
      `<div class="card card--end"><p class="lead">${t("contact.title")}</p><a class="link-arrow" href="#contact"><span>${t("nav.cta")}</span><i class="sq" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 12.5l9-9M5.5 3.5h7v7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></i></a></div>`;
    filterWorks(active);
    $(".works__count .small") && ($(".works__count .small").textContent = `/ ${String(PROJECTS.length).padStart(2, "0")}`);
  };

  /* ---------- Scroll: header, parallasse, orizzontale ---------- */
  const head = $(".head"), coverImg = $(".cover__img"), coverText = $(".statement__big"), scrubEl = $(".statement__text.scrub"), bandImg = $(".band img");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (head) head.classList.toggle("is-hidden", y > lastY && y > 400 && !nav?.classList.contains("is-open"));
    lastY = y;
    if (coverImg) {
      const r = coverImg.parentElement.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, 1 - r.top / (innerHeight * .6))); // 0 = foto ancora lontana, 1 = foto che copre il testo
      if (!reduced) coverImg.style.transform = `scale(${1.08 - k * .08})`;
      if (coverText) coverText.style.opacity = String(1 - k * .85);
    }
    // testo che si "accende" parola per parola mentre scorri (stile PDA)
    if (scrubEl) {
      const ws = scrubEl.querySelectorAll(".w");
      if (ws.length) {
        const mob = innerWidth <= 768, from = innerHeight * (mob ? .96 : .88), span = innerHeight * (mob ? .62 : .34); // una parola si accende risalendo dall'88% al 54% dello schermo
        ws.forEach((w) => {
          const top = w.getBoundingClientRect().top;
          const k = reduced ? 1 : Math.min(1, Math.max(0, (from - top) / span));
          w.style.opacity = String(.14 + .86 * k * k * (3 - 2 * k)); // smoothstep: sfumatura morbida
        });
      }
    }
    if (!reduced && bandImg) {
      const r = bandImg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) bandImg.style.transform = `translateY(${(r.top / innerHeight) * -60}px)`;
    }
    if (works && track && horizontal()) {
      const r = works.getBoundingClientRect();
      const p = travel ? Math.min(1, Math.max(0, -r.top / travel)) : 0;
      track.style.transform = `translate3d(${-p * travel}px,0,0)`;
      if (bar) bar.style.width = `${p * 100}%`;
      if (counter) counter.textContent = String(Math.min(PROJECTS.length, Math.floor(p * PROJECTS.length) + 1)).padStart(2, "0");
    }
  };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });

  /* ---------- Hero: la casa si disegna durante il caricamento (stile Heron) ---------- */
  const stage = $("[data-stage]");
  // il disegno occupa tutto lo spazio libero della prima schermata, mantenendo le proporzioni
  const fitArt = () => {
    const art = stage && $(".stage__art", stage), bar = stage && $(".stage__bar", stage);
    if (!art) return;
    if (innerWidth <= 768) { art.style.width = ""; art.style.marginLeft = ""; return; }
    const avail = stage.clientHeight - (bar ? bar.offsetHeight : 0) - 46; // margini sopra/sotto il disegno
    art.style.width = `${Math.max(320, Math.min(stage.clientWidth, avail * 1600 / 760))}px`;
  };
  fitArt();
  addEventListener("resize", fitArt);
  addEventListener("load", fitArt);
  if (document.fonts) document.fonts.ready.then(fitArt);
  const runDrawing = () => new Promise((resolve) => {
    const seen = store.sget("ft-drawn");
    if (!stage || reduced) {
      document.body.classList.toggle("is-loading", false);
      if (stage) stage.classList.toggle("is-drawing", false);
      return resolve();
    }
    if (seen) document.body.classList.toggle("is-loading", false);
    if (innerWidth <= 768) {
      document.body.classList.remove("is-loading");
      stage.classList.add("is-wipe");
      stage.classList.remove("is-drawing");
      requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("is-wiped")));
      store.sset("ft-drawn", "1");
      setTimeout(() => { stage.classList.remove("is-wipe", "is-wiped"); resolve(); }, 1700);
      return;
    }
    fitArt();
    const paths = $$(".draw__lines path", stage);
    const total = seen ? 1400 : 3200;              // al secondo giro piu veloce
    const lineDur = seen ? 500 : 700;              // durata di ogni singola linea

    // stile Heron: le linee compaiono da sinistra a destra, al passo della barra arancio
    const art = $(".stage__art", stage);
    const box = paths.map((p) => { try { return p.getBBox(); } catch { return { x: 0, width: 0 }; } });
    const minX = Math.min(...box.map((b) => b.x)), maxX = Math.max(...box.map((b) => b.x + b.width));
    const span = Math.max(1, maxX - minX), sweep = total - lineDur - 150;
    paths.forEach((p, i) => {
      const x = (box[i].x - minX) / span;          // 0 = bordo sinistro del disegno
      p.style.transitionDuration = `${lineDur}ms`;
      p.style.transitionDelay = `${Math.round(x * sweep + Math.random() * 120)}ms`;
    });

    // overlay: percentuale, linea arancio, scheda e registro che si compilano
    const hero = $(".hero"), loader = $(".loader");
    const pctEl = loader && $(".loader__pct", loader), scan = loader && $(".loader__scan", loader);
    let infoRows = [], logRows = [];
    if (loader && !seen) {
      const hr = hero.getBoundingClientRect(), ar = art.getBoundingClientRect();
      loader.style.setProperty("--scan-y", `${Math.round(ar.top - hr.top + ar.height * .52)}px`);
      loader.style.setProperty("--stage-b", `${Math.round(stage.getBoundingClientRect().bottom - hr.top)}px`);
      const info = $(".loader__info", loader), log = $(".loader__log", loader);
      info.innerHTML = `<span class="w">${t("loader.welcome")}</span>` +
        t("loader.info").split("||").map((r) => { const [k, v] = r.split("|"); return `<span class="r"><span>${k}</span><span>: ${v}</span></span>`; }).join("");
      log.innerHTML = t("loader.log").split("|").map((x, i) => `<li><b>${String(i + 1).padStart(3, "0")}</b>${x}</li>`).join("");
      infoRows = [...info.children]; logRows = [...log.children];
    }
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / total);
      if (scan) { scan.style.setProperty("--p", `${k * 100}%`); pctEl.textContent = `${Math.round(k * 100)}%`; }
      infoRows.forEach((r, i) => r.classList.toggle("on", k > .04 + i * .08));
      logRows.forEach((r, i) => r.classList.toggle("on", k > .1 + i * (.85 / logRows.length)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(() => requestAnimationFrame(() => { stage.classList.remove("is-drawing"); requestAnimationFrame(tick); }));
    const finish = () => {
      store.sset("ft-drawn", "1");
      document.body.classList.remove("is-loading");
      paths.forEach((p) => { p.style.transitionDelay = ""; p.style.transitionDuration = ""; });
      resolve();
    };
    // fine caricamento (stile Heron): il render si apre come una fascia che parte dalla linea arancio
    const reveal = () => {
      const svg = $("svg.draw", stage), layers = $$(".draw__render, .draw__shade", stage);
      if (seen || !svg || !loader) return finish();
      const NS = "http://www.w3.org/2000/svg";
      let defs = $("defs", svg); if (!defs) { defs = document.createElementNS(NS, "defs"); svg.prepend(defs); }
      const cp = document.createElementNS(NS, "clipPath"); cp.id = "revealClip";
      const rect = document.createElementNS(NS, "rect"); rect.setAttribute("x", "-50"); rect.setAttribute("width", "1700");
      cp.appendChild(rect); defs.appendChild(cp);
      layers.forEach((g) => g.setAttribute("clip-path", "url(#revealClip)"));
      document.body.classList.add("is-revealing");
      const hr = $(".hero").getBoundingClientRect(), ar = art.getBoundingClientRect();
      const top = $(".loader__band--t", loader), bot = $(".loader__band--b", loader);
      const cy = 760 * .52, scale = ar.height / 760, offY = ar.top - hr.top;
      const dur = 1100, t1 = performance.now(), ease = (x) => 1 - Math.pow(1 - x, 3);
      const frame = (now) => {
        const k = ease(Math.min(1, (now - t1) / dur)), half = k * 760 * .62;
        rect.setAttribute("y", (cy - half).toFixed(1)); rect.setAttribute("height", (half * 2).toFixed(1));
        if (top) top.style.transform = `translateY(${(offY + (cy - half) * scale).toFixed(1)}px)`;
        if (bot) bot.style.transform = `translateY(${(offY + (cy + half) * scale).toFixed(1)}px)`;
        if (k < 1) return requestAnimationFrame(frame);
        layers.forEach((g) => g.removeAttribute("clip-path")); cp.remove();
        document.body.classList.remove("is-revealing");
        finish();
      };
      requestAnimationFrame(frame);
    };
    setTimeout(reveal, total + 150);
  });

  /* Gioco: trascina per selezionare un'area e trovare i dettagli */
  if (stage) {
    const art = $(".stage__art", stage), sel = $(".select", stage), found = new Set();
    const spots = $$(".spot", stage);
    const openNote = (n, on = true) => {
      const note = $(`.note[data-note="${n}"]`, stage), spot = $(`.spot[data-spot="${n}"]`, stage);
      // su schermi piccoli una nota alla volta
      if (on && matchMedia("(max-width: 768px)").matches) {
        $$(".note.is-open", stage).forEach((o) => { if (o !== note) { o.classList.toggle("is-open", false); $(`.spot[data-spot="${o.dataset.note}"]`, stage).setAttribute("aria-expanded", "false"); } });
      }
      note.classList.toggle("is-open", on);
      spot.setAttribute("aria-expanded", String(on));
      if (on && !found.has(n)) {
        found.add(n); spot.classList.add("is-found");
        $(".found", stage).textContent = found.size;
        if (found.size === spots.length) {
          stage.classList.add("is-done");
          $(".stage__count", stage).innerHTML = `${t("draw.done")} <b class="found">${found.size}</b>/${spots.length}`;
        }
      }
    };
    spots.forEach((sp) => sp.addEventListener("click", (e) => {
      e.stopPropagation();
      const n = sp.dataset.spot;
      openNote(n, !$(`.note[data-note="${n}"]`, stage).classList.contains("is-open"));
    }));
    $$(".note__x", stage).forEach((x) => x.addEventListener("click", (e) => { e.stopPropagation(); openNote(x.parentElement.dataset.note, false); }));

    let start0 = null;
    art.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest(".spot, .note")) return;
      const r = art.getBoundingClientRect();
      start0 = { x: e.clientX - r.left, y: e.clientY - r.top };
      art.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
    });
    art.addEventListener("pointermove", (e) => {
      if (!start0) return;
      const r = art.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top));
      Object.assign(sel.style, { left: `${Math.min(x, start0.x)}px`, top: `${Math.min(y, start0.y)}px`, width: `${Math.abs(x - start0.x)}px`, height: `${Math.abs(y - start0.y)}px` });
      sel.classList.add("is-on");
      const sr = sel.getBoundingClientRect();
      spots.forEach((sp) => {
        const bb = sp.getBoundingClientRect(), cx = bb.left + bb.width / 2, cy = bb.top + bb.height / 2;
        if (cx > sr.left && cx < sr.right && cy > sr.top && cy < sr.bottom) openNote(sp.dataset.spot, true);
      });
    });
    const end = () => {
      if (!start0) return;
      start0 = null; stage.classList.remove("is-dragging");
      setTimeout(() => sel.classList.remove("is-on"), 450);
    };
    art.addEventListener("pointerup", end);
    art.addEventListener("pointercancel", end);
  }

  /* ---------- Pagina progetto ---------- */
  let current = null;
  const renderProject = () => {
    const slug = new URLSearchParams(location.search).get("p");
    const i = Math.max(0, PROJECTS.findIndex((p) => p.slug === slug));
    current = PROJECTS[i];
    const p = current, next = PROJECTS[(i + 1) % PROJECTS.length];
    const alt = t("img.alt", { title: L(p.title), place: L(p.place) });
    if (!$(".p-hero img").dataset.ready) $(".p-hero img").setAttribute("fetchpriority", "high");
    $(".p-hero img").src = p.cover; $(".p-hero img").alt = alt;
    $(".p-hero .label").textContent = `N°${String(i + 1).padStart(2, "0")} · ${L(CATEGORIES[p.cat])}`;
    const title = $(".p-hero__title"); title.dataset.src = L(p.title); title.textContent = L(p.title);
    $(".p-hero__tag").textContent = L(p.tagline);
    $(".p-data__list").innerHTML = [
      ["project.place", L(p.place)], ["project.year", p.year], ["project.status", L(p.status)],
      ["project.client", L(p.client)], ["project.studio", `<a href="${SITE.studioUrl}" target="_blank" rel="noopener">${SITE.studio} ↗</a>`], ["project.photo", p.photo],
    ].map(([k, v]) => `<div><dt class="label">${t(k)}</dt><dd>${v}</dd></div>`).join("");
    const lead = $(".p-text__lead"); lead.dataset.src = L(p.text)[0]; lead.textContent = L(p.text)[0];
    $(".p-text__cols").innerHTML = L(p.text).slice(1).map((x) => `<p>${x}</p>`).join("") || "";
    $(".p-gallery__strip").innerHTML = p.gallery.map((src, k) =>
      `<figure><img src="${src}" alt="${alt} — ${k + 1}" loading="lazy" decoding="async"><figcaption>${String(k + 1).padStart(2, "0")} / ${String(p.gallery.length).padStart(2, "0")}</figcaption></figure>`).join("");
    $(".p-next").href = `progetto.html?p=${next.slug}`;
    const nt = $(".p-next__title"); nt.dataset.src = L(next.title); nt.textContent = L(next.title);
    $(".p-next__img").src = next.cover; $(".p-next__img").alt = "";
  };
  $$(".p-gallery__nav button").forEach((b) => b.addEventListener("click", () => {
    const strip = $(".p-gallery__strip");
    strip.scrollBy({ left: (b.dataset.dir === "next" ? 1 : -1) * strip.clientWidth * .7, behavior: reduced ? "auto" : "smooth" });
  }));

  /* ---------- Pagina legale: cancella le preferenze salvate ---------- */
  $$("[data-reset-prefs]").forEach((b) => b.addEventListener("click", () => {
    try { localStorage.removeItem("ft-lang"); } catch {}
    try { sessionStorage.removeItem("ft-drawn"); } catch {}
    $$("[data-reset-done]").forEach((el) => { el.hidden = false; });
  }));

  /* ---------- Contatti: tavolo da disegno col mouse ---------- */
  const cSec = $(".contact");
  if (cSec && document.body.dataset.page === "home") {
    // desktop: tavolo da disegno; sotto il mouse compaiono la griglia e una pianta nascosta
    if (matchMedia("(hover: hover)").matches && !reduced) {
      const stick = $(".contact__stick"), board = $(".contact__board");
      cSec.addEventListener("pointermove", (e) => {
        const r = stick.getBoundingClientRect();
        board.style.setProperty("--cx", `${e.clientX - r.left}px`); board.style.setProperty("--cy", `${e.clientY - r.top}px`);
        stick.classList.add("is-hover");
      });
      cSec.addEventListener("pointerleave", () => stick.classList.remove("is-hover"));
    }
  }

  /* ---------- Footer: TURRINI si colora sotto il mouse con un cerchio "pixelato" (fatto di quadrati) ---------- */
  $$(".foot__wordbox").forEach((box) => {
    const word = $(".foot__word", box);
    if (!word || !finePointer) return;
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#ff4a1c";
    const CELL = 20, R = 12, SIZE = (2 * R + 1) * CELL;
    // un disco di quadrati per ogni raggio 0..R (si costruisce una volta sola)
    const disks = Array.from({ length: R + 1 }, (_, n) => {
      let rects = "";
      for (let i = 0; i <= 2 * R; i++) for (let j = 0; j <= 2 * R; j++) {
        const dx = i - R, dy = j - R;
        if (n > 0 && dx * dx + dy * dy <= n * n + n * .6) rects += `<rect x="${i * CELL}" y="${j * CELL}" width="${CELL}" height="${CELL}"/>`;
      }
      return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${SIZE}' height='${SIZE}' fill='${accent}' shape-rendering='crispEdges'>${rects}</svg>`)}")`;
    });
    let n = 0, target = 0, timer = 0, x = 0, y = 0;
    const paint = () => {
      word.style.backgroundImage = disks[n];
      word.style.backgroundSize = `${SIZE}px ${SIZE}px`;
      // centro agganciato alla griglia dei quadrati: i "pixel" restano fermi mentre il mouse si muove
      const cx = Math.round(x / CELL) * CELL, cy = Math.round(y / CELL) * CELL;
      word.style.backgroundPosition = `${cx - SIZE / 2}px ${cy - SIZE / 2}px`;
    };
    const step = () => {
      if (n !== target) { n += n < target ? 1 : -1; paint(); timer = setTimeout(step, 22); } else timer = 0;
    };
    word.addEventListener("pointermove", (e) => {
      const r = word.getBoundingClientRect();
      x = e.clientX - r.left; y = e.clientY - r.top;
      target = R; paint();
      if (!timer) step();
    });
    word.addEventListener("pointerleave", () => { target = 0; if (!timer) step(); });
  });

  /* ---------- Menu: al passaggio la cella si riempie di nero "a pixel" (stile Heron) ---------- */
  if (finePointer && !reduced) {
    $$(".nav a:not(.nav__cta-mobile)").forEach((a) => {
      const cv = document.createElement("canvas"); cv.className = "nav__px"; cv.setAttribute("aria-hidden", "true");
      a.prepend(cv);
      const ctx = cv.getContext("2d"), CELL = 7;
      let order = [], cols = 0, rows = 0, p = 0, target = 0, raf = 0, last = 0, color = "#0f0f0e";
      const setup = () => {
        const r = a.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
        cv.width = Math.ceil(r.width * dpr); cv.height = Math.ceil(r.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(r.width / CELL); rows = Math.ceil(r.height / CELL);
        // ordine da sinistra a destra: colonna + un po' di casualità (resta "a pixel" ma avanza come un fronte)
        const key = Array.from({ length: cols * rows }, (_, i) => (i % cols) / cols + Math.random() * .28);
        order = Array.from({ length: cols * rows }, (_, i) => i).sort((x, y) => key[x] - key[y]);
      };
      let leaving = false;
      const draw = () => {
        ctx.clearRect(0, 0, cols * CELL, rows * CELL);
        ctx.fillStyle = color;
        const N = order.length, n = Math.round(p * N);
        // entrando si accendono da sinistra; uscendo si spengono sempre da sinistra
        const from = leaving ? N - n : 0, to = leaving ? N : n;
        for (let i = from; i < to; i++) { const c = order[i]; ctx.fillRect((c % cols) * CELL, Math.floor(c / cols) * CELL, CELL, CELL); }
        a.classList.toggle("is-px", p > .55);
      };
      const loop = (now) => {
        const dt = Math.min(50, now - (last || now)); last = now;
        p += Math.sign(target - p) * dt / 260;                 // ~0,26 s per riempire o svuotare
        if ((target === 1 && p >= 1) || (target === 0 && p <= 0)) { p = target; draw(); raf = 0; last = 0; return; }
        draw(); raf = requestAnimationFrame(loop);
      };
      a.addEventListener("pointerenter", () => {
        if (!order.length) setup();
        color = getComputedStyle(document.body).getPropertyValue("--fg").trim() || color;
        leaving = false; target = 1; if (!raf) raf = requestAnimationFrame(loop);
      });
      a.addEventListener("pointerleave", () => { leaving = true; target = 0; if (!raf) raf = requestAnimationFrame(loop); });
      addEventListener("resize", () => { order = []; });
    });
  }

  /* ---------- Avvio ---------- */
  const arrow = '<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
  const fillSite = () => $$("[data-site]").forEach((el) => {
    const k = el.dataset.site;
    if (k === "email") { el.textContent = SITE.email; el.href = `mailto:${SITE.email}`; }
    else if (k === "phone") { el.textContent = SITE.phone; el.href = `tel:${SITE.phone.replace(/\s/g, "")}`; }
    else if (k === "studio" && el.tagName === "A") { el.textContent = SITE.studio; el.href = SITE.studioUrl; }
    else el.textContent = typeof SITE[k] === "object" ? L(SITE[k]) : SITE[k];
  });
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  const start = async () => {
    applyLang();
    await (document.fonts ? document.fonts.ready : Promise.resolve());
    splitAll(); measureWorks(); onScroll();
    await runDrawing();
    setTimeout(() => {
      $(".p-hero")?.classList.add("is-in");
      // ciò che è già visibile al caricamento si rivela subito
      $$(".split, .fade, [data-reveal]").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); });
      observeReveals();
    }, 120);
  };
  start();
  addEventListener("load", () => { measureWorks(); onScroll(); });
})();
