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
      const heroImg = $(".hero__media img");
      if (heroImg) heroImg.alt = t("img.alt", { title: L(PROJECTS[0].title), place: L(PROJECTS[0].place) });
    }
    if (document.body.dataset.page === "project") { renderProject(); }
    document.title = document.body.dataset.page === "project" && current ? `${L(current.title)} — ${SITE.name}` : t("meta.title");
    splitAll();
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
      inner.textContent = ln.join("");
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

  /* ---------- Puntatore con coordinate (stile Heron) ---------- */
  const pointer = $(".pointer");
  if (pointer && finePointer && !reduced) {
    const px = $(".pointer__x", pointer), py = $(".pointer__y", pointer), box = $(".pointer__box", pointer), coord = $(".pointer__coord", pointer);
    let mx = innerWidth / 2, my = innerHeight / 2, bx = mx, by = my;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; pointer.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => pointer.classList.remove("is-on"));
    const loop = () => {
      bx += (mx - bx) * .22; by += (my - by) * .22;
      px.style.transform = `translateY(${my}px)`;
      py.style.transform = `translateX(${mx}px)`;
      box.style.transform = `translate(${bx}px, ${by}px)`;
      coord.style.left = `${mx}px`; coord.style.top = `${my}px`;
      coord.textContent = `[${Math.round(mx)}, ${Math.round(my + scrollY)}]`;
      requestAnimationFrame(loop);
    };
    loop();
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
          <span class="card__open">${t("works.open")} →</span>
        </div>
        <div class="card__meta">
          <h3 class="card__title">${L(p.title)}</h3>
          <span class="card__info label">${L(p.place)} · ${p.year}</span>
          <p class="card__tag">${L(CATEGORIES[p.cat])} — ${L(p.tagline)}</p>
        </div>
      </a>`;
    }).join("") +
      `<div class="card card--end"><p class="lead">${t("contact.title")}</p><a class="link-arrow" href="#contact">${t("nav.cta")} ${arrow}</a></div>`;
    filterWorks(active);
    $(".works__count .small") && ($(".works__count .small").textContent = `/ ${String(PROJECTS.length).padStart(2, "0")}`);
  };

  /* ---------- Scroll: header, parallasse, orizzontale ---------- */
  const head = $(".head"), heroImg = $(".hero__media img"), bandImg = $(".band img");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (head) head.classList.toggle("is-hidden", y > lastY && y > 400 && !nav?.classList.contains("is-open"));
    lastY = y;
    if (!reduced && heroImg) heroImg.style.transform = `translateY(${Math.min(y, innerHeight) * .12}px)`;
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

  /* ---------- Intro: la pianta si disegna (stile Heron) ---------- */
  const runIntro = () => new Promise((resolve) => {
    const intro = $(".intro");
    if (!intro) return resolve();
    const seen = store.sget("ft-intro");
    if (reduced || seen) { intro.classList.add("is-gone"); return resolve(); }
    document.body.classList.add("is-locked");
    const paths = $$(".wall, .thin, .dim", intro);
    paths.forEach((p, i) => {
      const len = p.getTotalLength ? p.getTotalLength() : 400;
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.style.transition = `stroke-dashoffset ${p.classList.contains("wall") ? 1.1 : .8}s cubic-bezier(.65,0,.35,1) ${i * 0.07}s`;
    });
    $$(".mark, text", intro).forEach((m, i) => { m.style.opacity = 0; m.style.transition = `opacity .4s ${1.6 + i * .08}s`; });
    const count = $(".intro__count", intro);
    const t0 = performance.now(), dur = 2300;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      count.textContent = String(Math.round(p * 100)).padStart(3, "0");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(() => {
      paths.forEach((p) => (p.style.strokeDashoffset = 0));
      $$(".mark, text", intro).forEach((m) => (m.style.opacity = ""));
      requestAnimationFrame(tick);
    });
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      store.sset("ft-intro", "1");
      intro.classList.add("is-out");
      document.body.classList.remove("is-locked");
      setTimeout(() => intro.classList.add("is-gone"), 1150);
      resolve();
    };
    setTimeout(finish, dur + 500);
    $(".intro__skip", intro)?.addEventListener("click", finish);
    addEventListener("keydown", (e) => { if (e.key === "Escape" || e.key === "Enter") finish(); }, { once: true });
  });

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
    await runIntro();
    setTimeout(() => {
      $(".hero__media")?.classList.add("is-in");
      $(".p-hero")?.classList.add("is-in");
      // ciò che è già visibile al caricamento si rivela subito
      $$(".split, .fade, [data-reveal]").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("is-in"); });
      observeReveals();
    }, 120);
  };
  start();
  addEventListener("load", () => { measureWorks(); onScroll(); });
})();
