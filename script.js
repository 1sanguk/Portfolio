document.addEventListener("DOMContentLoaded", () => {
  const motionOK = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (motionOK) document.documentElement.classList.add("fx");

  const sectionLinks = Array.from(document.querySelectorAll(".mini-toc a"));
  const languageLink = document.querySelector(".lang-switch");
  const aliases = { top: "introduce", games: "highlights", case: "highlights" };
  const targetFromHash = (hash) => {
    try { return hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; }
    catch { return null; }
  };
  const sectionOf = (target) => {
    const id = target?.closest("body > section, body > header.hero")?.id;
    return aliases[id] || id;
  };
  const expandTarget = (target) => {
    target?.closest(".career-job")?.classList.remove("collapsed");
    target?.closest(".proj-item")?.classList.add("open");
    target?.closest(".deep")?.classList.remove("collapsed");
    for (let parent = target; parent; parent = parent.parentElement) {
      if (parent.tagName === "DETAILS") parent.open = true;
    }
    syncDeepLabels();
  };
  const syncDeepLabels = () => {
    const korean = document.documentElement.lang === "ko";
    document.querySelectorAll(".deep").forEach((card) => {
      const open = !card.classList.contains("collapsed");
      card.querySelector(".deep-head")?.setAttribute("aria-expanded", String(open));
      const label = card.querySelector(".deep-toggle-label");
      if (label) label.textContent = korean ? (open ? "접기" : "자세히 보기") : (open ? "Collapse" : "View details");
    });
  };
  syncDeepLabels();
  const showTarget = (target, focus = false) => {
    expandTarget(target);
    if (focus) {
      const heading = target.querySelector("h1, h2, h3, h4, summary") || target;
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    target.scrollIntoView({ behavior: focus && motionOK ? "smooth" : "instant", block: "start" });
  };

  const revealLocation = () => {
    const url = new URL(window.location.href);
    const target = targetFromHash(url.hash) || document.getElementById(url.searchParams.get("page"));
    if (url.searchParams.has("page")) {
      url.searchParams.delete("page");
      if (target) url.hash = target.id;
      history.replaceState(history.state, "", url);
    }
    if (target) requestAnimationFrame(() => showTarget(target));
  };

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const target = targetFromHash(link.hash);
    if (!target) return;
    event.preventDefault();
    if (link.hash !== window.location.hash) history.pushState(null, "", link.hash);
    showTarget(target, true);
  });
  window.addEventListener("hashchange", revealLocation);
  revealLocation();

  const sections = [...document.querySelectorAll("body > section")];
  let activeSection;
  let navigationFrame;
  const updateNavigation = () => {
    navigationFrame = null;
    let id = "introduce";
    const marker = Math.max(document.querySelector(".topnav").offsetHeight + 24, innerHeight * 0.3);
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) id = sectionOf(section);
    });
    const currentTarget = targetFromHash(location.hash);
    const languageUrl = new URL(languageLink.href);
    languageUrl.search = location.search;
    languageUrl.searchParams.delete("page");
    languageUrl.hash = sectionOf(currentTarget) === id ? currentTarget.id : id;
    languageLink.href = languageUrl.href;
    if (activeSection === id) return;
    activeSection = id;
    sectionLinks.forEach((link) => {
      const active = link.hash === `#${id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    const selected = sectionLinks.find((link) => link.hash === `#${id}`);
    if (selected) {
      const list = selected.closest(".mini-toc");
      list.scrollLeft = selected.offsetLeft - list.offsetLeft - 16;
    }
  };
  window.addEventListener("scroll", () => {
    if (navigationFrame == null) navigationFrame = requestAnimationFrame(updateNavigation);
  }, { passive: true });
  updateNavigation();

  // wrap the last line of each section title so the highlighter can sweep under it
  document.querySelectorAll(".section-title, .case-title").forEach((title) => {
    const brs = title.querySelectorAll("br");
    const start = brs.length ? brs[brs.length - 1].nextSibling : title.firstChild;
    const hl = document.createElement("span");
    hl.className = "hl";
    let node = start;
    while (node) {
      const next = node.nextSibling;
      hl.appendChild(node);
      node = next;
    }
    title.appendChild(hl);
  });

  document.querySelectorAll("#skills .skill-row").forEach((row, i) => {
    row.style.setProperty("--row", i % 9);
  });

  const targets = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -60px 0px" }
  );
  targets.forEach((el) => observer.observe(el));

  document.querySelectorAll("h2.toggle").forEach((h2) => {
    h2.addEventListener("click", () => {
      h2.closest("section.block").classList.toggle("collapsed");
    });
  });

  document.querySelectorAll("#career-detail .proj-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      item.classList.toggle("open");
    });
  });

  document.querySelectorAll(".deep-head").forEach((head) => {
    head.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      head.closest(".deep").classList.toggle("collapsed");
      syncDeepLabels();
    });
  });

  document.querySelectorAll(".career-job .job-head").forEach((head) => {
    head.addEventListener("click", () => {
      head.closest(".career-job").classList.toggle("collapsed");
    });
  });

  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-toggle]")) {
      e.preventDefault();
      e.target.click();
    }
  });

  const nav = document.querySelector("nav.topnav");
  const topBtn = document.getElementById("topBtn");
  const progressBar = document.querySelector(".scroll-progress i");

  window.addEventListener(
    "scroll",
    () => {
      const currentY = window.scrollY;

      nav.classList.remove("nav-hidden");

      if (topBtn) {
        topBtn.classList.toggle("visible", currentY > 300);
      }

      if (progressBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.transform = `scaleX(${max > 0 ? Math.min(currentY / max, 1) : 0})`;
      }
    },
    { passive: true }
  );

  let printDetails = [];
  window.addEventListener("beforeprint", () => {
    printDetails = Array.from(document.querySelectorAll("details"), (detail) => [detail, detail.open]);
    printDetails.forEach(([detail]) => { detail.open = true; });
  });
  window.addEventListener("afterprint", () => {
    printDetails.forEach(([detail, open]) => { detail.open = open; });
    printDetails = [];
  });

  if (motionOK) {
    // diagrams animate once when they come into view
    const diagramObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const steps = entry.target.querySelectorAll(
            ".bar, .fill, .pf-node, .pf-branch, .pipe li, .vtable tbody tr, .ch-arrow, .legend-list li"
          );
          steps.forEach((el, i) => {
            el.style.transitionDelay = `${i * 70}ms`;
          });
          entry.target.classList.add("play");
          diagramObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.25 }
    );
    document.querySelectorAll(".diagram").forEach((d) => diagramObserver.observe(d));

    // count numbers up from zero, keeping the surrounding text and screen-reader spans intact
    const numberPattern = /\d[\d,]*(?:\.\d+)?/g;
    const countTargets = Array.from(document.querySelectorAll(".metric-after, .deep-kpis .stat-value strong"));
    const textNodesOf = (el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) =>
          n.parentElement.closest(".sr-only") || !/\d/.test(n.nodeValue)
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      return nodes.map((node) => ({ node, original: node.nodeValue }));
    };
    const render = (items, t) => {
      items.forEach(({ node, original }) => {
        node.nodeValue = original.replace(numberPattern, (m) => {
          const decimals = (m.split(".")[1] || "").length;
          const value = parseFloat(m.replace(/,/g, "")) * t;
          const fixed = value.toFixed(decimals);
          return m.includes(",") ? Number(fixed).toLocaleString("en-US", { minimumFractionDigits: decimals }) : fixed;
        });
      });
    };
    const counters = new Map();
    countTargets.forEach((el) => {
      const items = textNodesOf(el);
      counters.set(el, items);
      if (el.getBoundingClientRect().top > window.innerHeight) render(items, 0);
    });
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const items = counters.get(entry.target);
          const begin = performance.now();
          const tick = (now) => {
            const p = Math.min((now - begin) / 1200, 1);
            render(items, 1 - Math.pow(1 - p, 3));
            if (p < 1) requestAnimationFrame(tick);
            else items.forEach(({ node, original }) => (node.nodeValue = original));
          };
          requestAnimationFrame(tick);
          // if animation frames are paused (background tab), still land on the real numbers
          setTimeout(() => items.forEach(({ node, original }) => (node.nodeValue = original)), 1600);
          countObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    countTargets.forEach((el) => countObserver.observe(el));

    // hero phones tilt toward the pointer on devices with a mouse
    const hero = document.querySelector(".hero");
    const phones = document.querySelector(".hero-phones");
    if (hero && phones && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      hero.addEventListener("mousemove", (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        phones.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        phones.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
      });
      hero.addEventListener("mouseleave", () => {
        phones.style.setProperty("--ry", "0deg");
        phones.style.setProperty("--rx", "0deg");
      });
    }

    // printing shows every animated element in its final state
    window.addEventListener("beforeprint", () => {
      document.documentElement.classList.remove("fx");
      counters.forEach((items) => items.forEach(({ node, original }) => (node.nodeValue = original)));
    });
  }
});
