// Site configuration
const SITE = {
  name: "Tarun Thakur",
  initials: "TT",
  role: "Frontend Architect · AI Product Engineer",
  // Your email is never written into the HTML. It's put together only when someone clicks "Copy email".
  emailParts: ["tarun.thakur.tech", "gmail.com"],
  // Paste your Web3Forms access key here (https://web3forms.com). It is safe to keep in the page.
  web3formsKey: "c2f3aabb-5cba-4835-b23e-1edda8220bb8",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/tarun-thakur-851604142/" },
  ],
  cases: [
    { href: "/cases/case01/", title: "Internal AI assistant", kind: "AI product" },
    { href: "/cases/case02/", title: "Design collaboration platform", kind: "Internal platform" },
    { href: "/cases/case03/", title: "3D design productivity platform", kind: "3D on the web" },
    { href: "/cases/case04/", title: "PHP to Next.js migration", kind: "Modernisation" },
    { href: "/cases/case05/", title: "Leading a frontend team", kind: "Leadership" },
  ],
  projects: [
    { href: "/projects/nexium/", title: "NEXIUM", kind: "AI learning" },
    { href: "/projects/spacematch/", title: "SpaceMatch", kind: "Interiors" },
    { href: "/projects/waypost/", title: "Waypost", kind: "3D story" },
    { href: "/projects/musicverse/", title: "MusicVerse", kind: "Music" },
    { href: "/projects/3d-characters/", title: "3D Characters", kind: "3D" },
    { href: "/projects/milo-and-moss/", title: "Milo & Moss", kind: "E-commerce" },
  ],
};
window.SITE = SITE;

// ---------- icons (LinkedIn is the official "in" logo) ----------
const ICON = {
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 7 9 6 9-6"/></svg>',
  download: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  file: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5"/><path d="M8.5 13h7M8.5 17h5"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></svg>',
  ext: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>',
};
window.ICON = ICON;
const socialIcon = (s) => (s.label === "LinkedIn" ? ICON.linkedin : s.label === "Resume" ? ICON.download : "");

(function () {
  const body = document.body;
  const root = document.documentElement;
  const here = location.pathname.replace(/index\.html$/, "");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cur = (href) => (href === here || (href === "/#work" && here.startsWith("/cases/")) || (href === "/#projects" && here.startsWith("/projects/")) ? ' aria-current="page"' : "");

  // ---------- theme (system default + manual toggle) ----------
  const sysMQ = matchMedia("(prefers-color-scheme: dark)");
  const getSavedTheme = () => {
    try {
      const s = localStorage.getItem("theme");
      return s === "dark" || s === "light" ? s : null;
    } catch (e) { return null; }
  };
  let theme = getSavedTheme() || (sysMQ.matches ? "dark" : "light");
  root.dataset.theme = theme;

  // ---------- header ----------
  const header = document.createElement("header");
  header.className = "site-header";
  const LOGO = `<svg viewBox="40 40 830 560" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="42" stroke-linejoin="round"><path d="M379,522 V255 A64,60 0 0 1 443,195 H480 A65,65 0 0 0 480,65 H131 A65,65 0 0 0 131,195 H268 V470 A105,105 0 0 0 373,575 H550 A95,95 0 0 0 645,480 V222"/><path d="M558,67 H782 A64,64 0 0 1 782,195 H625 A105,105 0 0 0 520,300 V522"/></g></svg>`;
  header.innerHTML = `
    <a class="brand" href="/" aria-label="${SITE.name}, home">${LOGO}</a>
    <div class="nav-right">
      <nav class="top-links" aria-label="Main">
        <a href="/about/"${cur("/about/")}>About</a>
        <a href="/#work"${cur("/#work")}>Work</a>
        <a href="/#projects"${cur("/#projects")}>Projects</a>
        <a href="/contact/"${cur("/contact/")}>Contact</a>
      </nav>
      <a class="talk-link" href="/contact/"${cur("/contact/")}>Let's talk</a>
      <button type="button" class="theme-btn" id="themeBtn" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false"></button>
      <button class="menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
    </div>`;
  // favicon from the same logo
  if (!document.querySelector("link[rel=icon]")) {
    document.head.insertAdjacentHTML("beforeend", '<link rel="icon" href="/favicon.ico?v=7" sizes="48x48"><link rel="icon" href="/favicon.svg?v=7" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#f8f4ee">');
  }
  body.prepend(header);

  const mainEl = document.querySelector("main");
  if (mainEl) {
    if (!mainEl.id) mainEl.id = "main";
    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#" + mainEl.id;
    skip.textContent = "Skip to content";
    body.prepend(skip);
  }

  // ---------- menu ----------
  const menu = document.createElement("nav");
  menu.className = "menu"; menu.id = "menu"; menu.setAttribute("aria-label", "Site menu"); menu.setAttribute("data-lenis-prevent", "");
  menu.innerHTML = `
    <ol>
      <li><a href="/"${cur("/")}>Home</a></li>
      <li><a href="/about/"${cur("/about/")}>About</a></li>
      <li><a href="/#work">Work</a></li>
      <li><a href="/#projects">Projects</a></li>
      <li><a href="/contact/"${cur("/contact/")}>Contact</a></li>
    </ol>
    <div>
      <h4>// case studies</h4>
      <ul class="sub">${SITE.cases.map((c) => `<li><a href="${c.href}"${cur(c.href)}>${c.title} <span>${c.kind}</span></a></li>`).join("")}</ul>
      <h4>// live projects</h4>
      <ul class="sub">${SITE.projects.map((c) => `<li><a href="${c.href}"${cur(c.href)}>${c.title} <span>${c.kind}</span></a></li>`).join("")}</ul>
    </div>
    <div class="menu-foot">${SITE.socials.map((s) => `<a class="ico-link" href="${s.href}"${s.href.startsWith("http") ? ' target="_blank" rel="noopener"' : " download"}>${socialIcon(s)}${s.label}</a>`).join("")}<button type="button" class="ico-link menu-theme-btn" data-theme-toggle aria-pressed="false"></button><a href="/contact/">Say hello →</a></div>`;
  body.prepend(menu);
  menu.inert = true;

  const themeBtns = document.querySelectorAll("[data-theme-toggle]");
  const syncThemeUI = () => {
    const dark = root.dataset.theme === "dark";
    themeBtns.forEach((b) => {
      const isHeader = b.classList.contains("theme-btn");
      b.innerHTML = isHeader
        ? `<span class="t-track" aria-hidden="true"><span class="t-stars"><i></i><i></i><i></i></span><span class="t-thumb">${dark ? ICON.moon : ICON.sun}</span></span>`
        : `${dark ? ICON.sun : ICON.moon}<span>${dark ? "Light mode" : "Dark mode"}</span>`;
      b.setAttribute("aria-pressed", String(dark));
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      b.title = dark ? "Switch to light mode" : "Switch to dark mode";
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#181311" : "#fcf9f4");
  };
  syncThemeUI();
  sysMQ.addEventListener?.("change", (e) => {
    if (getSavedTheme()) return;
    theme = e.matches ? "dark" : "light";
    root.dataset.theme = theme;
    syncThemeUI();
  });
  themeBtns.forEach((b) =>
    b.addEventListener("click", () => {
      theme = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = theme;
      try { localStorage.setItem("theme", theme); } catch (e) {}
      syncThemeUI();
    })
  );

  const btn = header.querySelector("#menuBtn");
  let lenis = null;
  const setMenu = (open) => {
    menu.classList.toggle("open", open); menu.inert = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    body.classList.toggle("menu-open", open);
    body.classList.toggle("locked", open || !!document.querySelector(".loader:not(.gone)"));
    if (!open && body.classList.contains("stage-mode")) body.classList.remove("locked");
    if (lenis) open ? lenis.stop() : lenis.start();
    header.classList.remove("hide");
    if (open) setTimeout(() => menu.querySelector("a")?.focus(), 80);
  };
  btn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); } });

  // hide header on scroll down, show on scroll up
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (!body.classList.contains("menu-open")) header.classList.toggle("hide", y > lastY + 2 && y > 240);
    if (y < lastY - 2) header.classList.remove("hide");
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });

  // ---------- footer ----------
  const f = document.createElement("footer");
  f.className = "site-footer";
  f.innerHTML = `<span>© ${new Date().getFullYear()} ${SITE.name} · built with craft &amp; chai</span>
    <nav><a href="/about/">About</a><a href="/#work">Work</a><a href="/#projects">Projects</a><a href="/contact/">Contact</a>${SITE.socials.map((s) => `<a class="ico-link" href="${s.href}"${s.href.startsWith("http") ? ' target="_blank" rel="noopener"' : " download"}>${socialIcon(s)}${s.label}</a>`).join("")}</nav>`;
  body.append(f);

  // ---------- reading progress + back-to-top + landing curtain on subpages ----------
  if (!body.classList.contains("stage-mode")) {
    if (!reduced) {
      const curtain = document.createElement("div");
      curtain.className = "page-curtain";
      curtain.setAttribute("aria-hidden", "true");
      curtain.innerHTML = LOGO;
      body.append(curtain);
      requestAnimationFrame(() => {
        setTimeout(() => {
          curtain.classList.add("out");
          setTimeout(() => curtain.remove(), 650);
        }, 240);
      });
    }

    const prog = document.createElement("div");
    prog.className = "read-progress";
    prog.setAttribute("aria-hidden", "true");
    body.append(prog);

    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "to-top";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = "↑";
    body.append(topBtn);

    const updateScrollUI = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const pct = Math.min(1, Math.max(0, scrollY / max));
      prog.style.transform = `scaleX(${pct})`;
      topBtn.classList.toggle("show", scrollY > 420);
    };
    addEventListener("scroll", updateScrollUI, { passive: true });
    updateScrollUI();

    topBtn.addEventListener("click", () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.1 });
      else scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  // ---------- smooth scrolling (Lenis) ----------
  if (!reduced && !body.classList.contains("stage-mode")) {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js";
    s.onload = () => {
      lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      window.lenis = lenis;
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
      if (body.classList.contains("locked")) lenis.stop();
      if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); if (t) lenis.scrollTo(t, { immediate: true }); }, 60);
    };
    document.head.append(s);
  }
  // same-page anchor links scroll smoothly
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href*='#']"); if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    if (window.stageGo) { if (window.stageGo(url.hash)) e.preventDefault(); return; }
    const t = document.querySelector(url.hash); if (!t) return;
    e.preventDefault(); history.replaceState(null, "", url.hash);
    lenis ? lenis.scrollTo(t, { offset: 0, duration: 1.4 }) : t.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  });
  window.siteUnlock = () => { body.classList.remove("locked"); if (lenis) lenis.start(); };

  // ---------- reveal on scroll ----------
  document.querySelectorAll(".split-words").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
            w.append(inner); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("w")) {
          // keep inline elements (tags, highlights) whole so their spacing survives
          const w = document.createElement("span"); w.className = "w";
          const inner = document.createElement("span"); inner.style.setProperty("--i", i++);
          n.replaceWith(w); inner.append(n); w.append(inner);
        }
      });
    };
    walk(el);
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  requestAnimationFrame(() => {
    document.querySelectorAll(".reveal, .split-words").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.95 && !el.closest(".hero")) el.classList.add("in");
      else io.observe(el);
    });
  });

  document.querySelectorAll(".case-meta dd").forEach((dd) => {
    if (dd.textContent.trim() === "Live ●") {
      dd.innerHTML = 'Live <span class="live-dot" aria-hidden="true">●</span>';
    }
  });
  document.querySelectorAll("[data-icon]").forEach((el) => { if (ICON[el.dataset.icon] && !el.querySelector("svg")) el.insertAdjacentHTML("afterbegin", ICON[el.dataset.icon]); });
  document.querySelectorAll(".btn[data-copy-email]:not([data-icon])").forEach((el) => el.insertAdjacentHTML("afterbegin", ICON.mail));
  document.querySelectorAll('.btn[download]:not([data-icon])').forEach((el) => el.insertAdjacentHTML("afterbegin", ICON.download));
  // ---------- toast + copy email ----------
  const toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); body.append(toast);
  const showToast = (msg) => { toast.textContent = msg; toast.classList.add("show"); clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove("show"), 2200); };
  document.querySelectorAll("[data-copy-email]").forEach((b) => b.addEventListener("click", async () => {
    const email = SITE.emailParts.join("@");
    try { await navigator.clipboard.writeText(email); showToast("Email copied: " + email); }
    catch (e) { showToast(email); }
  }));

  // ---------- Web3Forms ----------
  document.querySelectorAll("form[data-web3forms]").forEach((form) => {
    const status = form.querySelector(".form-status");
    const submit = form.querySelector("[type=submit]");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form));
      if (data.botcheck) return;
      if (!SITE.web3formsKey || SITE.web3formsKey.startsWith("YOUR_")) {
        const email = SITE.emailParts.join("@");
        const subject = encodeURIComponent(`Portfolio: ${data.topic || "Hello"} from ${data.name || "Visitor"}`);
        const bodyTxt = encodeURIComponent(`Hi Tarun,\n\n${data.message || ""}\n\n— ${data.name || ""} (${data.email || ""})`);
        status.className = "form-status ok";
        status.innerHTML = `Direct form isn't wired yet — <a href="mailto:${email}?subject=${subject}&body=${bodyTxt}" style="color:var(--accent);font-weight:600;text-decoration:underline">open in your email app →</a> or use Copy email.`;
        return;
      }
      const card = form.closest(".form-card");
      const label = submit.innerHTML;
      submit.disabled = true;
      submit.innerHTML = '<span class="btn-spin" aria-hidden="true"></span>Sending…';
      status.className = "form-status";
      status.textContent = "";
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ access_key: SITE.web3formsKey, subject: `Portfolio: ${data.topic || "New message"} from ${data.name}`, from_name: "Portfolio contact form", ...data }),
        });
        const json = await res.json();
        if (json.success) {
          const firstName = String(data.name || "").trim().split(/\s+/)[0];
          const safeName = firstName.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
          form.reset();
          if (card) {
            let thanks = card.querySelector(".form-thanks");
            if (!thanks) {
              thanks = document.createElement("div");
              thanks.className = "form-thanks";
              thanks.setAttribute("role", "status");
              thanks.setAttribute("aria-live", "polite");
              card.append(thanks);
            }
            thanks.innerHTML = `
              <div class="thanks-badge" aria-hidden="true">
                <span class="thanks-burst"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
                <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="23"/><path d="M15 27l7.5 7.5L37 19"/></svg>
              </div>
              <h3>${safeName ? `Thanks, ${safeName}!` : "Thanks for reaching out!"}</h3>
              <p>Your message is on its way to my inbox. I'll get back to you soon.</p>
              <button type="button" class="btn ghost thanks-again">Send another message</button>`;
            card.classList.add("is-sent");
            thanks.querySelector(".thanks-again")?.addEventListener("click", () => {
              card.classList.remove("is-sent");
              status.className = "form-status";
              status.textContent = "";
              form.querySelector("input[name='name']")?.focus();
            });
          } else {
            status.className = "form-status ok";
            status.textContent = "Thanks! Your message is on its way. I'll reply soon.";
          }
          showToast("Message sent! Thanks for reaching out.");
        }
        else throw new Error(json.message || "Something went wrong");
      } catch (err) {
        status.className = "form-status err"; status.textContent = "Sorry, that didn't send. Please try again, or use Copy email.";
      } finally { submit.disabled = false; submit.innerHTML = label; }
    });
  });
  // ---------- Project image lightbox ----------
  const galleryImgs = [...document.querySelectorAll(".case-hero .shot .frame img, .gallery .g img, .phone img")];
  if (galleryImgs.length) {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Project image preview");
    lb.inert = true;
    lb.innerHTML = `
      <button type="button" class="lb-close" aria-label="Close image preview">×</button>
      <button type="button" class="lb-nav lb-prev" aria-label="Previous image">←</button>
      <figure class="lb-stage">
        <img class="lb-img" alt="">
        <figcaption class="lb-cap"><span class="lb-txt"></span><span class="lb-count"></span></figcaption>
      </figure>
      <button type="button" class="lb-nav lb-next" aria-label="Next image">→</button>`;
    body.append(lb);

    const lbImg = lb.querySelector(".lb-img");
    const lbTxt = lb.querySelector(".lb-txt");
    const lbCount = lb.querySelector(".lb-count");
    const lbClose = lb.querySelector(".lb-close");
    const lbPrev = lb.querySelector(".lb-prev");
    const lbNext = lb.querySelector(".lb-next");
    let lbIdx = 0;
    let lastFocus = null;

    const showLb = (i) => {
      lbIdx = (i + galleryImgs.length) % galleryImgs.length;
      const srcImg = galleryImgs[lbIdx];
      lbImg.src = srcImg.currentSrc || srcImg.src;
      lbImg.alt = srcImg.alt || "Project screenshot";
      lbTxt.textContent = srcImg.alt || "";
      lbCount.textContent = `${lbIdx + 1} / ${galleryImgs.length}`;
      lbPrev.hidden = galleryImgs.length <= 1;
      lbNext.hidden = galleryImgs.length <= 1;
    };

    const openLb = (i) => {
      lastFocus = document.activeElement;
      showLb(i);
      lb.inert = false;
      lb.classList.add("open");
      body.classList.add("lb-open");
      setTimeout(() => lbClose.focus(), 40);
    };

    const closeLb = () => {
      if (!lb.classList.contains("open")) return;
      lb.classList.remove("open");
      lb.inert = true;
      body.classList.remove("lb-open");
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    };

    galleryImgs.forEach((img, i) => {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", `View ${img.alt || "project image"} larger`);
      img.addEventListener("click", () => openLb(i));
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(i); }
      });
    });

    lbClose.addEventListener("click", closeLb);
    lbPrev.addEventListener("click", (e) => { e.stopPropagation(); showLb(lbIdx - 1); });
    lbNext.addEventListener("click", (e) => { e.stopPropagation(); showLb(lbIdx + 1); });
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
    addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") showLb(lbIdx - 1);
      else if (e.key === "ArrowRight") showLb(lbIdx + 1);
    });
  }

  // ---------- Disable right-click context menu ----------
  document.addEventListener("contextmenu", (e) => e.preventDefault(), { capture: true });

  // ---------- Vercel Web Analytics ----------
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    const vaScript = document.createElement("script");
    vaScript.defer = true;
    vaScript.src = "/_vercel/insights/script.js";
    document.head.append(vaScript);
  }
})();
