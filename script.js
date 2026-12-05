(function () {
  "use strict";

  var TITLES = {
    education: { ru: "Emir_Useinov_CV_Education_RU", en: "Emir_Useinov_CV_Education_EN" },
    builder: { ru: "Emir_Useinov_CV_EdTech_Builder_RU", en: "Emir_Useinov_CV_EdTech_Builder_EN" }
  };
  var TRACKS = ["education", "builder"];
  var LANGS = ["ru", "en"];
  var THEME_COLOR = { light: "#FAF7F0", dark: "#09090B" };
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
      filter: "all"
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
    history.replaceState(null, "", url);
    if (!state.lock) store.set("cv-track", state.track);
    store.set("cv-lang", state.lang);
    store.set("cv-theme", state.theme);
  }

  function setTrack(track) {
    if (state.lock || track === state.track || TRACKS.indexOf(track) === -1) return;
    state.track = track;
    state.filter = "all";
    reflectUrl();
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

  function toggleTheme() {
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
    if (document.startViewTransition) { document.startViewTransition(apply); return; }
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
    observeCounters();
    onScroll();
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
    var brand = el("a", "brand", { href: "#content" });
    brand.append(
      el("span", "brand-mark", { "aria-hidden": "true" }, person.monogram),
      el("b", null, null, person.name[state.lang]),
      el("span", "brand-tag", null, ui.brand)
    );
    var controls = el("div", "controls");

    if (!state.lock) {
      var tracks = el("div", "seg seg-track", { role: "group", "aria-label": ui.trackLabel });
      TRACKS.forEach(function (track) {
        var button = el("button", null, {
          type: "button",
          "aria-pressed": track === state.track ? "true" : "false",
          onclick: function () { setTrack(track); }
        });
        button.append(el("span", "long", null, ui.tracks[track]), el("span", "short", { "aria-hidden": "true" }, ui.tracksShort[track]));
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
      impactRow(profile, ui),
      valueBlock(profile),
      experienceBlock(profile, ui),
      projectBlock(profile, ui),
      skillBlock(profile, ui),
      eduBlock(profile, ui),
      langBlock(profile, ui),
      el("footer", "colophon", null, person.name[state.lang] + " · Bishkek · UTC+6 · github.com/R1M1R")
    );
  }

  function heroBlock(profile, ui) {
    var person = window.RESUME.person;
    var hero = el("header", "hero");

    var identity = el("div", "identity");
    var meta = el("div", "identity-meta");
    var status = el("p", "status");
    status.append(el("i", null, { "aria-hidden": "true" }), document.createTextNode(state.track === "builder" ? ui.statusBuilder : ui.statusEducation));
    meta.append(status, el("p", "eyebrow", null, profile.eyebrow));
    identity.append(avatarNode(person), meta);

    var actions = el("div", "hero-actions no-print");
    var jump = el("a", "btn btn-primary magnet", { href: "#work" });
    jump.append(document.createTextNode(ui.jump), icon("M3 8h9.5M8.5 4 12.5 8l-4 4", true));
    actions.append(jump);
    if (!state.lock) {
      actions.append(el("button", "btn magnet", {
        type: "button",
        onclick: function () { copyText(hrLink(), ui.copiedLink); }
      }, ui.copyLink));
    }

    [
      identity,
      el("h1", null, null, person.name[state.lang]),
      el("p", "headline", null, profile.title),
      contactList(ui),
      el("p", "summary", null, profile.summary),
      actions
    ].forEach(function (node, index) {
      node.style.setProperty("--i", String(index));
      hero.append(node);
    });
    return hero;
  }

  function avatarNode(person) {
    var wrap = el("div", "avatar");
    var img = document.createElement("img");
    img.alt = person.name[state.lang];
    img.width = 88;
    img.height = 88;
    img.decoding = "async";
    var sources = [person.avatar, "avatar.jpg", "avatar.jpeg"].filter(function (src, index, list) {
      return src && list.indexOf(src) === index;
    });
    var index = 0;
    img.onload = function () { wrap.classList.add("has-photo"); };
    img.onerror = function () {
      index += 1;
      if (index < sources.length) img.src = sources[index];
      else img.remove();
    };
    img.src = sources[0];
    wrap.append(img, el("span", "monogram", { "aria-hidden": "true" }, person.monogram));
    return wrap;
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

  function addContact(list, kind, label, text, href) {
    var item = el("li");
    if (!href) {
      item.append(el("span", "placeholder", { title: label }, text));
      list.append(item);
      return;
    }
    var copies = kind === "email" || kind === "telegram";
    var link = el("a", null, copies ? { href: href } : { href: href, target: "_blank", rel: "noopener noreferrer" });
    link.append(el("span", "k", { "aria-hidden": "true" }, label), el("span", "v", null, text));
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

  function impactRow(profile, ui) {
    var row = el("section", "impact", { "aria-label": ui.impactLabel });
    profile.impact.forEach(function (item) {
      var card = el("article", "metric spot");
      var value = el("b", item.value.length > 12 ? "long" : null, { "data-count": item.value }, item.value);
      card.append(value, el("span", null, null, item.label));
      row.append(card);
    });
    return row;
  }

  function sectionHead(title, extra) {
    var head = el("div", "section-head");
    head.append(el("h2", null, null, title));
    if (extra) head.append(extra);
    return head;
  }

  function valueBlock(profile) {
    var section = el("section", "block block-value");
    var grid = el("div", "cards");
    profile.value.forEach(function (card, index) {
      var node = el("article", "card spot" + (index === 0 ? " is-lead" : ""));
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

  function experienceBlock(profile, ui) {
    var section = el("section", "block");
    var list = el("ol", "jobs timeline");
    profile.experience.forEach(function (job) {
      var item = el("li", "job");
      var body = el("div", "job-body");
      body.append(el("h3", null, null, job.role), el("p", "org", null, job.org), pointList(ui, job.points));
      if (job.note) body.append(el("p", "note", null, job.note));
      item.append(el("div", "when", null, job.when), body);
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

  function matchesFilter(project) {
    if (state.filter === "all") return !project.optional;
    return project.tags.indexOf(state.filter) !== -1;
  }

  function projectBlock(profile, ui) {
    var section = el("section", "block", { id: "work" });
    var list = el("div", "projects");
    currentProjects = [];
    if (!profile.projects.some(function (project) { return project.tags.indexOf(state.filter) !== -1; })) state.filter = "all";
    profile.projects.forEach(function (project, index) {
      list.append(projectCard(project, ui, index));
    });
    section.append(sectionHead(profile.projectsTitle || ui.projects, filterBar(profile, ui)), list);
    return section;
  }

  function filterBar(profile, ui) {
    var used = {};
    profile.projects.forEach(function (project) {
      project.tags.forEach(function (tag) { used[tag] = true; });
    });
    var bar = el("div", "filters no-print", { role: "group", "aria-label": ui.projects });
    bar.append(filterButton(ui.all, "all"));
    Object.keys(ui.tags).forEach(function (tag) {
      if (used[tag]) bar.append(filterButton(ui.tags[tag], tag));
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
    state.filter = tag;
    document.querySelectorAll(".filters button").forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.tag === tag ? "true" : "false");
    });
    var apply = function () {
      document.querySelectorAll(".project").forEach(function (card) {
        var project = currentProjects[Number(card.dataset.index)];
        card.classList.toggle("is-filtered-out", !project || !matchesFilter(project));
      });
      layoutProjects();
    };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  }

  function projectCard(project, ui, index) {
    currentProjects[index] = project;
    var card = el("article", "project spot" + (index < 2 ? " flagship" : "") + (project.optional ? " optional" : "") + (matchesFilter(project) ? "" : " is-filtered-out"));
    card.dataset.repo = project.repo || "";
    card.dataset.index = String(index);

    var top = el("div", "project-top");
    var meta = el("p", "repo-meta");
    meta.append(
      el("span", null, { "data-lang-slot": "1" }, project.language || ""),
      document.createTextNode(" · "),
      el("span", null, { "data-year-slot": "1" }, project.year || "")
    );
    top.append(meta);
    if (hasDemo(project)) top.append(liveBadge(ui));

    var stack = el("ul", "stack");
    project.stack.forEach(function (item) { stack.append(el("li", null, null, item)); });

    var foot = el("div", "project-foot");
    var links = el("div", "links");
    (project.links || []).forEach(function (link) {
      var href = safeUrl(link.href);
      if (!href) return;
      links.append(el("a", "text-link", { href: href, target: "_blank", rel: "noopener noreferrer" }, link.label));
      links.append(el("span", "print-url", null, link.short || href.replace(/^https?:\/\//, "")));
    });
    var open = el("button", "case-btn", {
      type: "button",
      "aria-haspopup": "dialog",
      "aria-label": ui.openCase + ": " + project.title
    });
    open.append(document.createTextNode(ui.openCase), icon("M3 8h9.5M8.5 4 12.5 8l-4 4", true));
    open.addEventListener("click", function () { openCase(index, open); });
    foot.append(links, open);

    card.append(top, el("h3", null, null, project.title), pointList(ui, project.points), stack, foot);
    card.addEventListener("click", function (event) {
      if (event.target.closest("a, button")) return;
      if (String(window.getSelection ? window.getSelection() : "")) return;
      openCase(index, open);
    });
    return card;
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
  function layoutProjects() {
    var cards = Array.prototype.filter.call(document.querySelectorAll(".project"), function (card) {
      card.style.removeProperty("--span");
      card.style.removeProperty("--rows");
      card.classList.remove("is-tall");
      return !card.classList.contains("is-filtered-out");
    });
    var isFlag = function (card) { return card.classList.contains("flagship"); };
    var rest = cards;
    if (cards.length >= 4 && isFlag(cards[0]) && isFlag(cards[1])) {
      setSpan(cards[0], 4);
      setSpan(cards[1], 2, 2);
      cards[1].classList.add("is-tall");
      setSpan(cards[2], 2);
      setSpan(cards[3], 2);
      rest = cards.slice(4);
    }
    var row = [];
    var used = 0;
    var flush = function () {
      var left = 6 - used;
      for (var i = 0; left > 0 && row.length; i += 1, left -= 1) row[i % row.length].span += 1;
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
    var section = el("section", "block");
    var grid = el("div", "skills");
    profile.skills.forEach(function (group) {
      var card = el("article", "skill spot");
      var pills = el("ul", "pills");
      group.items.forEach(function (item) { pills.append(el("li", null, null, item)); });
      card.append(el("h3", null, null, group.title), pills);
      grid.append(card);
    });
    section.append(sectionHead(ui.skills), grid);
    return section;
  }

  function eduBlock(profile, ui) {
    var section = el("section", "block");
    var list = el("ul", "facts");
    profile.education.forEach(function (item) {
      var row = el("li");
      var detail = el("span");
      detail.append(document.createTextNode(item.detail));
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

  function langBlock(profile, ui) {
    var section = el("section", "block");
    var list = el("ul", "facts");
    profile.languages.forEach(function (item) {
      var row = el("li");
      row.append(el("b", null, null, item.name), el("span", null, null, item.level));
      list.append(row);
    });
    section.append(sectionHead(ui.languages), list, el("p", "format", null, profile.format));
    return section;
  }

  /* ---------- GitHub enrichment ---------- */

  function applyRepoMeta() {
    document.querySelectorAll("[data-repo]").forEach(function (node) {
      var repo = repoMeta[(node.dataset.repo || "").toLowerCase()];
      if (!repo) return;
      var lang = node.querySelector("[data-lang-slot]");
      var year = node.querySelector("[data-year-slot]");
      if (lang && repo.language) lang.textContent = repo.language;
      if (year && repo.pushed_at) year.textContent = String(repo.pushed_at).slice(0, 4);
      if (!node.querySelector(".text-link") && repo.homepage) {
        var href = safeUrl(repo.homepage);
        if (href) {
          var links = node.querySelector(".links");
          if (!links) return;
          links.append(el("a", "text-link", { href: href, target: "_blank", rel: "noopener noreferrer" }, "Live demo"));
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
    if (countedOnce || reduceMotion || !("IntersectionObserver" in window)) return;
    var row = document.querySelector(".impact");
    if (!row) return;
    counterObserver = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      counterObserver.disconnect();
      counterObserver = null;
      countedOnce = true;
      row.querySelectorAll("[data-count]").forEach(countUp);
    }, { threshold: 0.4 });
    counterObserver.observe(row);
  }

  function countUp(node) {
    var original = node.getAttribute("data-count");
    var match = original.match(/\d+(?:[.,]\d+)?/);
    if (!match) return;
    var raw = match[0];
    var separator = raw.indexOf(",") !== -1 ? "," : ".";
    var target = parseFloat(raw.replace(",", "."));
    var decimals = (raw.split(/[.,]/)[1] || "").length;
    var startedAt = performance.now();
    var duration = 1000;
    node.setAttribute("aria-label", original);
    function frame(now) {
      var progress = Math.min(1, (now - startedAt) / duration);
      var eased = 1 - Math.pow(1 - progress, 4);
      if (progress < 1) {
        node.textContent = original.replace(raw, (target * eased).toFixed(decimals).replace(".", separator));
        requestAnimationFrame(frame);
      } else {
        node.textContent = original;
      }
    }
    requestAnimationFrame(frame);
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
    document.documentElement.style.setProperty("--read", height > 0 ? Math.min(1, y / height).toFixed(4) : "0");

    var jobs = document.querySelector(".timeline");
    if (!jobs) return;
    var line = window.innerHeight * 0.6;
    var rect = jobs.getBoundingClientRect();
    var progress = reduceMotion ? 1 : Math.max(0, Math.min(1, (line - rect.top) / rect.height));
    jobs.style.setProperty("--beam", progress.toFixed(4));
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

    var spot = target && target.closest(".spot");
    if (spot) {
      var box = spot.getBoundingClientRect();
      spot.style.setProperty("--mouse-x", (x - box.left).toFixed(1) + "px");
      spot.style.setProperty("--mouse-y", (y - box.top).toFixed(1) + "px");
    }

    var tilt = finePointer && target ? target.closest(".project.flagship") : null;
    if (tiltNode && tiltNode !== tilt) tiltNode.style.transform = "";
    tiltNode = tilt;
    if (tilt) {
      var rect = tilt.getBoundingClientRect();
      var dx = Math.max(-0.5, Math.min(0.5, (x - rect.left) / rect.width - 0.5));
      var dy = Math.max(-0.5, Math.min(0.5, (y - rect.top) / rect.height - 0.5));
      tilt.style.transform = "perspective(1200px) rotateX(" + (-dy * 6).toFixed(2) + "deg) rotateY(" + (dx * 6).toFixed(2) + "deg)";
    }

    var magnet = finePointer && target ? target.closest(".magnet") : null;
    if (magnetNode && magnetNode !== magnet) magnetNode.style.transform = "";
    magnetNode = magnet;
    if (magnet) {
      var mb = magnet.getBoundingClientRect();
      var mx = clamp((x - (mb.left + mb.width / 2)) * 0.2, -6, 6);
      var my = clamp((y - (mb.top + mb.height / 2)) * 0.3, -4, 4);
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
    var panel = build(root);
    root.hidden = false;
    document.documentElement.classList.add("has-overlay");
    setInert(true);
    resetPointerEffects();
    overlay = { kind: kind, root: root, panel: panel, opener: keepOpener || opener || document.activeElement };
    var focusTarget = panel.querySelector("[data-autofocus]") || panel;
    focusTarget.focus({ preventScroll: true });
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
      var context = caseContext(project);
      if (context) body.append(caseSection(ui.context, context, "is-context"));
      project.points.forEach(function (point) {
        body.append(
          caseSection(ui.task, point.task),
          caseSection(ui.solution, point.solution),
          caseSection(ui.result, point.result, "is-result")
        );
      });
      var stack = el("ul", "stack");
      project.stack.forEach(function (item) { stack.append(el("li", null, null, item)); });
      var stackSection = el("section", "case-section");
      stackSection.append(el("h3", null, null, ui.stackLabel), stack);
      body.append(stackSection);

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
    add(ui.cmdActions, ui.langSwitch, function () { setLang(otherLang()); }, otherLang().toUpperCase());
    add(ui.cmdActions, themeLabel(), toggleTheme);
    if (!state.lock) {
      var other = state.track === "education" ? "builder" : "education";
      add(ui.cmdActions, ui.cmdTrack + ": " + ui.tracks[other], function () { setTrack(other); });
      add(ui.cmdActions, ui.copyLink, function () { copyText(hrLink(), ui.copiedLink); }, "lock=1");
    }
    currentProjects.forEach(function (project, index) {
      if (!project || (project.optional && state.filter !== "game")) return;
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

  function icon(d, stroke) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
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
    svg.append(path);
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
