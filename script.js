(function () {
  "use strict";

  var TITLES = {
    education: { ru: "Emir_Useinov_CV_Education_RU", en: "Emir_Useinov_CV_Education_EN" },
    builder: { ru: "Emir_Useinov_CV_EdTech_Builder_RU", en: "Emir_Useinov_CV_EdTech_Builder_EN" }
  };
  var TRACKS = ["education", "builder"];
  var LANGS = ["ru", "en"];
  var THEME_COLOR = { light: "#FAFAF9", dark: "#09090B" };
  var GH_KEY = "cv-gh-repos-v1";
  var GH_URL = "https://api.github.com/users/R1M1R/repos?per_page=100&sort=updated";
  var SVG_NS = "http://www.w3.org/2000/svg";

  var store = {
    get: function (key) {
      try { return localStorage.getItem(key); } catch (error) { return null; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, value); } catch (error) { /* storage blocked */ }
    }
  };

  var state = readState();
  var soundOn = store.get("cv-sound") === "1";
  var audioCtx = null;
  var clockTimer = 0;
  var nativeScroll = !!(window.CSS && CSS.supports && (CSS.supports("animation-timeline: scroll()") || CSS.supports("animation-timeline", "scroll()")));
  var repoMeta = {};
  var currentProjects = [];
  var currentUi = null;
  var overlay = null;
  var countedOnce = false;
  var counterObserver = null;
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = reduceQuery.matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");

  document.addEventListener("DOMContentLoaded", start);

  function start() {
    var main = document.getElementById("content");
    if (!window.RESUME) {
      if (main) main.textContent = "data.js did not load.";
      return;
    }
    reflectUrl();
    if (!reduceMotion && main) main.classList.add("intro");
    render();
    if (main) setTimeout(function () { main.classList.remove("intro"); }, 1800);
    bindGlobal();
    startClock();
    loadRepos().then(function (repos) {
      if (!repos) return;
      repos.forEach(function (repo) {
        if (repo && repo.name) repoMeta[repo.name.toLowerCase()] = repo;
      });
      applyRepoMeta();
    });
  }

  /* ---------- State and URL ---------- */

  function pick(allowed, fromUrl, fromStore, fallback) {
    if (allowed.indexOf(fromUrl) !== -1) return fromUrl;
    if (allowed.indexOf(fromStore) !== -1) return fromStore;
    return fallback;
  }

  function readState() {
    var params = new URLSearchParams(location.search);
    return {
      track: pick(TRACKS, params.get("track"), store.get("cv-track"), "education"),
      lang: pick(LANGS, params.get("lang"), store.get("cv-lang"), "ru"),
      theme: store.get("cv-theme") === "dark" ? "dark" : "light",
      lock: params.get("lock") === "1",
      filter: "all",
      skill: ""
    };
  }

  function titleFor(track, lang) {
    return TITLES[track][lang];
  }

  function reflectUrl() {
    var url = new URL(location.href);
    url.searchParams.set("track", state.track);
    url.searchParams.set("lang", state.lang);
    if (state.lock) url.searchParams.set("lock", "1");
    else url.searchParams.delete("lock");
    try { history.replaceState(null, "", url); } catch (error) { /* file:// */ }
    if (!state.lock) store.set("cv-track", state.track);
    store.set("cv-lang", state.lang);
    store.set("cv-theme", state.theme);
  }

  function setTrack(track) {
    if (state.lock || track === state.track || TRACKS.indexOf(track) === -1) return;
    state.track = track;
    state.filter = "all";
    state.skill = "";
    state.skillLabel = "";
    reflectUrl();
    playClick();
    transition(render);
  }

  function setLang(lang) {
    if (lang === state.lang || LANGS.indexOf(lang) === -1) return;
    state.lang = lang;
    reflectUrl();
    transition(render);
  }

  function otherLang() {
    return state.lang === "ru" ? "en" : "ru";
  }

  function toggleTheme(event) {
    var next = state.theme === "dark" ? "light" : "dark";
    var apply = function () {
      state.theme = next;
      store.set("cv-theme", next);
      applyTheme();
      var button = document.querySelector("[data-theme-toggle]");
      if (button) {
        button.setAttribute("aria-label", themeLabel());
        button.replaceChildren(themeIcon());
      }
    };
    if (reduceMotion) { apply(); return; }
    if (document.startViewTransition) {
      var origin = event && event.currentTarget && event.currentTarget.getBoundingClientRect ? event.currentTarget : document.querySelector("[data-theme-toggle]");
      var rect = origin && origin.getBoundingClientRect ? origin.getBoundingClientRect() : null;
      var x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
      var y = rect ? rect.top + rect.height / 2 : 28;
      document.documentElement.style.setProperty("--vt-x", x + "px");
      document.documentElement.style.setProperty("--vt-y", y + "px");
      document.documentElement.classList.add("vt-theme");
      var transitionRun = document.startViewTransition(apply);
      var clear = function () { document.documentElement.classList.remove("vt-theme"); };
      if (transitionRun && transitionRun.finished && transitionRun.finished.then) transitionRun.finished.then(clear, clear);
      else setTimeout(clear, 700);
      return;
    }
    var root = document.documentElement;
    root.classList.add("theme-fade");
    apply();
    setTimeout(function () { root.classList.remove("theme-fade"); }, 420);
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLOR[state.theme]);
    var scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute("content", state.theme);
  }

  function themeLabel() {
    var ui = window.RESUME.ui[state.lang];
    return state.theme === "dark" ? ui.themeDark : ui.themeLight;
  }

  /* Crossfade a full re-render. The old height is held and released through a CSS
     min-height transition, so a shorter profile never snaps the page. */
  function transition(update) {
    var main = document.getElementById("content");
    if (reduceMotion || !main || !main.childElementCount) { update(); return; }
    var before = main.offsetHeight;
    var run = function () {
      update();
      holdHeight(main, before);
    };
    if (document.startViewTransition) {
      document.startViewTransition(run);
      return;
    }
    main.classList.add("is-out");
    setTimeout(function () {
      run();
      requestAnimationFrame(function () { main.classList.remove("is-out"); });
    }, 170);
  }

  function holdHeight(main, before) {
    if (main.offsetHeight >= before) return;
    main.style.transition = "none";
    main.style.minHeight = before + "px";
    void main.offsetHeight;
    main.style.transition = "";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { main.style.minHeight = ""; });
    });
  }

  /* ---------- Render ---------- */

  function render() {
    var data = window.RESUME;
    var ui = data.ui[state.lang];
    var profile = data[state.track][state.lang];
    currentUi = ui;
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.track = state.track;
    applyTheme();
    document.title = titleFor(state.track, state.lang);
    setMeta(profile);
    var skip = document.getElementById("skip");
    if (skip) skip.textContent = ui.skip;
    renderTopbar(ui);
    renderMain(profile, ui);
    renderDock(ui);
    applyRepoMeta();
    layoutProjects();
    applySkillFocus();
    observeCounters();
    onScroll();
    fitRadar(true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitRadar(true); });
  }

  function setMeta(profile) {
    var description = profile.summary.slice(0, 180);
    var title = window.RESUME.person.name[state.lang] + " — " + profile.title;
    setNamed("description", description);
    setProperty("og:title", title);
    setProperty("og:description", description);
    setProperty("og:locale", state.lang === "ru" ? "ru_RU" : "en_US");
    var url = new URL(window.RESUME.person.site);
    url.searchParams.set("track", state.track);
    url.searchParams.set("lang", state.lang);
    if (state.lock) url.searchParams.set("lock", "1");
    setProperty("og:url", url.href);
    setNamed("twitter:title", title);
    setNamed("twitter:description", description);
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = url.href;
    var person = window.RESUME.person;
    var ld = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: person.name.en,
      url: url.href,
      email: person.email,
      jobTitle: profile.title,
      sameAs: [person.github, telegramHref(person.telegram)].filter(Boolean),
      image: person.site + "avatar.jpeg",
      address: { "@type": "PostalAddress", addressLocality: "Bishkek" }
    };
    var node = document.getElementById("jsonld");
    if (node) node.textContent = JSON.stringify(ld);
  }

  function setNamed(name, value) {
    var node = document.querySelector('meta[name="' + name + '"]');
    if (node) node.setAttribute("content", value);
  }

  function setProperty(name, value) {
    var node = document.querySelector('meta[property="' + name + '"]');
    if (node) node.setAttribute("content", value);
  }

  function renderTopbar(ui) {
    var bar = document.getElementById("topbar");
    var person = window.RESUME.person;
    var inner = el("div", "topbar-inner");
    var brand = el("a", "brand", { href: "#content", "aria-label": person.name[state.lang] });
    brand.append(el("span", "brand-mark", { "aria-hidden": "true" }, person.monogram));
    var controls = el("div", "controls");

    if (!state.lock) {
      var tracks = el("div", "seg seg-track", { role: "group", "aria-label": ui.trackLabel });
      TRACKS.forEach(function (track) {
        var button = el("button", null, {
          type: "button",
          "aria-pressed": track === state.track ? "true" : "false",
          onclick: function () { setTrack(track); }
        });
        button.textContent = ui.tracksShort[track];
        tracks.append(button);
      });
      controls.append(tracks);
    }

    var langs = el("div", "seg hide-sm", { role: "group", "aria-label": ui.langLabel });
    LANGS.forEach(function (lang) {
      langs.append(el("button", null, {
        type: "button",
        lang: lang,
        "aria-pressed": lang === state.lang ? "true" : "false",
        onclick: function () { setLang(lang); }
      }, lang.toUpperCase()));
    });
    controls.append(langs);

    if (!state.lock) {
      controls.append(el("button", "icon-btn hr-btn", {
        type: "button",
        title: ui.copyLink,
        "aria-label": ui.copyLink,
        onclick: function () { copyText(hrLink(), ui.copiedLink); }
      }, icon("M4 8.5h8M8.5 5l3.5 3.5L8.5 12", true)));
    }

    controls.append(el("button", "icon-btn", {
      type: "button",
      "data-theme-toggle": "1",
      "aria-label": themeLabel(),
      onclick: toggleTheme
    }, themeIcon()));

    var kbd = el("button", "kbd hide-sm", {
      type: "button",
      "aria-label": ui.palette,
      "aria-haspopup": "dialog",
      "aria-keyshortcuts": isMac ? "Meta+K" : "Control+K",
      onclick: function () { openPalette(); }
    });
    kbd.append(el("span", null, null, isMac ? "⌘" : "Ctrl"), el("span", null, null, "K"));
    controls.append(kbd);

    controls.append(el("button", "pdf-btn magnet hide-sm", { type: "button", onclick: printCv }, ui.print));

    inner.append(brand, controls);
    bar.replaceChildren(inner);
  }

  function renderMain(profile, ui) {
    var main = document.getElementById("content");
    var person = window.RESUME.person;
    var source = el("p", "print-only source-line");
    source.textContent = person.name.en + " · r1m1r.github.io/My-Resume/?track=" + state.track + "&lang=" + state.lang + (state.lock ? "&lock=1" : "");
    main.replaceChildren(
      heroBlock(profile, ui),
      source,
      valueBlock(profile),
      processBlock(ui),
      diagnosticsBlock(ui),
      experienceBlock(profile, ui),
      projectBlock(profile, ui),
      skillBlock(profile, ui),
      eduBlock(profile, ui),
      closingBlock(profile, ui),
      colophon(person)
    );
    revealSections();
    requestAnimationFrame(placeSegs);
  }

  function placeSegs() {
    document.querySelectorAll(".seg").forEach(function (seg) {
      var on = seg.querySelector('[aria-pressed="true"]');
      if (!on) return;
      seg.style.setProperty("--pill-x", on.offsetLeft + "px");
      seg.style.setProperty("--pill-w", on.offsetWidth + "px");
    });
  }

  function processBlock(ui) {
    var steps = {
      builder: {
        ru: ["Задача и UX", "Быстрый прототип (AI-workflow)", "Интеграция данных и автосбор", "Продакшен-деплой"],
        en: ["Brief and UX", "Fast prototype (AI workflow)", "Data hookup and auto-filing", "Production deploy"]
      },
      education: {
        ru: ["Диагностика класса", "Авторский модуль (BYOD)", "Автооценивание и аналитика", "Измеримый прогресс"],
        en: ["Read the class", "Original BYOD module", "Auto-marking and analytics", "Visible progress"]
      }
    };
    var section = el("section", "process no-print", { "aria-label": ui.processTitle });
    var list = el("ol", "process-row");
    steps[state.track][state.lang].forEach(function (label, index) {
      var item = el("li");
      item.append(el("b", null, null, String(index + 1).padStart(2, "0")), el("span", null, null, label));
      list.append(item);
    });
    section.append(el("h2", null, null, ui.processTitle), list);
    return section;
  }

  function availabilityNode() {
    var node = el("p", "availability no-print", { "data-clock": "1" });
    node.textContent = clockText();
    return node;
  }

  function zoned(offset) {
    var shifted = new Date(Date.now() + offset * 3600000);
    return { h: shifted.getUTCHours(), m: shifted.getUTCMinutes() };
  }

  function inWork(offset) {
    var part = zoned(offset);
    return part.h >= 9 && part.h < 18;
  }

  function clockText() {
    var bish = zoned(6);
    var time = String(bish.h).padStart(2, "0") + ":" + String(bish.m).padStart(2, "0");
    var uae = inWork(6) && inWork(4);
    var europe = inWork(6) && inWork(1);
    if (state.lang === "ru") {
      return "Бишкек " + time + " UTC+6 · ОАЭ −2 ч, " + (uae ? "общее окно" : "вне окна") + " · Европа CET " + (europe ? "общее окно" : "вне окна");
    }
    return "Bishkek " + time + " UTC+6 · UAE −2h, " + (uae ? "shared hours" : "outside hours") + " · Europe CET " + (europe ? "shared hours" : "outside hours");
  }

  function startClock() {
    clearInterval(clockTimer);
    clockTimer = setInterval(function () {
      document.querySelectorAll("[data-clock]").forEach(function (node) { node.textContent = clockText(); });
    }, 60000);
  }

  function colophon(person) {
    var foot = el("footer", "colophon");
    foot.append(document.createTextNode(person.name[state.lang] + " · Bishkek · UTC+6 · github.com/R1M1R"));
    var sound = el("button", "sound-toggle no-print", {
      type: "button",
      "aria-pressed": soundOn ? "true" : "false",
      onclick: toggleSound
    }, soundLabel());
    foot.append(sound);
    return foot;
  }

  function soundLabel() {
    var ui = window.RESUME.ui[state.lang];
    return soundOn ? ui.soundOn : ui.soundOff;
  }

  function toggleSound() {
    soundOn = !soundOn;
    store.set("cv-sound", soundOn ? "1" : "0");
    document.querySelectorAll(".sound-toggle").forEach(function (button) {
      button.textContent = soundLabel();
      button.setAttribute("aria-pressed", soundOn ? "true" : "false");
    });
    if (soundOn) playClick();
  }

  function playClick() {
    if (!soundOn) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var time = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(740, time);
      osc.frequency.exponentialRampToValueAtTime(180, time + 0.035);
      gain.gain.setValueAtTime(0.03, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(time);
      osc.stop(time + 0.06);
    } catch (error) { /* audio blocked */ }
  }

  function heroBlock(profile, ui) {
    var person = window.RESUME.person;
    var hero = el("header", "hero");
    var copy = el("div", "hero-copy");
    var actions = el("div", "hero-actions no-print");
    var contact = el("button", "btn btn-primary magnet", {
      type: "button",
      onclick: function () { copyText(person.email, ui.copiedEmail); }
    }, ui.dockContact);
    var pdf = el("button", "btn", { type: "button", onclick: printCv }, ui.printFull);
    actions.append(contact, pdf);
    [el("p", "eyebrow", null, profile.eyebrow), el("h1", null, null, person.name[state.lang]), headlineNode(profile), el("p", "summary", null, profile.summary), actions, contactList(ui), availabilityNode()].forEach(function (node, index) {
      node.style.setProperty("--i", String(index));
      copy.append(node);
    });
    hero.append(copy, portraitCard(person, ui), impactRow(profile, ui));
    return hero;
  }

  function headlineNode(profile) {
    return el("p", "headline", null, profile.title);
  }

  function portraitCard(person, ui) {
    var card = el("aside", "portrait");
    var img = document.createElement("img");
    img.alt = person.name[state.lang];
    img.width = 680;
    img.height = 850;
    img.decoding = "async";
    var sources = [person.avatar, "avatar.jpg", "avatar.jpeg"].filter(function (src, index, list) {
      return src && list.indexOf(src) === index;
    });
    var index = 0;
    img.onload = function () { card.classList.add("has-photo"); };
    img.onerror = function () {
      index += 1;
      if (index < sources.length) img.src = sources[index];
      else img.remove();
    };
    img.src = sources[0];
    var badge = el("button", "portrait-badge no-print", {
      type: "button",
      onclick: function () {
        var node = document.getElementById("diagnostics");
        if (node) node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    });
    badge.append(el("b", null, null, "92.81"), document.createTextNode(" · " + ui.diagExpert));
    card.classList.add("beam");
    card.append(el("span", "beam", { "aria-hidden": "true" }), img, el("span", "monogram", { "aria-hidden": "true" }, person.monogram));
    var wrap = el("aside", "portrait-wrap");
    var status = el("p", "portrait-status");
    status.append(el("i", null, { "aria-hidden": "true" }), document.createTextNode(state.track === "builder" ? ui.statusBuilder : ui.statusEducation));
    var meta = el("div", "portrait-meta");
    meta.append(badge, status);
    wrap.append(card, meta);
    return wrap;
  }

  function richText(text) {
    var node = el("span");
    String(text).split(/(\*\*[^*]+\*\*)/).forEach(function (part) {
      if (part.slice(0, 2) === "**" && part.slice(-2) === "**") node.append(el("strong", null, null, part.slice(2, -2)));
      else if (part) node.append(document.createTextNode(part));
    });
    return node;
  }

  function revealSections() {
    var nodes = document.querySelectorAll(".block");
    if (reduceMotion || nativeScroll || !("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    nodes.forEach(function (node) {
      node.classList.add("reveal");
      observer.observe(node);
    });
  }

  function contactList(ui) {
    var person = window.RESUME.person;
    var list = el("ul", "contacts");
    addContact(list, "email", ui.contactEmail, person.email, emailHref(person.email));
    addContact(list, "telegram", ui.contactTelegram, person.telegram, telegramHref(person.telegram));
    addContact(list, "github", ui.contactGithub, "github.com/R1M1R", person.github);
    if (!isBlank(person.linkedin) && !isPlaceholder(person.linkedin)) {
      addContact(list, "linkedin", ui.contactLinkedin, "LinkedIn", person.linkedin);
    }
    return list;
  }

  function contactIcon(kind) {
    var paths = {
      email: "M2.5 4.5h11v7h-11zM2.5 4.5 8 8.5l5.5-4",
      telegram: "M2 8.2 14 3.2 8.2 14 7 9.2 2 8.2Z",
      github: "M8 2.2a5.8 5.8 0 0 0-1.8 11.3c.3.1.4-.1.4-.3v-1.1c-1.6.3-1.9-.7-1.9-.7-.3-.6-.6-.8-.6-.8-.5-.3 0-.3 0-.3.5 0 .8.5.8.5.5.8 1.2.6 1.5.4.1-.4.2-.6.4-.8-1.2-.1-2.5-.6-2.5-2.7 0-.6.2-1.1.6-1.5 0-.2-.2-.8.1-1.6 0 0 .5-.2 1.6.6a5.4 5.4 0 0 1 2.8 0c1.1-.8 1.6-.6 1.6-.6.3.8.1 1.4.1 1.6.3.4.6.9.6 1.5 0 2.1-1.3 2.6-2.5 2.7.2.2.4.5.4 1.1v1.6c0 .2.1.4.4.3A5.8 5.8 0 0 0 8 2.2Z"
    };
    return icon(paths[kind] || paths.email, kind !== "github");
  }

  function addContact(list, kind, label, text, href) {
    var item = el("li");
    if (!href) {
      item.append(el("span", "placeholder", { title: label }, text));
      list.append(item);
      return;
    }
    var copies = kind === "email" || kind === "telegram";
    var link = el("a", null, copies ? { href: href } : { href: href, target: "_blank", rel: "noopener noreferrer" });
    link.append(contactIcon(kind), el("span", "k", { "aria-hidden": "true" }, label), el("span", "v", null, text));
    link.setAttribute("aria-label", label + ": " + text);
    if (copies) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        copyText(text, kind === "email" ? currentUi.copiedEmail : currentUi.copiedTelegram);
      });
    }
    item.append(link);
    list.append(item);
  }

  function metricValueClass(value) {
    var text = String(value);
    if (/[A-Za-zА-Яа-яЁё]/.test(text) || text.length > 12) return "long";
    if (text.indexOf("/") !== -1) return "split";
    return "";
  }

  function impactRow(profile, ui) {
    var row = el("section", "impact", { "aria-label": ui.impactLabel });
    profile.impact.forEach(function (item) {
      var card = el("article", "metric spot");
      var value = el("b", metricValueClass(item.value), { "data-count": item.value }, item.value);
      card.append(value, el("span", null, null, item.label));
      row.append(card);
    });
    return row;
  }

  function sectionHead(title, extra, lead) {
    var head = el("div", "section-head");
    var titles = el("div", "section-titles");
    titles.append(el("h2", null, null, title));
    if (lead) titles.append(el("p", "section-lead", null, lead));
    head.append(titles);
    if (extra) head.append(extra);
    return head;
  }

  function valueBlock(profile) {
    var section = el("section", "block block-value");
    var grid = el("div", "ledger");
    profile.value.forEach(function (card, index) {
      var node = el("article", "entry" + (index === 0 ? " is-lead" : ""));
      node.append(
        el("span", "idx", null, String(index + 1).padStart(2, "0")),
        el("h3", null, null, card.title),
        el("p", null, null, card.text)
      );
      grid.append(node);
    });
    section.append(sectionHead(profile.valueTitle), grid);
    return section;
  }

  function orgNode(org) {
    var node = el("p", "org");
    String(org).split("\n").forEach(function (line) {
      node.append(el("span", null, null, line));
    });
    return node;
  }

  function whenNode(when) {
    var wrap = el("div", "when");
    String(when).split("\n").forEach(function (line) {
      wrap.append(el("span", null, null, line));
    });
    return wrap;
  }

  function experienceBlock(profile, ui) {
    var section = el("section", "block", { id: "experience" });
    var list = el("ol", "jobs chronicle");
    profile.experience.forEach(function (job) {
      var item = el("li", "job");
      var body = el("div", "job-body");
      var bullets = el("ul", "bullets");
      (job.highlights || []).forEach(function (line) {
        bullets.append(el("li", null, null, richText(line)));
      });
      body.append(el("h3", null, null, job.role), orgNode(job.org), bullets);
      item.append(whenNode(job.when), body);
      list.append(item);
    });
    section.append(sectionHead(ui.experience), list);
    return section;
  }

  function pointList(ui, points) {
    var stack = el("div", "points");
    points.forEach(function (point) {
      var list = el("dl", "triads");
      [["task", ui.task, point.task], ["solution", ui.solution, point.solution], ["result", ui.result, point.result]].forEach(function (row) {
        var node = el("div", "triad triad-" + row[0]);
        node.append(el("dt", null, null, row[1]), el("dd", null, null, row[2]));
        list.append(node);
      });
      stack.append(list);
    });
    return stack;
  }

  /* ---------- Projects ---------- */

  var FEATURED = {
    education: ["7-kl-Model", "Urok-script"],
    builder: ["duty-free-erp-system", "IKR9"]
  };

  function matchesFilter(project) {
    if (project.optional && state.filter !== "ai" && state.filter !== "all") return false;
    if (state.filter === "all") return true;
    return (project.tags || []).indexOf(state.filter) !== -1;
  }

  function isFeatured(project) {
    return FEATURED[state.track].indexOf(project.repo) !== -1;
  }

  function blurbFor(project) {
    var pack = (window.RESUME.blurbs && window.RESUME.blurbs[state.lang]) || {};
    var found = pack[project.repo];
    var fallback = (project.points[0] && project.points[0].result) || "";
    return found || { metric: "", line: fallback, lead: fallback };
  }

  function projectBlock(profile, ui) {
    var section = el("section", "block", { id: "work" });
    var featured = el("div", "featured");
    var indexList = el("div", "work-index");
    currentProjects = [];
    if (!profile.projects.some(function (project) { return project.tags.indexOf(state.filter) !== -1; })) state.filter = "all";
    profile.projects.forEach(function (project, index) {
      currentProjects[index] = project;
      if (!matchesFilter(project)) {
        if (isFeatured(project)) featured.append(projectCard(project, ui, index, true));
        else indexList.append(workRow(project, ui, index, true));
        return;
      }
      if (isFeatured(project)) featured.append(projectCard(project, ui, index, false));
      else indexList.append(workRow(project, ui, index, false));
    });
    var banner = el("p", "skill-banner no-print", { hidden: "" });
    banner.append(el("span", "skill-banner-text"), el("button", null, { type: "button", onclick: function () { setSkill(""); } }, ui.skillReset));
    section.append(
      sectionHead(profile.projectsTitle || ui.projects, filterBar(profile, ui), profile.projectsLead),
      banner,
      featured,
      el("h3", "index-title", null, ui.indexTitle),
      indexList
    );
    return section;
  }

  function filterBar(profile, ui) {
    var used = {};
    profile.projects.forEach(function (project) {
      (project.tags || []).forEach(function (tag) { used[tag] = true; });
    });
    var bar = el("div", "filters no-print", { role: "group", "aria-label": ui.projects });
    bar.append(filterButton(ui.all, "all"));
    ["erp", "lxd", "auto", "ai"].forEach(function (tag) {
      if (used[tag] && ui.tags[tag]) bar.append(filterButton(ui.tags[tag], tag));
    });
    return bar;
  }

  function filterButton(label, tag) {
    return el("button", null, {
      type: "button",
      "data-tag": tag,
      "aria-pressed": state.filter === tag ? "true" : "false",
      onclick: function () { setFilter(tag); }
    }, label);
  }

  function setFilter(tag) {
    if (tag === state.filter) return;
    playClick();
    state.filter = tag;
    document.querySelectorAll(".filters button").forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.tag === tag ? "true" : "false");
    });
    var apply = function () {
      document.querySelectorAll(".project, .work-row").forEach(function (card) {
        var project = currentProjects[Number(card.dataset.index)];
        card.classList.toggle("is-filtered-out", !project || !matchesFilter(project));
      });
    };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  }

  function workRow(project, ui, index, hidden) {
    var row = el("button", "work-row" + (project.optional ? " optional" : "") + (hidden ? " is-filtered-out" : ""), { type: "button" });
    row.dataset.repo = project.repo || "";
    row.dataset.index = String(index);
    var copy = blurbFor(project);
    var demo = (project.links || []).filter(function (link) { return link.kind === "demo"; })[0];
    var code = null;
    (project.links || []).forEach(function (link) { if (link.kind === "github") code = link; });
    var actions = el("span", "row-actions");
    if (demo) actions.append(externalLink(demo.href, ui.liveDemo, "demo"));
    if (code) actions.append(externalLink(code.href, "GitHub", "github"));
    actions.append(el("span", "row-case", null, ui.openCase));
    var printed = el("span", "print-links");
    (project.links || []).forEach(function (link) {
      var href = safeUrl(link.href);
      if (href) printed.append(el("span", "print-url", null, link.short || href.replace(/^https?:\/\//, "")));
    });
    row.append(
      el("span", "row-title", null, project.title),
      el("span", "row-line", null, copy.line),
      el("span", "row-stack", null, (project.stack || []).join(" · ")),
      actions,
      printed
    );
    row.addEventListener("click", function (event) {
      if (event.target.closest("a")) return;
      openCase(index, row);
    });
    return row;
  }

  function projectCard(project, ui, index, hidden) {
    currentProjects[index] = project;
    var card = el("article", "project spot flagship" + (project.optional ? " optional" : "") + (hidden ? " is-filtered-out" : ""));
    card.append(el("span", "sheen", { "aria-hidden": "true" }));
    card.dataset.repo = project.repo || "";
    card.dataset.index = String(index);

    var copy = blurbFor(project);
    var stage = el("div", "project-stage");
    stage.append(projectMock(project));
    var top = el("div", "project-top");
    var meta = el("p", "repo-meta");
    meta.append(
      el("span", null, { "data-lang-slot": "1" }, project.language || ""),
      document.createTextNode(" · "),
      el("span", null, { "data-year-slot": "1" }, project.year || ""),
      el("span", "repo-stars", { "data-star-slot": "1" })
    );
    top.append(meta, el("span", "metric-chip", null, copy.metric));
    if (hasDemo(project)) top.append(liveBadge(ui));

    var stack = el("ul", "stack");
    project.stack.slice(0, 4).forEach(function (item) { stack.append(el("li", null, null, item)); });

    var insight = copy.lead;
    var foot = el("div", "project-foot");
    var links = el("div", "links");
    var demos = (project.links || []).filter(function (link) { return link.kind === "demo"; });
    var code = null;
    (project.links || []).forEach(function (link) { if (link.kind === "github") code = link; });
    if (demos[0]) links.append(externalLink(demos[0].href, ui.liveDemo, "demo"));
    if (code) links.append(externalLink(code.href, "GitHub", "github"));
    var printed = el("p", "print-links");
    (project.links || []).forEach(function (link) {
      var href = safeUrl(link.href);
      if (href) printed.append(el("span", "print-url", null, link.short || href.replace(/^https?:\/\//, "")));
    });
    var open = el("button", "case-btn", {
      type: "button",
      "aria-haspopup": "dialog",
      "aria-label": ui.openCase + ": " + project.title
    });
    open.append(document.createTextNode(ui.openCase), icon("M3 8h9.5M8.5 4 12.5 8l-4 4", true));
    open.addEventListener("click", function () { openCase(index, open); });
    foot.append(links, open);

    card.append(stage, top, el("h3", null, null, project.title), el("p", "insight", null, insight), stack, foot, printed);
    card.addEventListener("click", function (event) {
      if (event.target.closest("a, button")) return;
      if (String(window.getSelection ? window.getSelection() : "")) return;
      openCase(index, open);
    });
    return card;
  }

  function externalLink(href, label, kind) {
    var safe = safeUrl(href);
    if (!safe) return el("span");
    var anchor = el("a", "ghost-link", { href: safe, target: "_blank", rel: "noopener noreferrer" });
    if (kind === "github") anchor.append(contactIcon("github"), document.createTextNode(label));
    else anchor.append(document.createTextNode(label), el("span", "arrow", { "aria-hidden": "true" }, "↗"));
    return anchor;
  }

  var PREVIEWS = {
    "duty-free-erp-system": ["assets/previews/duty-free.png", "duty-free-erp-system.vercel.app", "browser"],
    "IKR9": ["assets/previews/ikr9.png", "r1m1r.github.io/IKR9", "browser"],
    "7-kl-Model": ["assets/previews/digital-lab.png", "r1m1r.github.io/7-kl-Model", "browser"],
    "Urok-script": ["assets/previews/python-lab.png", "r1m1r.github.io/Urok-script", "browser"]
  };

  function projectMock(project) {
    var kind = mockKind(project.repo);
    var root = el("div", "mock mock-" + kind, { "aria-hidden": "true" });
    var preview = PREVIEWS[project.repo];
    if (preview) {
      root.append(shotFrame(project, preview, kind));
      return root;
    }
    if (kind === "phone") {
      var device = el("div", "device");
      var mission = el("div", "mission");
      mission.append(el("b", null, null, "M1"), el("i"), el("i"), el("i", "short"));
      device.append(el("div", "device-bar"), mission, el("div", "sync", null, "Firebase"));
      root.append(device);
    } else if (kind === "code") {
      var win = el("div", "win");
      var bar = el("div", "win-top");
      bar.append(el("span"), el("span"), el("span"), el("em", null, null, "Skulpt Run"));
      var code = el("pre");
      code.append(codeLine("name", " = ", "\"7\""));
      code.append(document.createTextNode("\n"));
      code.append(codeLine("print", "(name)"));
      code.append(document.createTextNode("\n"));
      code.append(codeLine("for", " i in range(3):"));
      win.append(bar, code);
      root.append(win);
    } else if (kind === "exam") {
      var dash = el("div", "dash");
      var kpis = el("div", "kpis");
      kpis.append(el("b", null, null, "9A"), el("b", null, null, "OK"));
      var rows = el("div", "rows");
      rows.append(el("i"), el("i"), el("i"));
      dash.append(kpis, rows, el("div", "shield", null, "tab"));
      root.append(dash);
    } else if (kind === "erp") {
      var sheet = el("div", "sheet");
      var chips = el("div", "chips");
      chips.append(el("span", null, null, "RU"), el("span", null, null, "EN"), el("span", null, null, "PIN"));
      sheet.append(chips, el("div", "gridlines"));
      root.append(sheet);
    } else if (kind === "board") {
      root.append(el("div", "screen"), el("div", "phone-sm"));
    } else if (kind === "diary") {
      var diary = el("div", "frame");
      var days = el("div", "chips");
      days.append(el("span", null, null, "M"), el("span", null, null, "T"), el("span", null, null, "W"), el("span", null, null, "T"));
      var note = el("div", "frame-body");
      note.append(el("i"), el("i", "short"));
      diary.append(el("div", "frame-bar"), days, note);
      root.append(diary);
    } else if (kind === "promo") {
      var promo = el("div", "frame");
      var art = el("div", "promo-art");
      promo.append(el("div", "frame-bar"), art, el("div", "sync", null, "Prompt"));
      root.append(promo);
    } else if (kind === "portal") {
      var portal = el("div", "frame");
      var cols = el("div", "chips");
      cols.append(el("span", null, null, "RU"), el("span", null, null, "EN"));
      var lines = el("div", "frame-body");
      lines.append(el("i"), el("i"), el("i", "short"));
      portal.append(el("div", "frame-bar"), cols, lines);
      root.append(portal);
    } else {
      var frame = el("div", "frame");
      var body = el("div", "frame-body");
      body.append(el("i"), el("i"), el("i", "short"));
      frame.append(el("div", "frame-bar"), body);
      root.append(frame);
    }
    return root;
  }

  function shotFrame(project, preview, kind) {
    var frame = el("div", "shot-frame shot-" + preview[2]);
    var bar = el("div", "shot-bar");
    if (preview[2] === "browser") {
      bar.append(el("i"), el("i"), el("i"), el("span", "shot-url", null, preview[1]));
    } else {
      bar.append(el("span", "shot-url", null, preview[1]));
    }
    var img = document.createElement("img");
    img.className = "shot";
    img.alt = "";
    img.src = preview[0];
    img.addEventListener("error", function () {
      var host = frame.parentNode;
      frame.remove();
      if (host) host.append(richFallback(kind));
    });
    frame.append(bar, img);
    return frame;
  }

  function richFallback(kind) {
    var win = el("div", "win rich");
    var bar = el("div", "win-top");
    bar.append(el("span"), el("span"), el("span"));
    var body = el("div", "rich-body");
    if (kind === "erp") {
      bar.append(el("em", null, null, "Shift open"));
      body.append(el("p", null, null, "PIN 0000 · 4 roles · RU/EN"));
      var row = el("div", "rich-row");
      row.append(el("b", null, null, "Stock"), el("b", "ok", null, "142"), el("b", null, null, "Shift"), el("b", "ok", null, "Open"));
      body.append(row);
    } else if (kind === "exam") {
      bar.append(el("em", null, null, "Live"));
      body.append(el("p", null, null, "Grade 7A · 20 items · tab lock"));
      var row = el("div", "rich-row");
      row.append(el("b", "ok", null, "Filed"), el("b", null, null, "Sheets"), el("b", "warn", null, "1 tab"));
      body.append(row);
    } else {
      body.append(el("p", null, null, "Live demo"));
    }
    win.append(bar, body);
    return win;
  }

  function codeLine(keyword, rest, stringValue) {
    var line = el("span", "line");
    line.append(el("b", null, null, keyword));
    if (stringValue) line.append(document.createTextNode(rest), el("i", null, null, stringValue));
    else line.append(document.createTextNode(rest));
    return line;
  }

  function mockKind(repo) {
    if (repo === "7-kl-Model") return "phone";
    if (repo === "Urok-script") return "code";
    if (repo === "IKR9") return "exam";
    if (repo === "duty-free-erp-system") return "erp";
    if (repo === "Practicum-7kl") return "board";
    if (repo === "auca-summer-app") return "portal";
    if (repo === "ai_game_promt") return "promo";
    if (repo === "Caring-Diary") return "diary";
    if (repo === "NEW-GAME-SDC") return "game";
    return "window";
  }

  function hasDemo(project) {
    return (project.links || []).some(function (link) { return link.kind === "demo"; });
  }

  function liveBadge(ui) {
    var badge = el("span", "live");
    badge.append(el("i", null, { "aria-hidden": "true" }), document.createTextNode(ui.live));
    return badge;
  }

  /* Asymmetric bento on a 6-column grid. With both flagships visible: a wide lead (4),
     a tall second (2 × 2 rows) and two regulars beside it. The rest pack into rows of 6;
     a short row stretches its cards instead of leaving a hole. */
  function layoutProjects() {}

  function layoutProjectsUnused() {
    var cards = Array.prototype.filter.call(document.querySelectorAll(".project"), function (card) {
      card.style.removeProperty("--span");
      card.style.removeProperty("--rows");
      card.classList.remove("is-tall");
      return !card.classList.contains("is-filtered-out");
    });
    var isFlag = function (card) { return card.classList.contains("flagship"); };
    var rest = cards;
    if (cards.length >= 2 && isFlag(cards[0]) && isFlag(cards[1])) {
      setSpan(cards[0], 3);
      setSpan(cards[1], 3);
      rest = cards.slice(2);
    }
    var row = [];
    var used = 0;
    var flush = function () {
      if (row.length === 1) row[0].span = Math.min(3, Math.max(row[0].span, 2));
      else {
        var left = 6 - used;
        for (var i = 0; left > 0 && row.length > 1; i += 1, left -= 1) row[i % row.length].span += 1;
      }
      row.forEach(function (entry) { setSpan(entry.card, entry.span); });
      row = [];
      used = 0;
    };
    rest.forEach(function (card) {
      var want = isFlag(card) ? 3 : 2;
      if (used + want > 6) flush();
      row.push({ card: card, span: want });
      used += want;
    });
    flush();
  }

  function setSpan(card, span, rows) {
    card.style.setProperty("--span", String(span));
    if (rows) card.style.setProperty("--rows", String(rows));
  }

  function skillBlock(profile, ui) {
    var section = el("section", "block", { id: "skills" });
    var grid = el("div", "skills");
    profile.skills.forEach(function (group) {
      var card = el("article", "skill-row");
      var pills = el("ul", "pills");
      group.items.forEach(function (item) {
        var key = skillKey(item);
        if (!key) {
          pills.append(el("li", null, null, item));
          return;
        }
        pills.append(el("li", null, null, el("button", null, {
          type: "button",
          "data-skill": key,
          "aria-pressed": "false",
          onclick: function () {
            setSkill(state.skill === key ? "" : key, item);
            var work = document.getElementById("work");
            if (state.skill && work) work.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
          }
        }, item)));
      });
      card.append(el("h3", null, null, group.title), pills);
      grid.append(card);
    });
    section.append(sectionHead(ui.skills), grid);
    return section;
  }

  function skillKey(text) {
    var value = String(text || "");
    if (/\bskulpt\b/i.test(value) && !/python/i.test(value)) return "skulpt";
    if (/python|skulpt/i.test(value)) return "python";
    if (/firebase/i.test(value)) return "firebase";
    if (/apps script/i.test(value)) return "gas";
    if (/\bpwa\b/i.test(value)) return "pwa";
    if (/\bai\b|openai|cursor/i.test(value)) return "ai";
    if (/ui\/ux|интерфейс урока|интерфейс веб|web product interface|lesson ui/i.test(value)) return "ui";
    return "";
  }

  function matchesSkill(text, key) {
    var value = String(text || "");
    if (key === "skulpt") return /skulpt/i.test(value);
    if (key === "python") return /python|skulpt/i.test(value);
    if (key === "firebase") return /firebase/i.test(value);
    if (key === "gas") return /apps script/i.test(value);
    if (key === "pwa") return /\bpwa\b/i.test(value);
    if (key === "ai") return /\bai\b|openai|cursor/i.test(value);
    if (key === "ui") return /react|css|интерфейс|interface|ui/i.test(value);
    return false;
  }

  function projectSkillText(project) {
    var bits = [project.title, (project.stack || []).join(" "), (project.tags || []).join(" ")];
    (project.points || []).forEach(function (point) {
      bits.push(point.task, point.solution, point.result);
    });
    return bits.join(" ");
  }

  function setSkill(key, label) {
    state.skill = key || "";
    state.skillLabel = key ? (label || state.skillLabel || key) : "";
    applySkillFocus();
  }

  function applySkillFocus() {
    var ui = currentUi;
    var active = state.skill;
    document.querySelectorAll(".project, .work-row").forEach(function (card) {
      var project = currentProjects[Number(card.dataset.index)];
      var hit = !!(active && project && matchesSkill(projectSkillText(project), active));
      card.classList.toggle("is-hit", hit);
      card.classList.toggle("is-dim", !!(active && !hit && !card.classList.contains("is-filtered-out")));
    });
    var freshLabel = "";
    document.querySelectorAll("[data-skill]").forEach(function (button) {
      var on = button.dataset.skill === active;
      button.setAttribute("aria-pressed", on ? "true" : "false");
      if (on && !freshLabel) freshLabel = button.textContent;
    });
    if (freshLabel) state.skillLabel = freshLabel;
    var banner = document.querySelector(".skill-banner");
    if (!banner || !ui) return;
    banner.hidden = !active;
    var text = banner.querySelector(".skill-banner-text");
    if (text) text.textContent = active ? ui.skillFocus + ": " + (state.skillLabel || active) : "";
  }

  function eduBlock(profile, ui) {
    var section = el("section", "block", { id: "education" });
    var list = el("ul", "facts");
    profile.education.slice().sort(function (a, b) {
      function rank(item) {
        var year = parseInt(item.title, 10) || 0;
        return year * 10;
      }
      return rank(b) - rank(a);
    }).forEach(function (item, index) {
      var row = el("li", index === 0 ? "fact-lead" : (index === 1 ? "fact-sub" : ""));
      var detail = el("span", "fact-body");
      detail.append(el("span", "fact-program", null, item.program || item.detail));
      if (item.program && item.detail) detail.append(el("span", "fact-org", null, item.detail));
      if (item.scores && item.scores.length) {
        var scores = el("div", "stem-scores screen-only");
        item.scores.forEach(function (score) {
          var chip = el("span", "stem-chip");
          chip.append(document.createTextNode(score.name + " "), el("strong", null, null, score.val));
          scores.append(chip);
        });
        detail.append(scores);
      } else if (item.extra) detail.append(el("span", "screen-only extra", null, " " + item.extra));
      row.append(el("b", null, null, item.title), detail);
      list.append(row);
    });
    section.append(sectionHead(ui.education), list);
    return section;
  }

  function diagnosticsBlock(ui) {
    var section = el("section", "block block-diag", { id: "diagnostics" });
    section.append(el("p", "diag-print print-only", null, diagPrintLine()), scorecard(ui));
    return section;
  }

  function axisById(id) {
    var axes = window.RESUME.diagnostics.axes;
    for (var i = 0; i < axes.length; i += 1) if (axes[i].id === id) return axes[i];
    return null;
  }

  function axisLabel(axis, mode) {
    var pack = mode === "radar" ? axis.radar : axis;
    if (state.lang === "en" && state.track === "builder" && pack.enBuilder) return pack.enBuilder;
    return pack[state.lang];
  }

  function axisHint(axis) {
    if (state.lang === "en" && state.track === "builder" && axis.hint.enBuilder) return axis.hint.enBuilder;
    return axis.hint[state.lang];
  }

  function formatScore(value) {
    return value % 1 === 0 ? String(value) : value.toFixed(2);
  }

  function diagPrintLine() {
    var data = window.RESUME.diagnostics;
    var parts = data.order.education.map(function (id) {
      var axis = axisById(id);
      return axisLabel(axis, "full") + " " + formatScore(axis.value);
    });
    var status = data.status[state.lang];
    return "Teacher Competence Diagnostics — " + data.total + " / 100 (" + status + "): " + parts.join(" • ");
  }

  function scorecard(ui) {
    var data = window.RESUME.diagnostics;
    var card = el("article", "scorecard screen-only spot beam");
    card.append(el("span", "beam", { "aria-hidden": "true" }));
    card.setAttribute("aria-label", ui.diagTitle);

    var head = el("div", "diag-head");
    var titles = el("div", "diag-titles");
    titles.append(el("h3", null, null, ui.diagTitle), el("p", null, null, ui.diagKicker));
    var score = el("div", "diag-score");
    var figure = el("p", "diag-figure");
    figure.append(el("b", null, { "data-count": data.total }, data.total), el("span", null, null, " / 100"));
    var pill = el("p", "diag-pill");
    pill.append(el("i", null, { "aria-hidden": "true" }), document.createTextNode(ui.diagExpert));
    score.append(figure, pill);
    head.append(titles, score);

    var body = el("div", "diag-body");
    body.append(radarChart(data, card), barColumn(data, ui, card));
    var hint = el("p", "diag-hint", { "aria-live": "polite" }, ui.diagHint);
    card.append(head, body, hint);

    card.addEventListener("pointerleave", function (event) {
      if (event.pointerType === "touch") return;
      setDiagActive(card, "");
    });
    card.addEventListener("focusout", function (event) {
      if (!card.contains(event.relatedTarget)) setDiagActive(card, "");
    });
    return card;
  }

  function bindAxis(node, card, id) {
    node.dataset.axis = id;
    node.addEventListener("pointerenter", function () { setDiagActive(card, id); });
    node.addEventListener("focus", function () { setDiagActive(card, id); });
    node.addEventListener("click", function () { setDiagActive(card, id); playClick(); });
  }

  function setDiagActive(card, id) {
    var ui = currentUi;
    card.classList.toggle("is-hot", !!id);
    card.dataset.active = id || "";
    card.querySelectorAll("[data-axis]").forEach(function (node) {
      node.classList.toggle("is-on", !!id && node.dataset.axis === id);
    });
    var hint = card.querySelector(".diag-hint");
    var axis = id ? axisById(id) : null;
    if (hint && ui) hint.textContent = axis ? axisHint(axis) : ui.diagHint;
    var hub = card.querySelector(".radar-hub");
    var score = card.querySelector(".radar-score");
    var caption = card.querySelector(".radar-caption");
    if (hub && score && caption) {
      if (axis) {
        score.textContent = formatScore(axis.value);
        caption.textContent = axisLabel(axis, "radar");
        hub.classList.add("is-on");
      } else hub.classList.remove("is-on");
    }
  }

  function radarChart(data, card) {
    var order = data.order.education;
    var count = order.length;
    var gradId = "diag-fill-" + Math.random().toString(36).slice(2, 8);
    var svg = svgEl("svg", {
      class: "radar",
      viewBox: "-220 -180 440 360",
      role: "group",
      "aria-label": data.total + " / 100",
      overflow: "hidden"
    });
    var title = svgEl("title");
    title.textContent = data.total + " / 100";
    var defs = svgEl("defs");
    var grad = svgEl("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "1", y2: "1" });
    var stopA = svgEl("stop", { offset: "0" });
    var stopB = svgEl("stop", { offset: "1" });
    stopA.setAttribute("style", "stop-color: var(--accent); stop-opacity: 0.55");
    stopB.setAttribute("style", "stop-color: var(--accent-2); stop-opacity: 0.2");
    grad.append(stopA, stopB);
    defs.append(grad);
    svg.append(title, defs);
    [0.25, 0.5, 0.75, 1].forEach(function (scale, index, list) {
      svg.append(svgEl("polygon", {
        class: "radar-grid" + (index === list.length - 1 ? " is-outer" : ""),
        points: ringPoints(count, scale)
      }));
    });
    order.forEach(function (id, index) {
      var outer = polar(index, count, 1);
      svg.append(svgEl("line", { class: "radar-spoke", x1: "0", y1: "0", x2: outer[0], y2: outer[1] }));
    });
    var scaler = svgEl("g", { class: "radar-scaler" });
    scaler.append(
      svgEl("polygon", { class: "radar-fill", points: valuePoints(order), fill: "url(#" + gradId + ")" }),
      svgEl("polygon", { class: "radar-line", points: valuePoints(order), fill: "none" })
    );
    svg.append(scaler);
    order.forEach(function (id, index) {
      var axis = axisById(id);
      var dotAt = polar(index, count, axis.value / 100);
      var labelAt = polar(index, count, 1.16);
      var group = svgEl("g", { class: "radar-axis", tabindex: "0", role: "button" });
      var fullName = axisLabel(axis, "radar");
      group.setAttribute("aria-label", axisLabel(axis, "full") + " " + formatScore(axis.value));
      group.append(
        svgEl("circle", { class: "radar-glow", cx: dotAt[0], cy: dotAt[1], r: "8" }),
        svgEl("circle", { class: "radar-hit", cx: dotAt[0], cy: dotAt[1], r: "12" }),
        svgEl("circle", { class: "radar-dot", cx: dotAt[0], cy: dotAt[1], r: "3.2" })
      );
      var label = svgEl("text", {
        class: "radar-label",
        x: labelAt[0],
        y: labelAt[1],
        "text-anchor": anchorFor(labelAt[0]),
        "dominant-baseline": "middle",
        "font-size": "13"
      });
      label.textContent = fullName;
      group.append(label);
      bindAxis(group, card, id);
      svg.append(group);
    });
    var hub = svgEl("g", { class: "radar-hub" });
    hub.append(
      svgEl("circle", { class: "radar-hub-plate", cx: "0", cy: "6", r: "34" }),
      svgEl("text", { class: "radar-score", x: "0", y: "0", "text-anchor": "middle", "dominant-baseline": "central" }),
      svgEl("text", { class: "radar-caption", x: "0", y: "20", "text-anchor": "middle" })
    );
    svg.append(hub);
    return svg;
  }

  function barColumn(data, ui, card) {
    var list = el("div", "diag-rows");
    data.order[state.track].forEach(function (id, index) {
      var axis = axisById(id);
      var row = el("button", "diag-row", { type: "button" });
      var val = el("span", "diag-val");
      val.append(document.createTextNode(formatScore(axis.value)));
      if (axis.max) val.append(el("em", "max-badge", null, ui.diagMax));
      var bar = el("span", "diag-bar", { "aria-hidden": "true" });
      var fill = document.createElement("i");
      fill.style.setProperty("--v", String(axis.value));
      fill.style.transitionDelay = (index * 45) + "ms";
      bar.append(fill);
      row.append(el("span", "diag-name", null, axisLabel(axis, "full")), val, bar);
      row.setAttribute("aria-label", axisLabel(axis, "full") + " " + formatScore(axis.value));
      bindAxis(row, card, id);
      list.append(row);
    });
    return list;
  }

  function svgEl(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (attrs[key] != null) node.setAttribute(key, attrs[key]);
      });
    }
    return node;
  }

  /* Polygon stays small in ems so the full words around it stay readable. */
  var RADAR_R = 98;

  function polar(index, count, scale) {
    var angle = -Math.PI / 2 + index * (2 * Math.PI / count);
    var radius = RADAR_R * scale;
    return [(Math.cos(angle) * radius).toFixed(1), (Math.sin(angle) * radius).toFixed(1)];
  }

  function ringPoints(count, scale) {
    var points = [];
    for (var i = 0; i < count; i += 1) points.push(polar(i, count, scale).join(","));
    return points.join(" ");
  }

  function valuePoints(order) {
    return order.map(function (id, index) {
      return polar(index, order.length, axisById(id).value / 100).join(",");
    }).join(" ");
  }

  /* Pull the viewBox tight around the full words so none are clipped into a false abbreviation. */
  function fitRadar(force) {
    var svg = document.querySelector(".radar");
    if (!svg) return;
    if (!force && svg.dataset.fit === "1") return;
    var box;
    try { box = svg.getBBox(); } catch (error) { return; }
    if (!box || box.width < 40 || box.height < 40) return;
    var pad = 22;
    svg.setAttribute("viewBox", [
      (box.x - pad).toFixed(1),
      (box.y - pad).toFixed(1),
      (box.width + pad * 2).toFixed(1),
      (box.height + pad * 2).toFixed(1)
    ].join(" "));
    svg.dataset.fit = "1";
  }

  function anchorFor(x) {
    var n = Number(x);
    if (n < -18) return "end";
    if (n > 18) return "start";
    return "middle";
  }

  function closingBlock(profile, ui) {
    var person = window.RESUME.person;
    var section = el("section", "block closing", { id: "contact" });
    var list = el("ul", "facts");
    profile.languages.forEach(function (item) {
      var row = el("li");
      row.append(el("b", null, null, item.name), el("span", null, null, item.level));
      list.append(row);
    });
    section.append(list, el("h2", "close-title", null, ui.closeTitle), el("p", "format", null, profile.format), availabilityNode(), concierge(ui, person));
    return section;
  }

  /* ---------- GitHub enrichment ---------- */

  function applyRepoMeta() {
    document.querySelectorAll("[data-repo]").forEach(function (node) {
      var repo = repoMeta[(node.dataset.repo || "").toLowerCase()];
      if (!repo) return;
      var lang = node.querySelector("[data-lang-slot]");
      var year = node.querySelector("[data-year-slot]");
      if (lang && repo.language && !/^(HTML|CSS)$/i.test(repo.language)) lang.textContent = repo.language;
      if (year && repo.pushed_at) year.textContent = String(repo.pushed_at).slice(0, 4);
      var stars = node.querySelector("[data-star-slot]");
      if (stars && repo.stars > 0) stars.textContent = " · ★ " + repo.stars;
      if (!node.querySelector(".links a") && repo.homepage) {
        var href = safeUrl(repo.homepage);
        if (href) {
          var links = node.querySelector(".links");
          if (!links) return;
          links.append(externalLink(href, "Live Demo", "demo"));
          links.append(el("span", "print-url", null, href.replace(/^https?:\/\//, "").replace(/\/$/, "")));
        }
      }
    });
  }

  function loadRepos() {
    try {
      var cached = sessionStorage.getItem(GH_KEY);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length) return Promise.resolve(parsed);
      }
    } catch (error) { /* cache miss */ }
    if (!window.fetch) return Promise.resolve(null);
    return fetch(GH_URL, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) {
        if (!response.ok) return null;
        return response.json();
      })
      .then(function (data) {
        if (!Array.isArray(data)) return null;
        var slim = data.filter(function (repo) { return repo && !repo.fork; }).map(function (repo) {
          return {
            name: repo.name,
            language: repo.language || "",
            stars: repo.stargazers_count || 0,
            homepage: repo.homepage || "",
            pushed_at: repo.pushed_at || "",
            html_url: repo.html_url || ""
          };
        });
        try { sessionStorage.setItem(GH_KEY, JSON.stringify(slim)); } catch (error) { /* private mode */ }
        return slim;
      })
      .catch(function () { return null; });
  }

  /* ---------- Count-up (once per page load) ---------- */

  function observeCounters() {
    if (counterObserver) counterObserver.disconnect();
    counterObserver = null;
    var hosts = [];
    document.querySelectorAll(".impact, .scorecard").forEach(function (node) { hosts.push(node); });
    if (reduceMotion || !("IntersectionObserver" in window)) {
      hosts.forEach(function (node) { node.classList.add("is-in"); });
      return;
    }
    counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var node = entry.target.classList.contains("diag-head") ? entry.target.closest(".scorecard") : entry.target;
        if (!node || node.classList.contains("is-in")) return;
        node.classList.add("is-in");
        node.querySelectorAll("[data-count]").forEach(function (item) {
          item.textContent = item.getAttribute("data-count");
        });
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.05 });
    hosts.forEach(function (node) {
      counterObserver.observe(node.classList.contains("scorecard") ? (node.querySelector(".diag-head") || node) : node);
    });
  }

  function settleCounters() {
    document.querySelectorAll("[data-count]").forEach(function (node) {
      node.textContent = node.getAttribute("data-count");
    });
  }

  function countUp(node) {
    var original = node.getAttribute("data-count");
    if (!original) return;
    node.textContent = original;
    node.setAttribute("aria-label", original);
  }

  /* ---------- Global listeners ---------- */

  var scrollQueued = false;
  var pointerEvent = null;
  var pointerQueued = false;
  var tiltNode = null;
  var magnetNode = null;

  function bindGlobal() {
    window.addEventListener("scroll", queueScroll, { passive: true });
    window.addEventListener("resize", queueScroll, { passive: true });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", resetPointerEffects);
    document.addEventListener("keydown", onKey);
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    var onReduce = function () {
      reduceMotion = reduceQuery.matches;
      if (reduceMotion) resetPointerEffects();
      onScroll();
    };
    if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
    else if (reduceQuery.addListener) reduceQuery.addListener(onReduce);
  }

  function queueScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(onScroll);
  }

  function onScroll() {
    scrollQueued = false;
    var y = window.scrollY || 0;
    var bar = document.getElementById("topbar");
    if (bar) bar.classList.toggle("is-scrolled", y > 12);
    var height = document.documentElement.scrollHeight - window.innerHeight;
    if (!nativeScroll) {
      document.documentElement.style.setProperty("--read", height > 0 ? Math.min(1, y / height).toFixed(4) : "0");
    }

    placeSegs();
    var jobs = document.querySelector(".chronicle");
    if (!jobs) return;
    var line = window.innerHeight * 0.6;
    var rect = jobs.getBoundingClientRect();
    var progress = reduceMotion ? 1 : Math.max(0, Math.min(1, (line - rect.top) / rect.height));
    if (!nativeScroll) jobs.style.setProperty("--beam", progress.toFixed(4));
    jobs.querySelectorAll(".job").forEach(function (job) {
      job.classList.toggle("is-lit", reduceMotion || job.getBoundingClientRect().top + 28 < line);
    });
  }

  function onPointerMove(event) {
    if (reduceMotion || event.pointerType === "touch") return;
    pointerEvent = event;
    if (pointerQueued) return;
    pointerQueued = true;
    requestAnimationFrame(applyPointer);
  }

  function applyPointer() {
    pointerQueued = false;
    var event = pointerEvent;
    if (!event || overlay) return;
    var target = event.target instanceof Element ? event.target : null;
    var x = event.clientX;
    var y = event.clientY;
    document.documentElement.style.setProperty("--px", x + "px");
    document.documentElement.style.setProperty("--py", y + "px");

    var spot = target && target.closest(".spot");
    if (spot) {
      var box = spot.getBoundingClientRect();
      spot.style.setProperty("--mouse-x", (x - box.left).toFixed(1) + "px");
      spot.style.setProperty("--mouse-y", (y - box.top).toFixed(1) + "px");
    }

    var tilt = finePointer && target ? target.closest(".project.flagship, .portrait") : null;
    if (tiltNode && tiltNode !== tilt) tiltNode.style.transform = "";
    tiltNode = tilt;
    if (tilt) {
      var rect = tilt.getBoundingClientRect();
      var dx = clamp((x - rect.left) / rect.width - 0.5, -0.5, 0.5);
      var dy = clamp((y - rect.top) / rect.height - 0.5, -0.5, 0.5);
      var tiltY = clamp(dx * 4, -2, 2);
      var tiltX = clamp(-dy * 4, -2, 2);
      tilt.style.transform = "perspective(1200px) rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg)";
      tilt.style.setProperty("--sheen-x", ((dx + 0.5) * 100).toFixed(1) + "%");
      tilt.style.setProperty("--sheen-y", ((dy + 0.5) * 100).toFixed(1) + "%");
    }

    var magnet = finePointer && target ? target.closest(".magnet") : null;
    if (magnetNode && magnetNode !== magnet) magnetNode.style.transform = "";
    magnetNode = magnet;
    if (magnet) {
      var mb = magnet.getBoundingClientRect();
      var mx = clamp((x - (mb.left + mb.width / 2)) * 0.18, -5, 5);
      var my = clamp((y - (mb.top + mb.height / 2)) * 0.18, -5, 5);
      magnet.style.transform = "translate(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px)";
    }
  }

  function resetPointerEffects() {
    if (tiltNode) tiltNode.style.transform = "";
    if (magnetNode) magnetNode.style.transform = "";
    tiltNode = null;
    magnetNode = null;
  }

  function onKey(event) {
    var key = (event.key || "").toLowerCase();
    if ((event.metaKey || event.ctrlKey) && !event.altKey && key === "k") {
      event.preventDefault();
      if (overlay && overlay.kind === "palette") closeOverlay();
      else openPalette();
      return;
    }
    if (!overlay) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeOverlay();
    } else if (event.key === "Tab") {
      trapFocus(event, overlay.panel);
    }
  }

  function beforePrint() {
    settleCounters();
    closeOverlay(true);
    resetPointerEffects();
    document.title = titleFor(state.track, state.lang);
    document.querySelectorAll("[data-count]").forEach(function (node) {
      node.textContent = node.getAttribute("data-count");
    });
    document.querySelectorAll(".project.is-filtered-out:not(.optional)").forEach(function (node) {
      node.classList.remove("is-filtered-out");
      node.dataset.printRestore = "1";
    });
  }

  function afterPrint() {
    document.querySelectorAll('[data-print-restore="1"]').forEach(function (node) {
      node.classList.add("is-filtered-out");
      delete node.dataset.printRestore;
    });
  }

  /* ---------- Overlays: drawer and palette ---------- */

  function openOverlay(kind, build, opener) {
    var keepOpener = overlay ? overlay.opener : null;
    closeOverlay(true);
    var root = document.getElementById(kind === "palette" ? "palette" : "modal");
    if (!root) return null;
    root.classList.remove("is-closing");
    var panel = null;
    var reveal = function () {
      panel = build(root);
      root.hidden = false;
      document.documentElement.classList.add("has-overlay");
      setInert(true);
      resetPointerEffects();
      overlay = { kind: kind, root: root, panel: panel, opener: keepOpener || opener || document.activeElement };
      var focusTarget = panel.querySelector("[data-autofocus]") || panel;
      focusTarget.focus({ preventScroll: true });
    };
    if (!reduceMotion && document.startViewTransition) document.startViewTransition(reveal);
    else reveal();
    return panel;
  }

  function closeOverlay(immediate) {
    if (!overlay) return;
    var current = overlay;
    overlay = null;
    setInert(false);
    document.documentElement.classList.remove("has-overlay");
    var finish = function () {
      if (overlay && overlay.root === current.root) return;
      current.root.hidden = true;
      current.root.classList.remove("is-closing");
      current.root.replaceChildren();
    };
    if (immediate || reduceMotion) finish();
    else if (document.startViewTransition) document.startViewTransition(finish);
    else {
      current.root.classList.add("is-closing");
      setTimeout(finish, 200);
    }
    if (!immediate && current.opener && document.contains(current.opener) && current.opener.focus) {
      current.opener.focus({ preventScroll: true });
    }
  }

  function setInert(on) {
    ["topbar", "content", "dock"].forEach(function (id) {
      var node = document.getElementById(id);
      if (!node) return;
      if (on) node.setAttribute("inert", "");
      else node.removeAttribute("inert");
    });
  }

  function trapFocus(event, panel) {
    var nodes = Array.prototype.filter.call(
      panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      function (node) { return node.offsetWidth || node.offsetHeight || node === document.activeElement; }
    );
    if (!nodes.length) { event.preventDefault(); return; }
    var first = nodes[0];
    var last = nodes[nodes.length - 1];
    var active = document.activeElement;
    if (event.shiftKey && (active === first || !panel.contains(active) || active === panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  function caseContext(project) {
    var map = window.RESUME.caseContext || {};
    var byTrack = map[state.track] || {};
    var byLang = byTrack[state.lang] || {};
    return byLang[project.repo] || "";
  }

  function sandbox(project, demo, ui, study, panel) {
    var href = safeUrl(demo.href);
    var bar = el("div", "case-tabs", { role: "tablist" });
    var caseBtn = el("button", "is-on", { type: "button", role: "tab", "aria-selected": "true" }, ui.caseTab);
    var liveBtn = el("button", null, { type: "button", role: "tab", "aria-selected": "false" }, ui.liveTab + " ▶");
    bar.append(caseBtn, liveBtn);
    if (project.repo === "duty-free-erp-system") bar.append(el("span", "pin-chip", null, ui.livePin));
    var stage = el("div", "sandbox", { hidden: "" });
    var tools = el("div", "sandbox-tools");
    var desk = el("button", "is-on", { type: "button" }, ui.liveDesk);
    var phone = el("button", null, { type: "button" }, ui.liveMobile);
    var open = el("a", "ghost-link", { href: href, target: "_blank", rel: "noopener noreferrer" });
    open.append(document.createTextNode(ui.liveOpen), el("span", "arrow", { "aria-hidden": "true" }, "↗"));
    tools.append(desk, phone, open);
    var frame = el("div", "sandbox-frame");
    var skeleton = el("div", "sandbox-skeleton", null, ui.liveTab);
    var fallback = el("div", "sandbox-fallback", { hidden: "" });
    fallback.append(el("p", null, null, ui.liveBlocked), open.cloneNode(true));
    var iframe = document.createElement("iframe");
    iframe.title = project.title;
    iframe.hidden = true;
    iframe.setAttribute("referrerpolicy", "no-referrer");
    iframe.setAttribute("loading", "lazy");
    var loaded = false;
    var armed = false;
    function showFallback() {
      iframe.hidden = true;
      skeleton.hidden = true;
      fallback.hidden = false;
    }
    iframe.addEventListener("load", function () {
      loaded = true;
      skeleton.hidden = true;
      iframe.hidden = false;
    });
    iframe.addEventListener("error", showFallback);
    function arm() {
      if (armed) return;
      armed = true;
      frame.append(skeleton, iframe, fallback);
      iframe.src = href;
      setTimeout(function () { if (!loaded) showFallback(); }, 4500);
    }
    function select(live) {
      caseBtn.classList.toggle("is-on", !live);
      liveBtn.classList.toggle("is-on", live);
      caseBtn.setAttribute("aria-selected", live ? "false" : "true");
      liveBtn.setAttribute("aria-selected", live ? "true" : "false");
      study.hidden = live;
      stage.hidden = !live;
      panel.classList.toggle("is-sandbox", live);
      if (live) arm();
    }
    caseBtn.addEventListener("click", function () { select(false); });
    liveBtn.addEventListener("click", function () { select(true); playClick(); });
    desk.addEventListener("click", function () {
      frame.classList.remove("is-mobile");
      desk.classList.add("is-on");
      phone.classList.remove("is-on");
    });
    phone.addEventListener("click", function () {
      frame.classList.add("is-mobile");
      phone.classList.add("is-on");
      desk.classList.remove("is-on");
    });
    stage.append(tools, frame);
    var wrap = el("div", "case-switch");
    wrap.append(bar, stage);
    return wrap;
  }

  function sceneOptions() {
    var ru = state.lang === "ru";
    if (state.track === "builder") {
      return [
        { label: "Full-time Remote", text: ru
          ? "Здравствуйте. Меня зовут Эмир Усеинов. Пишу по поводу полной удалённой занятости: веб-продукты, EdTech и автоматизация. Часовой пояс UTC+6, Бишкек."
          : "Hello. I am Emir Useinov. I am writing about a full-time remote role in web products, EdTech and automation. I am in Bishkek, UTC+6." },
        { label: ru ? "EdTech / LXD-проект" : "EdTech / LXD project", text: ru
          ? "Здравствуйте. Меня зовут Эмир Усеинов. Могу взять EdTech / LXD-проект: тренажёр, журнал или система оценивания, от сценария до адреса."
          : "Hello. I am Emir Useinov. I can take an EdTech / LXD project: a trainer, a journal or an assessment flow, from the scenario to a URL." },
        { label: ru ? "MVP / Автоматизация под ключ" : "Turnkey MVP / automation", text: ru
          ? "Здравствуйте. Меня зовут Эмир Усеинов. Могу собрать MVP или автоматизацию под ключ на Vercel, Firebase или Google Apps Script."
          : "Hello. I am Emir Useinov. I can ship a turnkey MVP or automation on Vercel, Firebase or Google Apps Script." }
      ];
    }
    return [
      { label: ru ? "Релокация (ОАЭ / Азия)" : "Relocation (UAE / Asia)", text: ru
        ? "Здравствуйте. Меня зовут Эмир Усеинов, учитель информатики. Рассматриваю релокацию в ОАЭ или Азию. Сейчас Бишкек, UTC+6."
        : "Hello. I am Emir Useinov, a computer science teacher. I am open to relocation in the UAE or Asia. I am in Bishkek, UTC+6." },
      { label: ru ? "Международная / частная школа" : "International / private school", text: ru
        ? "Здравствуйте. Меня зовут Эмир Усеинов. Пишу по поводу позиции учителя информатики в международной или частной школе."
        : "Hello. I am Emir Useinov. I am writing about a computer science teaching post at an international or private school." },
      { label: ru ? "Онлайн-направление / EdTech" : "Online track / EdTech", text: ru
        ? "Здравствуйте. Меня зовут Эмир Усеинов. Интересно онлайн-направление или EdTech: информатика, Python и свои инструменты для класса."
        : "Hello. I am Emir Useinov. I am interested in an online track or EdTech role: computer science, Python and classroom tools I build myself." }
    ];
  }

  function concierge(ui, person) {
    var box = el("div", "concierge no-print");
    box.append(el("h3", null, null, ui.concierge));
    var scenes = sceneOptions();
    var chosen = 0;
    var mail = el("a", "btn btn-primary", { href: emailHref(person.email) }, ui.sceneMail);
    var telegram = el("a", "btn", { target: "_blank", rel: "noopener noreferrer" }, ui.sceneTelegram);
    var chips = el("div", "scene-row");
    function applyScene(index) {
      chosen = index;
      var text = scenes[index].text;
      chips.querySelectorAll("button").forEach(function (button, buttonIndex) {
        button.setAttribute("aria-pressed", buttonIndex === index ? "true" : "false");
      });
      mail.href = "mailto:" + person.email + "?subject=" + encodeURIComponent(scenes[index].label) + "&body=" + encodeURIComponent(text);
      telegram.href = telegramHref(person.telegram) + "?text=" + encodeURIComponent(text);
    }
    scenes.forEach(function (scene, index) {
      chips.append(el("button", null, {
        type: "button",
        "aria-pressed": "false",
        onclick: function () { applyScene(index); playClick(); }
      }, scene.label));
    });
    var actions = el("div", "close-actions");
    actions.append(
      el("button", "btn", { type: "button", onclick: function () { copyText(person.email, ui.copiedEmail); } }, ui.cmdCopyEmail),
      mail,
      telegram,
      el("button", "btn", { type: "button", onclick: printCv }, ui.printFull)
    );
    box.append(chips, actions);
    applyScene(0);
    return box;
  }

  function markdownProfile() {
    var person = window.RESUME.person;
    var profile = window.RESUME[state.track][state.lang];
    var data = window.RESUME.diagnostics;
    var lines = ["# " + person.name[state.lang], "", profile.title, "", profile.summary, "", "## Contact", "", "- Email: " + person.email, "- Telegram: https://t.me/EmBet315", "- GitHub: " + person.github, "- Site: " + hrLink(), "", "## Teacher Competence Diagnostics", "", "92.81 / 100 (" + (state.lang === "ru" ? "Эксперт" : "Expert") + ")", ""];
    data.order[state.track].forEach(function (id) {
      var axis = axisById(id);
      lines.push("- " + axisLabel(axis, "full") + ": " + formatScore(axis.value));
    });
    lines.push("", "## Experience", "");
    profile.experience.forEach(function (job) {
      lines.push("### " + job.role);
      lines.push(job.org.replace(/\n/g, " · ") + " · " + job.when.replace(/\n/g, " / "));
      (job.highlights || []).forEach(function (item) { lines.push("- " + String(item).replace(/\*\*/g, "")); });
      lines.push("");
    });
    lines.push("## Selected work", "");
    profile.projects.forEach(function (project) {
      if (project.optional) return;
      var demo = (project.links || []).filter(function (link) { return link.kind === "demo"; })[0];
      lines.push("### " + project.title);
      lines.push((project.stack || []).join(" · "));
      if (demo) lines.push(demo.href);
      lines.push("");
    });
    lines.push("## Education", "");
    profile.education.forEach(function (item) {
      lines.push("- " + item.title + " — " + (item.program || item.detail));
      if (item.program && item.detail) lines.push("  " + item.detail);
    });
    lines.push("", "## Languages", "");
    profile.languages.forEach(function (item) { lines.push("- " + item.name + ": " + item.level); });
    return lines.join("\n");
  }

  function openCase(index, opener) {
    var project = currentProjects[index];
    var ui = currentUi;
    if (!project || !ui) return;
    var repo = repoMeta[(project.repo || "").toLowerCase()] || {};
    openOverlay("modal", function (root) {
      var back = el("div", "modal-back");
      back.addEventListener("click", function () { closeOverlay(); });
      var panel = el("div", "drawer", { role: "dialog", "aria-modal": "true", "aria-labelledby": "case-title", tabindex: "-1" });

      var head = el("header", "drawer-head");
      var meta = el("p", "eyebrow");
      meta.textContent = [project.repo, repo.language || project.language, repo.pushed_at ? String(repo.pushed_at).slice(0, 4) : project.year].filter(Boolean).join(" · ");
      var close = el("button", "icon-btn drawer-close", { type: "button", "aria-label": ui.close, "data-autofocus": "1" }, icon("M4 4l8 8M12 4l-8 8", true));
      close.addEventListener("click", function () { closeOverlay(); });
      var titleRow = el("div", "drawer-title");
      titleRow.append(el("h2", null, { id: "case-title" }, project.title));
      if (hasDemo(project)) titleRow.append(liveBadge(ui));
      head.append(meta, titleRow, close);

      var body = el("div", "drawer-body");
      if (project.impact && project.impact.length) {
        var impact = el("section", "case-impact");
        var chips = el("ul", "impact-chips");
        project.impact.forEach(function (chip) { chips.append(el("li", null, null, chip)); });
        impact.append(el("h3", null, null, ui.impactTitle), chips);
        body.append(impact);
      }
      var study = el("div", "case-study");
      project.points.forEach(function (point, pointIndex) {
        var frame = el("section", "case-section is-context");
        frame.append(el("h3", null, null, ui.caseFrame));
        if (pointIndex === 0 && caseContext(project)) frame.append(el("p", "case-context", null, caseContext(project)));
        frame.append(el("p", null, null, point.task));
        var build = el("section", "case-section");
        build.append(el("h3", null, null, ui.caseBuild), el("p", null, null, point.solution));
        if (pointIndex === 0) {
          var stack = el("ul", "stack");
          project.stack.forEach(function (item) { stack.append(el("li", null, null, item)); });
          build.append(stack);
        }
        study.append(frame, build, caseSection(ui.caseEffect, point.result, "is-result"));
      });
      body.append(study);
      var demo = (project.links || []).filter(function (link) { return link.kind === "demo" && safeUrl(link.href); })[0];
      if (demo) body.insertBefore(sandbox(project, demo, ui, study, panel), study);

      var actions = el("div", "drawer-actions");
      var demos = (project.links || []).filter(function (link) { return link.kind === "demo"; });
      (project.links || []).forEach(function (link) {
        var href = safeUrl(link.href);
        if (!href) return;
        var isDemo = link.kind === "demo";
        var label = isDemo ? (demos.length > 1 ? link.label : ui.caseLive) : ui.caseCode;
        var anchor = el("a", "btn" + (isDemo && link === demos[0] ? " btn-primary" : ""), { href: href, target: "_blank", rel: "noopener noreferrer" });
        anchor.append(document.createTextNode(label), icon("M5 11 11 5M6 5h5v5", true));
        actions.append(anchor);
      });

      panel.append(head, body, actions);
      root.replaceChildren(back, panel);
      return panel;
    }, opener);
  }

  function caseSection(label, text, modifier) {
    var section = el("section", "case-section" + (modifier ? " " + modifier : ""));
    section.append(el("h3", null, null, label), el("p", null, null, text));
    return section;
  }

  function paletteItems() {
    var ui = currentUi;
    var person = window.RESUME.person;
    var items = [];
    var add = function (group, label, run, hint, keepOpen) {
      items.push({ group: group, label: label, run: run, hint: hint || "", keepOpen: !!keepOpen });
    };
    add(ui.cmdActions, ui.cmdCopyEmail, function () { copyText(person.email, ui.copiedEmail); }, person.email);
    add(ui.cmdActions, ui.cmdCopyTelegram, function () { copyText(person.telegram, ui.copiedTelegram); }, person.telegram);
    add(ui.cmdActions, ui.cmdGithub, function () { window.open(person.github, "_blank", "noopener"); }, "github.com/R1M1R");
    add(ui.cmdActions, ui.print, printCv, "PDF");
    add(ui.cmdActions, ui.copyMd, function () { copyText(markdownProfile(), ui.copiedMd); }, state.track + " · " + state.lang);
    add(ui.cmdActions, soundLabel(), toggleSound);
    add(ui.cmdActions, ui.langSwitch, function () { setLang(otherLang()); }, otherLang().toUpperCase());
    add(ui.cmdActions, themeLabel(), toggleTheme);
    if (!state.lock) {
      var other = state.track === "education" ? "builder" : "education";
      add(ui.cmdActions, ui.cmdTrack + ": " + ui.tracks[other], function () { setTrack(other); });
      add(ui.cmdActions, ui.copyLink, function () { copyText(hrLink(), ui.copiedLink); }, "lock=1");
    }
    [
      ["#diagnostics", ui.diagTitle],
      ["#experience", ui.experience],
      ["#work", ui.projects],
      ["#skills", ui.skills],
      ["#education", ui.education]
    ].forEach(function (row) {
      add(ui.cmdSections, row[1], function () {
        var node = document.querySelector(row[0]);
        if (node) node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });
    currentProjects.forEach(function (project, index) {
      if (!project || (project.optional && state.filter !== "all" && state.filter !== "ai")) return;
      add(ui.projects, project.title, function () { openCase(index); }, ui.cmdCase, true);
    });
    return items;
  }

  function openPalette() {
    var ui = currentUi;
    if (!ui) return;
    var items = paletteItems();
    var shown = [];
    var active = 0;
    var input;
    var list;

    function paint() {
      var query = input.value.trim().toLowerCase();
      shown = items.filter(function (item) {
        return (item.label + " " + item.hint + " " + item.group).toLowerCase().indexOf(query) !== -1;
      });
      if (active >= shown.length) active = 0;
      list.replaceChildren();
      if (!shown.length) {
        list.append(el("li", "palette-empty", { role: "presentation" }, ui.cmdEmpty));
        input.removeAttribute("aria-activedescendant");
        return;
      }
      var group = null;
      shown.forEach(function (item, index) {
        if (item.group !== group) {
          group = item.group;
          list.append(el("li", "palette-group", { role: "presentation" }, group));
        }
        var option = el("li", "palette-option", { id: "cmd-" + index, role: "option", "aria-selected": "false" });
        option.append(el("span", "label", null, item.label));
        if (item.hint) option.append(el("span", "hint", null, item.hint));
        option.addEventListener("click", function () { runItem(item); });
        option.addEventListener("pointermove", function () {
          if (active === index) return;
          active = index;
          mark(false);
        });
        list.append(option);
      });
      mark(true);
    }

    function mark(scroll) {
      list.querySelectorAll('[role="option"]').forEach(function (node) {
        node.setAttribute("aria-selected", node.id === "cmd-" + active ? "true" : "false");
      });
      input.setAttribute("aria-activedescendant", "cmd-" + active);
      var current = document.getElementById("cmd-" + active);
      if (scroll && current) current.scrollIntoView({ block: "nearest" });
    }

    function move(step) {
      if (!shown.length) return;
      active = (active + step + shown.length) % shown.length;
      mark(true);
    }

    openOverlay("palette", function (root) {
      var back = el("div", "palette-back");
      back.addEventListener("click", function () { closeOverlay(); });
      var panel = el("div", "palette-panel", { role: "dialog", "aria-modal": "true", "aria-label": ui.palette });
      var field = el("div", "palette-field");
      input = el("input", null, {
        type: "text",
        role: "combobox",
        "aria-expanded": "true",
        "aria-controls": "palette-list",
        "aria-autocomplete": "list",
        "aria-label": ui.paletteHint,
        placeholder: ui.paletteHint,
        autocomplete: "off",
        spellcheck: "false",
        "data-autofocus": "1"
      });
      field.append(icon("M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.6-1.4L14 14", true), input, el("kbd", null, null, "Esc"));
      list = el("ul", "palette-list", { id: "palette-list", role: "listbox", "aria-label": ui.palette });
      input.addEventListener("input", function () { active = 0; paint(); });
      input.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
        else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
        else if (event.key === "Enter") {
          event.preventDefault();
          if (shown[active]) runItem(shown[active]);
        }
      });
      panel.append(field, list, el("p", "palette-foot", { "aria-hidden": "true" }, ui.cmdNav));
      root.replaceChildren(back, panel);
      paint();
      return panel;
    });
  }

  function runItem(item) {
    if (item.keepOpen) { item.run(); return; }
    closeOverlay();
    item.run();
  }

  /* ---------- Dock, clipboard, toast ---------- */

  function renderDock(ui) {
    var dock = document.getElementById("dock");
    if (!dock) return;
    dock.setAttribute("aria-label", ui.dockContact + " · PDF · " + ui.langLabel);
    var person = window.RESUME.person;
    var contact = el("button", null, { type: "button", onclick: function () { copyText(person.email, ui.copiedEmail); } });
    contact.append(icon("M2.5 4.5h11v7h-11zM2.5 4.5 8 8.5l5.5-4", true), el("span", null, null, ui.dockContact));
    var pdf = el("button", "dock-pdf", { type: "button", onclick: printCv });
    pdf.append(icon("M8 2.5v7M5 7l3 3 3-3M3 12.5h10", true), el("span", null, null, "PDF"));
    var lang = el("button", null, { type: "button", lang: otherLang(), "aria-label": ui.langSwitch, onclick: function () { setLang(otherLang()); } });
    lang.append(icon("M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Zm-6 6h12M8 2c1.8 2 1.8 10 0 12M8 2c-1.8 2-1.8 10 0 12", true), el("span", null, null, ui.langShort));
    dock.replaceChildren(contact, pdf, lang);
  }

  function printCv() {
    closeOverlay(true);
    document.title = titleFor(state.track, state.lang);
    window.print();
  }

  function hrLink() {
    var url = new URL(window.RESUME.person.site);
    url.searchParams.set("track", state.track);
    url.searchParams.set("lang", state.lang);
    url.searchParams.set("lock", "1");
    return url.href;
  }

  function copyText(text, message) {
    playClick();
    var finish = function () { toast(message || (currentUi && currentUi.copied) || "Copied"); };
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(finish).catch(function () { fallbackCopy(text); finish(); });
    } else {
      fallbackCopy(text);
      finish();
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-999px";
    document.body.append(area);
    area.select();
    try { document.execCommand("copy"); } catch (error) { /* ignore */ }
    area.remove();
  }

  function toast(message) {
    var node = document.getElementById("toast");
    if (!node) return;
    node.replaceChildren(icon("M3.5 8.5 6.5 11.5 12.5 4.5", true), el("span", null, null, message));
    node.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { node.classList.remove("show"); }, 2000);
  }

  /* ---------- Helpers ---------- */

  function el(tag, className, attrs, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value == null || value === false) return;
        if (key === "onclick") node.addEventListener("click", value);
        else node.setAttribute(key, value);
      });
    }
    if (text instanceof Node) node.append(text);
    else if (text != null) node.textContent = text;
    return node;
  }

  /* 16-unit artwork sits inside a 22-unit frame so a 1.5 stroke and the GitHub mark
     cannot touch the SVG edge. Icon-only buttons do not slide this graphic on hover. */
  function icon(d, stroke) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("viewBox", "0 0 22 22");
    svg.setAttribute("overflow", "hidden");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var g = document.createElementNS(SVG_NS, "g");
    g.setAttribute("transform", "translate(3 3)");
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    if (stroke) {
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "1.5");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
    } else {
      path.setAttribute("fill", "currentColor");
    }
    g.append(path);
    svg.append(g);
    return svg;
  }

  function themeIcon() {
    return icon(state.theme === "dark"
      ? "M8 2.2a.7.7 0 0 1 .7.7V4a.7.7 0 1 1-1.4 0V2.9A.7.7 0 0 1 8 2.2Zm0 8.2A2.4 2.4 0 1 0 8 5.6a2.4 2.4 0 0 0 0 4.8ZM2.9 7.3a.7.7 0 0 1 .7.7.7.7 0 0 1-1.4 0 .7.7 0 0 1 .7-.7Zm11.2 0a.7.7 0 0 1 0 1.4.7.7 0 0 1 0-1.4ZM4.1 3.4a.7.7 0 0 1 1 .1.7.7 0 0 1-.1 1L4.4 5a.7.7 0 1 1-1-1l.7-.6Zm7.5 7.6a.7.7 0 0 1 1 .1l.6.7a.7.7 0 0 1-1 1l-.7-.6a.7.7 0 0 1 .1-1ZM8 12a.7.7 0 0 1 .7.7v1.1a.7.7 0 1 1-1.4 0V12.7A.7.7 0 0 1 8 12ZM3.4 11a.7.7 0 0 1 1 1l-.6.6a.7.7 0 0 1-1-1l.6-.6Zm9.2-6.6a.7.7 0 0 1 0 1l-.6.6a.7.7 0 1 1-1-1l.6-.6a.7.7 0 0 1 1 0Z"
      : "M8.2 1.6a.7.7 0 0 1 .2.8 4.2 4.2 0 1 0 5.2 5.2.7.7 0 0 1 1.1.6A5.6 5.6 0 1 1 7.4 1.4a.7.7 0 0 1 .8.2Z");
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function safeUrl(value) {
    try {
      var url = new URL(value);
      if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    } catch (error) { /* ignore */ }
    return "";
  }

  function isBlank(value) {
    return !value || !String(value).trim();
  }

  function isPlaceholder(value) {
    return /\[|ВСТАВИТЬ|TODO|УДАЛИТЬ|INSERT/i.test(String(value || ""));
  }

  function emailHref(value) {
    if (isPlaceholder(value)) return "";
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "mailto:" + value;
    return "";
  }

  function telegramHref(value) {
    if (isPlaceholder(value)) return "";
    var handle = String(value).trim().replace(/^@/, "").replace(/^https?:\/\/t\.me\//, "");
    if (/^[A-Za-z0-9_]{3,}$/.test(handle)) return "https://t.me/" + handle;
    return safeUrl(value);
  }
})();
