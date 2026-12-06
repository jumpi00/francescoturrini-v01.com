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
  // descrizione della foto k di un progetto (0 = copertina); se manca, il testo generico
  const altOf = (p, k = 0) => (L(p.alt) || [])[k] || t("img.alt", { title: L(p.title), place: L(p.place) });

  /* ---------- Link: onda di colore che attraversa le lettere al passaggio ---------- */
  /* macchia grigia che segue il mouse sulle lettere dei link */
  const WAVE_R = 4.5; // raggio in "lettere" (circa 5 lettere per lato)
  const waveMove = (e) => {
    const a = e.currentTarget, chs = a.querySelectorAll(".ch");
    if (!chs.length) return;
    const btn = false; // tutti i pulsanti ora sono a contorno: stessa macchia grigia dei link
    const em = parseFloat(getComputedStyle(chs[0]).fontSize) * .6;
    // la quota sotto il link segue la stessa macchia grigia
    a.style.setProperty("--lx", `${(e.clientX - a.getBoundingClientRect().left).toFixed(1)}px`);
    a.style.setProperty("--lr", `${(em * WAVE_R).toFixed(1)}px`);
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
  const waveLeave = (e) => (e.currentTarget.style.setProperty("--lx", "-9999px"), e.currentTarget).querySelectorAll(".ch").forEach((c) => { c.style.color = ""; c.style.transitionDuration = ""; });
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
      if (coverImgAlt) coverImgAlt.alt = altOf(PROJECTS[0]);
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
    document.title = document.body.dataset.page === "project" && current ? `${L(current.title)} — ${SITE.name}` : document.body.dataset.page === "legal" ? `${t("footer.legal")} — ${SITE.name}` : document.body.dataset.page === "notfound" ? `404 — ${SITE.name}` : t("meta.title");
    if (typeof refreshMotion === "function") refreshMotion();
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
    if (!el.dataset.src) { const sr0 = el.querySelector(":scope > .visually-hidden"); el.dataset.src = (sr0 ? sr0.textContent : el.textContent).trim(); }   // gia spezzato: la frase intera e nella copia per i lettori di schermo
    const words = el.dataset.src.split(/[ \t\n\r]+/);   // lo spazio unificatore tiene unite due parole (es. "in mente")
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
    el.removeAttribute("aria-label");
    el.querySelectorAll(".ln").forEach((ln) => ln.setAttribute("aria-hidden", "true"));
    const sr = document.createElement("span"); sr.className = "visually-hidden"; sr.textContent = el.dataset.src; el.appendChild(sr);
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
          <img src="${p.cover}" alt="${altOf(p).replace(/"/g, "&quot;")}" loading="lazy" decoding="async">
          <span class="card__open"><span>${t("works.open")}</span><i class="sq" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M3.5 12.5l9-9M5.5 3.5h7v7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></i></span>
        </div>
        <div class="card__meta">
          <h3 class="card__title"${p.title.it === p.title.en ? ' lang="de"' : ""}>${L(p.title)}</h3>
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
  let lastY = scrollY, _vh = innerHeight, _vw = innerWidth;
  const stableVH = () => { if (innerWidth !== _vw) { _vw = innerWidth; _vh = innerHeight; } return _vh; };   // cambia solo se cambia la larghezza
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
        if (mob) {
          // mobile: avanzamento unico e continuo, parola dopo parola (non a righe intere);
          // altezza dello schermo fissata, cosi la barra del browser che compare/sparisce non fa saltare nulla
          const vh = stableVH(), r = scrubEl.getBoundingClientRect();
          const start = vh * .92, end = vh * .45;              // inizia quando il testo entra, finisce quando il fondo arriva a meta schermo
          const pr = reduced ? 1 : Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height)));
          const N = ws.length, SOFT = 5;                        // sfumatura lunga circa 5 parole
          ws.forEach((w, i) => {
            const k = Math.min(1, Math.max(0, (pr * (N + SOFT) - i) / SOFT));
            w.style.opacity = String(.14 + .86 * k * k * (3 - 2 * k));
          });
          return scrubRest();
        }
        ws.forEach((w) => {
          const top = w.getBoundingClientRect().top;
          const k = reduced ? 1 : Math.min(1, Math.max(0, (from - top) / span));
          w.style.opacity = String(.14 + .86 * k * k * (3 - 2 * k)); // smoothstep: sfumatura morbida
        });
      }
    }
    scrubRest();
  };
  const scrubRest = () => {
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
    // il caricamento completo parte a ogni apertura della home;
    // si salta solo tornando indietro dal browser o aprendo un link a una sezione (es. #contact)
    const navType = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0] || {}).type;
    const seen = !!location.hash || navType === "back_forward";
    if (!stage || reduced) {
      document.body.classList.toggle("is-loading", false);
      if (stage) stage.classList.toggle("is-drawing", false);
      return resolve();
    }
    if (seen) document.body.classList.toggle("is-loading", false);
    if (innerWidth <= 768) {
      // da mobile niente caricamento: disegno, nome e testata compaiono tutti insieme, subito
      document.body.classList.add("no-intro");
      stage.classList.remove("is-drawing");
      document.body.classList.remove("is-loading");
      store.sset("ft-drawn", "1");
      requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("no-intro")));
      resolve();
      return;
    }
    fitArt();
    const paths = $$(".draw__lines path", stage);
    const art = $(".stage__art", stage), svg = $("svg.draw", stage);
    const hero = $(".hero"), loader = $(".loader");

    /* ---- seconda visita nella sessione: disegno rapido, senza caricamento ---- */
    if (seen || !loader || !svg) {
      const total = 1400, lineDur = 500;
      const box = paths.map((q) => { try { return q.getBBox(); } catch { return { x: 0, width: 0 }; } });
      const minX = Math.min(...box.map((b) => b.x)), maxX = Math.max(...box.map((b) => b.x + b.width)), span = Math.max(1, maxX - minX);
      paths.forEach((q, i) => { q.style.transitionDuration = `${lineDur}ms`; q.style.transitionDelay = `${Math.round((box[i].x - minX) / span * (total - lineDur) + Math.random() * 120)}ms`; });
      requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove("is-drawing")));
      setTimeout(() => {
        document.body.classList.remove("is-loading");
        paths.forEach((q) => { q.style.transitionDelay = ""; q.style.transitionDuration = ""; });
        resolve();
      }, total + 250);
      return;
    }

    /* ---- prima visita: caricamento ricostruito sul video di riferimento (vedi loader.html) ---- */
    const SPEED = 1.8;                         // velocita generale
    const T0 = 900, DRAW = 7500, T1 = T0 + DRAW, T2 = T1 + 200, OPEN = 1300;
    const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
    const easeIO = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const easeO = (x) => 1 - Math.pow(1 - x, 3), easeQ = (x) => 1 - Math.pow(1 - x, 4);

    // linee: le guida il tempo, non le transizioni CSS
    stage.classList.remove("is-drawing");
    paths.forEach((q) => { q.style.transition = "none"; q.style.strokeDashoffset = "1"; });
    const box = paths.map((q) => { try { return q.getBBox(); } catch { return { x: 0, width: 0 }; } });
    const minX = Math.min(...box.map((b) => b.x)), maxX = Math.max(...box.map((b) => b.x + b.width)), span = Math.max(1, maxX - minX);
    const plan = paths.map((q, i) => ({ q, start: T0 + 250 + (box[i].x - minX) / span * (DRAW - 1500) + Math.random() * 550, dur: 600 + Math.random() * 600 }));

    // copia del disegno finito sopra, scoperta a fascia con un ritaglio CSS (fluido)
    const topSvg = svg.cloneNode(true);
    topSvg.classList.add("draw--top"); topSvg.setAttribute("aria-hidden", "true");
    topSvg.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));   // niente id doppi: usa i filtri dell'originale
    topSvg.style.clipPath = "inset(50% 0 50% 0)";
    art.classList.add("is-band");
    svg.after(topSvg);

    // testi del caricamento
    const hr = hero.getBoundingClientRect(), ar = art.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    const scanY = ar.top - hr.top + ar.height * .52;
    loader.style.setProperty("--scan-y", `${Math.round(scanY)}px`);
    loader.style.setProperty("--stage-b", `${Math.round(sr.bottom - hr.top)}px`);
    const frameT = sr.top - hr.top, frameB = sr.bottom - hr.top;   // dove le due linee diventano i bordi
    const scan = $(".loader__scan", loader), pctEl = $(".loader__pct", loader);
    const eT = $(".loader__band--t", loader), eB = $(".loader__band--b", loader);
    const titleLines = $$(".loader__title span", loader).map((sp) => { const i = document.createElement("i"); i.textContent = sp.textContent; sp.textContent = ""; sp.appendChild(i); return i; });
    const info = $(".loader__info", loader), log = $(".loader__log", loader);
    info.innerHTML = `<span class="w on"><span class="tp" data-text="${t("loader.welcome")}"></span></span>` +
      t("loader.info").split("||").map((r) => { const [k, v] = r.split("|"); return `<span class="r on"><span class="tp" data-text="${k}"></span><span class="tp" data-text=": ${v}"></span></span>`; }).join("");
    log.innerHTML = t("loader.log").split("|").map((x, i) => `<li class="on"><b>${String(i + 1).padStart(3, "0")}</b><span class="tp" data-text="${x}"></span></li>`).join("");
    const types = $$(".tp", info), logTypes = $$(".tp", log), logNums = $$("b", log);
    const typeAt = (el, k) => {   // scrittura carattere per carattere: lo spazio del testo intero e gia riservato, nulla si sposta
      const full = el.dataset.text, n = Math.round(clamp(k) * full.length);
      if (!el._a) { el.textContent = ""; el._a = document.createTextNode(""); el._b = document.createElement("span"); el._b.className = "tp-rest"; el.append(el._a, el._b); el._n = -1; }
      if (el._n !== n) { el._n = n; el._a.data = full.slice(0, n); el._b.textContent = full.slice(n); }
      el.classList.toggle("done", k >= 1);
    };
    document.body.classList.add("is-heron");
    // durante il caricamento la pagina resta ferma in cima
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    scrollTo(0, 0);

    const t0 = performance.now();
    const frame = (now) => {
      const tt = (now - t0) * SPEED;
      plan.forEach((s) => { s.q.style.strokeDashoffset = (1 - easeIO(clamp((tt - s.start) / s.dur))).toFixed(4); });
      const pr = clamp((tt - T0) / DRAW);
      scan.style.setProperty("--p", `${(pr * 100).toFixed(2)}%`); pctEl.textContent = `${Math.floor(pr * 100)}%`;
      scan.style.opacity = tt < T0 || tt > T2 ? 0 : 1;
      titleLines.forEach((el, i) => { const k = easeO(clamp((tt - T0 - 250 - i * 220) / 1000)); el.style.transform = `translateY(${((1 - k) * 105).toFixed(1)}%)`; });
      info.style.setProperty("--u", `${(clamp((tt - T0 - 400) / 900) * 100).toFixed(1)}%`);
      types.forEach((el, i) => typeAt(el, (tt - T0 - 400 - i * 560) / 600));
      logTypes.forEach((el, i) => typeAt(el, (tt - T0 - 2800 - i * 560) / 460));
      logNums.forEach((el, i) => { el.style.opacity = tt > T0 + 2800 + i * 560 ? 1 : 0; });
      loader.classList.toggle("is-out", tt > T1);
      // fascia
      const o = easeO(clamp((tt - T2) / OPEN));   // apertura un po' piu lunga e morbida
      const yT = scanY - 24 + (frameT - (scanY - 24)) * (tt < T2 ? 0 : o);
      const yB = scanY + 24 + (frameB - (scanY + 24)) * (tt < T2 ? 0 : o);
      eT.style.opacity = eB.style.opacity = tt >= T2 ? 1 : 0;
      eT.style.transform = `translate3d(0, ${yT.toFixed(2)}px, 0)`; eB.style.transform = `translate3d(0, ${yB.toFixed(2)}px, 0)`;
      const ab = { top: ar.top - hr.top, bottom: ar.top - hr.top + ar.height };
      topSvg.style.clipPath = tt < T2 ? "inset(50% 0 50% 0)" : `inset(${Math.max(0, yT - ab.top).toFixed(2)}px 0 ${Math.max(0, ab.bottom - yB).toFixed(2)}px 0)`;
      if (tt < T2 + OPEN) return requestAnimationFrame(frame);
      // fine: il disegno finito resta, le linee diventano i bordi, arrivano testata e barra
      art.classList.add("no-tr");
      topSvg.remove(); art.classList.remove("is-band");
      paths.forEach((q) => { q.style.transition = ""; q.style.strokeDashoffset = ""; });
      store.sset("ft-drawn", "1");
      document.body.classList.add("is-framed");
      document.body.classList.remove("is-loading");
      requestAnimationFrame(() => requestAnimationFrame(() => art.classList.remove("no-tr")));
      setTimeout(() => { document.body.classList.remove("is-heron", "is-framed"); }, 900);
      resolve();
    };
    requestAnimationFrame(frame);
  });

  /* Gioco: trascina per selezionare un'area e trovare i dettagli */
  if (stage) {
    const art = $(".stage__art", stage), sel = $(".select", stage), found = new Set();
    const spots = $$(".spot", stage);
    // le note aperte non si sovrappongono: se serve, quella nuova scorre in su o in giu del minimo indispensabile
    const placeNote = (note) => {
      if (matchMedia("(max-width: 768px)").matches) { note.style.removeProperty("--dy"); return; }
      const others = $$(".note.is-open", stage).filter((o) => o !== note).map((o) => o.getBoundingClientRect());
      note.style.setProperty("--dy", "0px");
      // posizione finale senza animazione, per misurarla
      const tr = note.style.transition; note.style.transition = "none"; note.classList.add("is-open", "is-measure");
      const r = note.getBoundingClientRect();
      note.classList.remove("is-open", "is-measure"); void note.offsetWidth; note.style.transition = tr;
      const GAP = 12, hit = (dy) => others.some((o) => r.left < o.right + GAP && r.right > o.left - GAP && r.top + dy < o.bottom + GAP && r.bottom + dy > o.top - GAP);
      if (!hit(0)) return;
      for (let d = 8; d < 600; d += 8) {
        if (!hit(d)) { note.style.setProperty("--dy", `${d}px`); return; }
        if (!hit(-d)) { note.style.setProperty("--dy", `${-d}px`); return; }
      }
    };
    const openNote = (n, on = true) => {
      const note = $(`.note[data-note="${n}"]`, stage), spot = $(`.spot[data-spot="${n}"]`, stage);
      // su schermi piccoli una nota alla volta
      if (on && matchMedia("(max-width: 768px)").matches) {
        $$(".note.is-open", stage).forEach((o) => { if (o !== note) { o.classList.toggle("is-open", false); $(`.spot[data-spot="${o.dataset.note}"]`, stage).setAttribute("aria-expanded", "false"); } });
      }
      if (on) placeNote(note);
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

    /* selezione a trascinamento: segue il rettangolo dal vivo (dentro = aperto, fuori = chiuso),
       e a fine trascinamento il rettangolo resta dov'e; un clic sul disegno lo toglie e chiude cio che aveva aperto */
    let start0 = null, moved = false;
    const byDrag = new Set();
    const isOpen = (n) => $(`.note[data-note="${n}"]`, stage).classList.contains("is-open");
    const clearSel = () => {
      sel.classList.remove("is-on");
      byDrag.forEach((n) => { if (isOpen(n)) openNote(n, false); });
      byDrag.clear();
    };
    art.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest(".spot, .note")) return;
      const r = art.getBoundingClientRect();
      start0 = { x: e.clientX - r.left, y: e.clientY - r.top }; moved = false;
      art.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
    });
    art.addEventListener("pointermove", (e) => {
      if (!start0) return;
      const r = art.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.width, e.clientX - r.left)), y = Math.max(0, Math.min(r.height, e.clientY - r.top));
      if (!moved && Math.hypot(x - start0.x, y - start0.y) < 6) return;     // un clic non e un trascinamento
      if (!moved) { moved = true; clearSel(); }                              // nuova selezione: via la precedente
      Object.assign(sel.style, { left: `${Math.min(x, start0.x)}px`, top: `${Math.min(y, start0.y)}px`, width: `${Math.abs(x - start0.x)}px`, height: `${Math.abs(y - start0.y)}px` });
      sel.classList.add("is-on");
      const sr = sel.getBoundingClientRect();
      spots.forEach((sp) => {
        const n = sp.dataset.spot, bb = sp.getBoundingClientRect(), cx = bb.left + bb.width / 2, cy = bb.top + bb.height / 2;
        const inside = cx > sr.left && cx < sr.right && cy > sr.top && cy < sr.bottom;
        if (inside && !isOpen(n)) { openNote(n, true); byDrag.add(n); }
        else if (!inside && byDrag.has(n)) { if (isOpen(n)) openNote(n, false); byDrag.delete(n); }
      });
    });
    const end = () => {
      if (!start0) return;
      start0 = null; stage.classList.remove("is-dragging");
      if (!moved) clearSel();                                                // clic sul disegno: chiude ciò che il trascinamento aveva aperto
      else sel.classList.remove("is-on");                                     // a fine trascinamento il rettangolo sparisce, i pop-up restano aperti
    };
    art.addEventListener("pointerup", end);
    art.addEventListener("pointercancel", end);
  }

  /* ---------- Pagina progetto ---------- */
  let current = null;
  const renderProject = () => {
    const slug = new URLSearchParams(location.search).get("p");
    if (slug && !PROJECTS.some((p) => p.slug === slug)) { location.replace("404.html"); return; }   // progetto inesistente
    const i = Math.max(0, PROJECTS.findIndex((p) => p.slug === slug));
    current = PROJECTS[i];
    const p = current, next = PROJECTS[(i + 1) % PROJECTS.length];
    if (!$(".p-hero img").dataset.ready) $(".p-hero img").setAttribute("fetchpriority", "high");
    $(".p-hero img").src = p.cover; $(".p-hero img").alt = altOf(p);
    $(".p-hero .label").textContent = `N°${String(i + 1).padStart(2, "0")} · ${L(CATEGORIES[p.cat])}`;
    const title = $(".p-hero__title"); title.dataset.src = L(p.title); title.textContent = L(p.title);
    title.toggleAttribute("lang", p.title.it === p.title.en); if (p.title.it === p.title.en) title.lang = "de";
    $(".p-hero__tag").textContent = L(p.tagline);
    $(".p-data__list").innerHTML = [
      ["project.place", L(p.place)], ["project.year", p.year], ["project.status", L(p.status)],
      ["project.client", L(p.client)], ["project.studio", `<a href="${SITE.studioUrl}" target="_blank" rel="noopener">${SITE.studio} ↗</a>`], ["project.photo", p.photo],
    ].map(([k, v]) => `<div><dt class="label">${t(k)}</dt><dd>${v}</dd></div>`).join("");
    const lead = $(".p-text__lead"); lead.dataset.src = L(p.text)[0]; lead.textContent = L(p.text)[0];
    $(".p-text__cols").innerHTML = L(p.text).slice(1).map((x) => `<p>${x}</p>`).join("") || "";
    $(".p-gallery__strip").innerHTML = p.gallery.map((src, k) =>
      `<figure><img src="${src}" alt="${altOf(p, k + 1).replace(/"/g, "&quot;")}" loading="lazy" decoding="async"><figcaption>${String(k + 1).padStart(2, "0")} / ${String(p.gallery.length).padStart(2, "0")}</figcaption></figure>`).join("");
    $(".p-next").href = `progetto.html?p=${next.slug}`;
    const nt = $(".p-next__title"); nt.dataset.src = L(next.title); nt.textContent = L(next.title);
    nt.toggleAttribute("lang", next.title.it === next.title.en); if (next.title.it === next.title.en) nt.lang = "de";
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
    try { localStorage.removeItem("ft-still"); } catch {}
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

  /* ---------- Metodo: senza mouse i disegni si costruiscono quando entrano nello schermo ---------- */
  if (!finePointer) {
    const stepIO = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-build"); stepIO.unobserve(e.target); }
    }), { threshold: .45 });
    $$(".step").forEach((el) => stepIO.observe(el));
  }

  /* ---------- "Scorri per esplorare": le lettere si colorano a pixel da sinistra a destra, in loop ----------
     tutto in un piccolo SVG: testo bianco + testo arancio, due maschere con gli stessi quadratini
     (accesi una volta sola e poi solo mostrati/nascosti: niente immagini da caricare, niente sfarfallii) */
  const swipeHint = $(".works__swipe");
  if (swipeHint && !reduced) {
    const NS = "http://www.w3.org/2000/svg", CELL = 3, H = 16, BASE = 12;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "sw-svg"); svg.setAttribute("aria-hidden", "true");
    swipeHint.appendChild(svg);
    let order = [], cellsA = [], cellsB = [], raf = 0, t0 = 0, running = false, lit = new Uint8Array(0), uid = 0;
    const build = () => {
      const label = ($(".sw span", swipeHint)?.textContent || "").trim().toUpperCase();
      uid++;
      svg.innerHTML = "";
      const mk = (tag, attrs, parent = svg) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.appendChild(el); return el; };
      // misura del testo come testo HTML (stesso font e spaziatura): su iPhone la misura SVG ignora la spaziatura tra lettere
      const probe = document.createElement("span"); probe.className = "sw-measure"; probe.textContent = label;
      swipeHint.appendChild(probe);
      const L = Math.ceil(probe.getBoundingClientRect().width) + 2; probe.remove();
      const W = L + 12 + 34;
      svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const defs = mk("defs", {});
      const mA = mk("mask", { id: `swA${uid}`, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H }, defs);
      const mB = mk("mask", { id: `swB${uid}`, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: W, height: H }, defs);
      mk("rect", { x: 0, y: 0, width: W, height: H, fill: "#000" }, mA);
      mk("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff" }, mB);
      const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);
      cellsA = []; cellsB = [];
      for (let i = 0; i < cols * rows; i++) {
        const x = (i % cols) * CELL, y = Math.floor(i / cols) * CELL;
        cellsA.push(mk("rect", { x, y, width: CELL, height: CELL, fill: "#fff", visibility: "hidden" }, mA));
        cellsB.push(mk("rect", { x, y, width: CELL, height: CELL, fill: "#000", visibility: "hidden" }, mB));
      }
      const key = Array.from({ length: cols * rows }, (_, i) => (i % cols) / cols + Math.random() * .12);
      order = Array.from({ length: cols * rows }, (_, i) => i).sort((x, y) => key[x] - key[y]);
      lit = new Uint8Array(cols * rows);
      const arrow = `M${L + 12} 8h32M${L + 39} 3l5 5-5 5`;
      const gW = mk("g", { mask: `url(#swB${uid})`, class: "sw-w" });
      mk("text", { x: 0, y: BASE, class: "sw-t" }, gW).textContent = label;
      mk("path", { d: arrow, fill: "none", stroke: "currentColor", "stroke-width": 1.4 }, gW);
      const gO = mk("g", { mask: `url(#swA${uid})`, class: "sw-a" });
      mk("text", { x: 0, y: BASE, class: "sw-t" }, gO).textContent = label;
      mk("path", { d: arrow, fill: "none", stroke: "currentColor", "stroke-width": 1.4 }, gO);
    };
    const set = (i, on) => { if (lit[i] === on) return; lit[i] = on; const v = on ? "visible" : "hidden"; cellsA[i].setAttribute("visibility", v); cellsB[i].setAttribute("visibility", v); };
    const FILL = 1300, HOLD = 700, OUT = 1000, REST = 400, CYCLE = FILL + HOLD + OUT + REST;
    const draw = (now) => {
      if (document.body.classList.contains("is-still")) { t0 += now - (draw.last || now); draw.last = now; raf = requestAnimationFrame(draw); return; }
      draw.last = now;
      const t = (now - t0) % CYCLE, N = order.length;
      let from = 0, to = 0;
      if (t < FILL) to = Math.round(N * t / FILL);
      else if (t < FILL + HOLD) to = N;
      else if (t < FILL + HOLD + OUT) { from = Math.round(N * (t - FILL - HOLD) / OUT); to = N; }
      for (let i = 0; i < N; i++) set(order[i], i >= from && i < to ? 1 : 0);
      raf = requestAnimationFrame(draw);
    };
    const start = () => {
      running = true;
      (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {   // misura solo con il font caricato
        if (!running) return;
        build(); t0 = performance.now(); raf = requestAnimationFrame(draw);
      });
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) start();
      else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
    }).observe(swipeHint);
    // cambio lingua: ricostruisce con il nuovo testo
    const src = $(".sw span", swipeHint);
    if (src) new MutationObserver(() => { if (running) { cancelAnimationFrame(raf); start(); } else build(); }).observe(src, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- "Salta i progetti": salto diretto a Profilo, senza attraversare lo scorrimento orizzontale ---------- */
  $$(".works__skip").forEach((a) => a.addEventListener("click", (e) => {
    const target = $(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    const go = () => {
      const html = document.documentElement, prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      scrollTo(0, target.getBoundingClientRect().top + scrollY);
      html.style.scrollBehavior = prev;
      history.replaceState(null, "", a.getAttribute("href"));
    };
    if (reduced) return go();
    document.body.classList.add("is-jumping");          // breve dissolvenza per non avere uno stacco netto
    setTimeout(() => { go(); requestAnimationFrame(() => document.body.classList.remove("is-jumping")); }, 180);
  }));

  /* ---------- Accessibilita: fermare tutto cio che si muove da solo (WCAG 2.2.2) ---------- */
  function refreshMotion() {
    const still = document.body.classList.contains("is-still");
    $$("[data-motion]").forEach((b) => { b.textContent = t(still ? "motion.play" : "motion.stop"); });
    $$(".note__x").forEach((b) => b.setAttribute("aria-label", t("note.close")));   // nome leggibile al posto di "×"
  }
  const setStill = (on) => { document.body.classList.toggle("is-still", on); store.set("ft-still", on ? "1" : "0"); refreshMotion(); };
  if (store.get("ft-still") === "1") document.body.classList.add("is-still");
  $$("[data-motion]").forEach((b) => b.addEventListener("click", () => setStill(!document.body.classList.contains("is-still"))));
  refreshMotion();

  /* ---------- Accessibilita: Esc chiude i pop-up della casa; il menu tiene il focus finche e aperto ---------- */
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = $$(".note.is-open");
    if (open.length) {
      open.forEach((n) => { n.querySelector(".note__x")?.click(); });
      const sp = document.activeElement?.closest?.(".spot"); if (sp) sp.focus();
    }
  });
  if (burger && nav) {
    addEventListener("keydown", (e) => {
      if (!nav.classList.contains("is-open")) return;
      if (e.key === "Escape") { closeMenu(); burger.focus(); return; }
      if (e.key !== "Tab") return;
      const items = [burger, ...$$("a, button", nav)].filter((el) => el.offsetParent !== null);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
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
    if (document.body.classList.contains("no-intro")) {   // mobile: ciò che è già sullo schermo compare subito, senza entrate
      $(".p-hero")?.classList.add("is-in");
      $$(".split, .fade, [data-reveal]").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); });
      observeReveals();
      return;
    }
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
