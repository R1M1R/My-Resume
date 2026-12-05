(function () {
  var TITLES = {
    education: { ru: "Emir_Useinov_CV_Education_RU", en: "Emir_Useinov_CV_Education_EN" },
    builder: { ru: "Emir_Useinov_CV_EdTech_Builder_RU", en: "Emir_Useinov_CV_EdTech_Builder_EN" }
  };
  var GH_KEY = "cv-gh-repos-v1";
  var GH_URL = "https://api.github.com/users/R1M1R/repos?per_page=100&sort=updated";

  var state = readState();
  var repoMeta = {};

  document.addEventListener("DOMContentLoaded", start);

  function start() {
    if (!window.RESUME) {
      var box = document.getElementById("content");
      if (box) box.textContent = "data.js did not load.";
      return;
    }
    reflectUrl();
    render();
    loadRepos().then(function (repos) {
      if (!repos) return;
      repos.forEach(function (repo) {
        if (repo && repo.name) repoMeta[repo.name.toLowerCase()] = repo;
      });
      applyRepoMeta();
    });
    window.addEventListener("beforeprint", function () {
      document.title = titleFor(state.track, state.lang);
      document.querySelectorAll(".project.is-filtered-out:not(.optional)").forEach(function (node) {
        node.classList.remove("is-filtered-out");
        node.dataset.printRestore = "1";
      });
    });
    window.addEventListener("afterprint", function () {
      document.querySelectorAll('[data-print-restore="1"]').forEach(function (node) {
        node.classList.add("is-filtered-out");
        delete node.dataset.printRestore;
      });
    });
  }

  function pick(allowed, fromUrl, fromStore, fallback) {
    if (allowed.indexOf(fromUrl) !== -1) return fromUrl;
    if (allowed.indexOf(fromStore) !== -1) return fromStore;
    return fallback;
  }

  function readState() {
    var params = new URLSearchParams(location.search);
    return {
      track: pick(["education", "builder"], params.get("track"), localStorage.getItem("cv-track"), "education"),
      lang: pick(["ru", "en"], params.get("lang"), localStorage.getItem("cv-lang"), "ru"),
      theme: localStorage.getItem("cv-theme") === "dark" ? "dark" : "light",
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
    if (!state.lock) localStorage.setItem("cv-track", state.track);
    localStorage.setItem("cv-lang", state.lang);
    localStorage.setItem("cv-theme", state.theme);
  }

  function setTrack(track) {
    if (state.lock || track === state.track) return;
    state.track = track;
    state.filter = "all";
    reflectUrl();
    render();
  }

  function setLang(lang) {
    if (lang === state.lang) return;
    state.lang = lang;
    state.filter = "all";
    reflectUrl();
    render();
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    localStorage.setItem("cv-theme", state.theme);
    document.documentElement.dataset.theme = state.theme;
    var button = document.querySelector("[data-theme-toggle]");
    if (button) {
      button.setAttribute("aria-label", themeLabel());
      button.replaceChildren(themeIcon());
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#101418" : "#FAFAFA");
    var scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute("content", state.theme);
  }

  function themeLabel() {
    var ui = window.RESUME.ui[state.lang];
    return state.theme === "dark" ? ui.themeDark : ui.themeLight;
  }

  function render() {
    var data = window.RESUME;
    var ui = data.ui[state.lang];
    var profile = data[state.track][state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.track = state.track;
    document.documentElement.dataset.theme = state.theme;
    document.title = titleFor(state.track, state.lang);
    setMeta(profile, ui);
    var skip = document.getElementById("skip");
    if (skip) skip.textContent = ui.skip;
    renderTopbar(ui);
    renderMain(profile, ui);
    applyRepoMeta();
  }

  function setMeta(profile, ui) {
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
    bar.replaceChildren();
    var inner = el("div", "topbar-inner");
    var brand = el("a", "brand", { href: "#content" });
    brand.append(el("b", null, null, window.RESUME.person.name[state.lang]), el("span", null, null, ui.brand));
    var controls = el("div", "controls");

    if (!state.lock) {
      var tracks = el("div", "seg", { role: "group", "aria-label": "Track" });
      ["education", "builder"].forEach(function (track) {
        tracks.append(el("button", null, {
          type: "button",
          "aria-pressed": track === state.track ? "true" : "false",
          onclick: function () { setTrack(track); }
        }, ui.tracks[track]));
      });
      controls.append(tracks);
    }

    var langs = el("div", "seg", { role: "group", "aria-label": ui.langLabel });
    ["ru", "en"].forEach(function (lang) {
      langs.append(el("button", null, {
        type: "button",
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

    controls.append(el("button", "pdf-btn", {
      type: "button",
      onclick: function () {
        document.title = titleFor(state.track, state.lang);
        window.print();
      }
    }, ui.print));

    inner.append(brand, controls);
    bar.append(inner);
  }

  function renderMain(profile, ui) {
    var main = document.getElementById("content");
    main.replaceChildren();
    var person = window.RESUME.person;

    var hero = el("header", "hero");
    var identity = el("div", "identity");
    identity.append(avatarNode(person), (function () {
      var copy = el("div");
      copy.append(
        el("p", "eyebrow", null, profile.eyebrow),
        el("h1", null, null, person.name[state.lang]),
        el("p", "headline", null, profile.title)
      );
      return copy;
    })());
    hero.append(identity, contactList(ui), el("p", "summary", null, profile.summary));

    var source = el("p", "print-only source-line");
    source.textContent = person.name.en + " · r1m1r.github.io/My-Resume/?track=" + state.track + "&lang=" + state.lang + (state.lock ? "&lock=1" : "");

    main.append(hero, source, impactRow(profile), valueBlock(profile), experienceBlock(profile, ui), projectBlock(profile, ui), skillBlock(profile, ui), eduBlock(profile, ui), langBlock(profile, ui), el("footer", "colophon", null, person.name[state.lang] + " · Bishkek · UTC+6 · github.com/R1M1R"));
  }

  function avatarNode(person) {
    var wrap = el("div", "avatar");
    var img = document.createElement("img");
    img.alt = person.name[state.lang];
    img.width = 88;
    img.height = 88;
    var sources = [person.avatar, "avatar.jpg", "avatar.jpeg", "avatar.png", "avatar.webp"];
    var seen = {};
    sources = sources.filter(function (src) {
      if (!src || seen[src]) return false;
      seen[src] = true;
      return true;
    });
    var index = 0;
    img.onload = function () { wrap.classList.add("has-photo"); };
    img.onerror = function () {
      index += 1;
      if (index < sources.length) img.src = sources[index];
      else img.remove();
    };
    img.src = sources[0];
    wrap.append(img, el("span", "monogram", null, person.monogram));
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
    if (href) {
      var link = el("a", null, { href: href, target: "_blank", rel: "noopener noreferrer" }, text);
      link.setAttribute("aria-label", label + ": " + text);
      item.append(link);
    } else {
      item.append(el("span", "placeholder", { title: label }, text));
    }
    list.append(item);
  }

  function impactRow(profile) {
    var row = el("section", "impact", { "aria-label": "Impact" });
    profile.impact.forEach(function (item) {
      var card = el("article", "metric");
      var value = el("b", item.value.length > 12 ? "long" : null, null, item.value);
      card.append(value, el("span", null, null, item.label));
      row.append(card);
    });
    return row;
  }

  function valueBlock(profile) {
    var section = el("section", "block");
    section.append(el("h2", null, null, profile.valueTitle));
    var grid = el("div", "cards");
    profile.value.forEach(function (card, index) {
      var node = el("article", "card");
      node.append(
        el("span", "idx", null, String(index + 1).padStart(2, "0")),
        el("h3", null, null, card.title),
        el("p", null, null, card.text)
      );
      grid.append(node);
    });
    section.append(grid);
    return section;
  }

  function experienceBlock(profile, ui) {
    var section = el("section", "block");
    section.append(el("h2", null, null, ui.experience));
    var list = el("ol", "jobs");
    profile.experience.forEach(function (job) {
      var item = el("li", "job");
      var body = el("div");
      body.append(el("h3", null, null, job.role), el("p", "org", null, job.org));
      body.append(pointList(ui, job.points));
      if (job.note) body.append(el("p", "note", null, job.note));
      item.append(el("div", "when", null, job.when), body);
      list.append(item);
    });
    section.append(list);
    return section;
  }

  function pointList(ui, points) {
    var stack = el("div", "points");
    points.forEach(function (point) {
      var list = el("dl", "triads");
      [[ui.task, point.task], [ui.solution, point.solution], [ui.result, point.result]].forEach(function (pair) {
        var row = el("div", "triad");
        row.append(el("dt", null, null, pair[0]), el("dd", null, null, pair[1]));
        list.append(row);
      });
      stack.append(list);
    });
    return stack;
  }

  function projectBlock(profile, ui) {
    var section = el("section", "block", { id: "work" });
    var head = el("div", "section-head");
    head.append(el("h2", null, null, profile.projectsTitle || ui.projects));
    head.append(filterBar(profile, ui));
    var list = el("div", "projects");
    profile.projects.forEach(function (project) {
      list.append(projectCard(project, ui));
    });
    section.append(head, list);
    return section;
  }

  function filterBar(profile, ui) {
    var used = {};
    profile.projects.forEach(function (project) {
      project.tags.forEach(function (tag) { used[tag] = true; });
    });
    var bar = el("div", "filters no-print", { role: "group", "aria-label": ui.projects });
    bar.append(filterButton(ui.all, "all", ui));
    Object.keys(ui.tags).forEach(function (tag) {
      if (used[tag]) bar.append(filterButton(ui.tags[tag], tag, ui));
    });
    return bar;
  }

  function filterButton(label, tag, ui) {
    return el("button", null, {
      type: "button",
      "aria-pressed": state.filter === tag ? "true" : "false",
      onclick: function () {
        state.filter = tag;
        render();
        var work = document.getElementById("work");
        if (work && window.matchMedia("(max-width: 860px)").matches) {
          work.scrollIntoView({ block: "start" });
        }
      }
    }, label);
  }

  function projectCard(project, ui) {
    var matches = state.filter === "all" ? !project.optional : project.tags.indexOf(state.filter) !== -1;
    var card = el("article", "project" + (matches ? "" : " is-filtered-out") + (project.optional ? " optional" : ""));
    card.dataset.repo = project.repo || "";
    var top = el("div", "project-top");
    var meta = el("p", "repo-meta");
    meta.append(el("span", null, { "data-lang-slot": "1" }, project.language || ""));
    meta.append(document.createTextNode(" · "));
    meta.append(el("span", null, { "data-year-slot": "1" }, project.year || ""));
    top.append(el("h3", null, null, project.title), meta);
    var points = pointList(ui, project.points);
    var stack = el("ul", "stack");
    project.stack.forEach(function (item) { stack.append(el("li", null, null, item)); });
    var links = el("div", "links");
    (project.links || []).forEach(function (link) {
      var href = safeUrl(link.href);
      if (!href) return;
      links.append(el("a", "text-link", { href: href, target: "_blank", rel: "noopener noreferrer" }, link.label));
      links.append(el("span", "print-url", null, link.short || href.replace(/^https?:\/\//, "")));
    });
    card.append(top, points, stack, links);
    return card;
  }

  function skillBlock(profile, ui) {
    var section = el("section", "block");
    section.append(el("h2", null, null, ui.skills));
    var grid = el("div", "skills");
    profile.skills.forEach(function (group) {
      var card = el("article", "skill");
      var pills = el("ul", "pills");
      group.items.forEach(function (item) { pills.append(el("li", null, null, item)); });
      card.append(el("h3", null, null, group.title), pills);
      grid.append(card);
    });
    section.append(grid);
    return section;
  }

  function eduBlock(profile, ui) {
    var section = el("section", "block");
    section.append(el("h2", null, null, ui.education));
    var list = el("ul", "facts");
    profile.education.forEach(function (item) {
      var row = el("li");
      row.append(el("b", null, null, item.title), el("span", null, null, item.detail));
      list.append(row);
    });
    section.append(list);
    return section;
  }

  function langBlock(profile, ui) {
    var section = el("section", "block");
    section.append(el("h2", null, null, ui.languages));
    var list = el("ul", "facts");
    profile.languages.forEach(function (item) {
      var row = el("li");
      row.append(el("b", null, null, item.name), el("span", null, null, item.level));
      list.append(row);
    });
    section.append(list, el("p", "format", null, profile.format));
    return section;
  }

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
          var links = node.querySelector(".links") || node.appendChild(el("div", "links"));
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

  function themeIcon() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", state.theme === "dark"
      ? "M8 2.2a.7.7 0 0 1 .7.7V4a.7.7 0 1 1-1.4 0V2.9A.7.7 0 0 1 8 2.2Zm0 8.2A2.4 2.4 0 1 0 8 5.6a2.4 2.4 0 0 0 0 4.8ZM2.9 7.3a.7.7 0 0 1 .7.7.7.7 0 0 1-1.4 0 .7.7 0 0 1 .7-.7Zm11.2 0a.7.7 0 0 1 0 1.4.7.7 0 0 1 0-1.4ZM4.1 3.4a.7.7 0 0 1 1 .1.7.7 0 0 1-.1 1L4.4 5a.7.7 0 1 1-1-1l.7-.6Zm7.5 7.6a.7.7 0 0 1 1 .1l.6.7a.7.7 0 0 1-1 1l-.7-.6a.7.7 0 0 1 .1-1ZM8 12a.7.7 0 0 1 .7.7v1.1a.7.7 0 1 1-1.4 0V12.7A.7.7 0 0 1 8 12ZM3.4 11a.7.7 0 0 1 1 1l-.6.6a.7.7 0 0 1-1-1l.6-.6Zm9.2-6.6a.7.7 0 0 1 0 1l-.6.6a.7.7 0 1 1-1-1l.6-.6a.7.7 0 0 1 1 0Z"
      : "M8.2 1.6a.7.7 0 0 1 .2.8 4.2 4.2 0 1 0 5.2 5.2.7.7 0 0 1 1.1.6A5.6 5.6 0 1 1 7.4 1.4a.7.7 0 0 1 .8.2Z");
    svg.append(path);
    return svg;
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
