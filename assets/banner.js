document.addEventListener("DOMContentLoaded", () => {
  const loadingEl = document.querySelector("[data-loading]");
  const stageInner = document.querySelector("[data-stage-inner]");
  const idleVideo = document.querySelector("[data-idle-video]");
  const clickVideo = document.querySelector("[data-click-video]");
  const hotspot = document.querySelector("[data-character-hotspot]");
  const stalker = document.querySelector("[data-stalker]");
  const sidePanel = document.querySelector("[data-side-panel]");
  const resetBtn = document.querySelector("[data-reset-btn]");
  const closeDrawerBtn = document.querySelector("[data-close-drawer]");
  const drawerLinks = document.querySelectorAll("[data-banner-nav]");

  if (!stageInner || !idleVideo || !clickVideo || !hotspot || !sidePanel) return;

  const body = document.body;
  let isAwake = false;
  let drawerOpened = false;
  let loaderTimer = null;

  // Smooth cursor stalker via GSAP quickTo
  const stalkerX = window.gsap ? gsap.quickTo(stalker, "x", { duration: 0.4, ease: "power3.out" }) : () => {};
  const stalkerY = window.gsap ? gsap.quickTo(stalker, "y", { duration: 0.4, ease: "power3.out" }) : () => {};

  function markEntered() {
    try {
      sessionStorage.setItem("entered", "1");
    } catch (e) {}
    body.classList.add("entered");
    body.classList.remove("locked");
  }

  function hideLoading(fast = false) {
    if (!loadingEl || loadingEl.dataset.hidden === "true") {
      markEntered();
      return;
    }
    loadingEl.dataset.hidden = "true";
    if (loaderTimer) {
      clearTimeout(loaderTimer);
      loaderTimer = null;
    }
    loadingEl.style.pointerEvents = "none";
    markEntered();

    if (window.gsap) {
      gsap.to(loadingEl, {
        opacity: 0,
        duration: fast ? 0.35 : 0.65,
        ease: "power2.out",
        onComplete: () => {
          loadingEl.style.display = "none";
        },
      });
    } else {
      loadingEl.style.display = "none";
    }
  }

  const idleSrc = idleVideo.dataset.src || idleVideo.getAttribute("src") || "/assets/video/idle.mp4";
  const clickSrc = clickVideo.dataset.src || clickVideo.getAttribute("src") || "/assets/video/click.mp4";
  let idleReady = false;
  let clickCached = false;

  function warmClickVideo() {
    if (clickCached) return;
    clickCached = true;
    fetch(clickSrc)
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => {
        if (!blob) {
          clickVideo.src = clickSrc;
          return;
        }
        const url = URL.createObjectURL(blob);
        if (!isAwake) {
          clickVideo.src = url;
          clickVideo.preload = "auto";
          clickVideo.load();
        }
      })
      .catch(() => {
        clickVideo.src = clickSrc;
        clickVideo.preload = "auto";
      });
  }

  function loadIdleVideoBlob(onReady) {
    fetch(idleSrc)
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => {
        idleVideo.src = blob ? URL.createObjectURL(blob) : idleSrc;
        idleVideo.preload = "auto";
        idleVideo.load();
        const done = () => {
          if (idleReady) return;
          idleReady = true;
          idleVideo.play().catch(() => {});
          warmClickVideo();
          if (onReady) onReady();
        };
        if (idleVideo.readyState >= 2) done();
        else idleVideo.addEventListener("loadeddata", done, { once: true });
      })
      .catch(() => {
        idleVideo.src = idleSrc;
        idleVideo.preload = "auto";
        idleVideo.play().catch(() => {});
        warmClickVideo();
        if (onReady) onReady();
      });
  }

  if (location.hash) {
    if (loadingEl) loadingEl.style.display = "none";
    markEntered();
    loadIdleVideoBlob();
  } else {
    const scheduleHideLoading = (delay = 900) => {
      if (loaderTimer || loadingEl?.dataset.hidden === "true") return;
      loaderTimer = setTimeout(() => hideLoading(false), delay);
    };

    loadIdleVideoBlob(() => scheduleHideLoading(900));

    loadingEl?.addEventListener("click", () => {
      hideLoading(true);
    });
    loadingEl?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        hideLoading(true);
      }
    });
  }

  // Slide-in profile drawer with GSAP elastic timeline
  function openDrawer() {
    if (drawerOpened) return;
    drawerOpened = true;
    body.classList.add("drawer-open");
    sidePanel.setAttribute("aria-hidden", "false");

    const isMobile = window.innerWidth <= 768;
    const shiftX = isMobile ? 0 : -Math.min(150, window.innerWidth * 0.12);
    const shiftY = isMobile ? -Math.min(120, window.innerHeight * 0.14) : 0;

    if (window.gsap) {
      gsap
        .timeline()
        .to(stageInner, {
          x: shiftX,
          y: shiftY,
          scale: isMobile ? 1 : 1.14,
          transformOrigin: isMobile ? "50% 50%" : "0% 50%",
          duration: 1.25,
          ease: "elastic.out(1, 0.62)",
        })
        .to(
          sidePanel,
          {
            x: 0,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
          },
          0
        );
    } else {
      sidePanel.style.transform = "translate(0, 0)";
    }
  }

  // Activate character on click or Enter/Space
  function activateCharacter() {
    if (isAwake) return;
    isAwake = true;
    body.classList.add("character-awake");
    stalker?.classList.remove("is-visible");
    hotspot.classList.add("is-disabled");
    hotspot.removeAttribute("role");
    hotspot.removeAttribute("aria-label");
    hotspot.setAttribute("tabindex", "-1");

    // Crossfade smoothly from idle video to click reaction video once playback starts
    if (!clickVideo.getAttribute("src")) clickVideo.src = clickSrc;
    clickVideo.currentTime = 0;
    const drawerFallback = setTimeout(() => {
      if (isAwake && !drawerOpened) openDrawer();
    }, 2000);
    const onPlaying = () => {
      clearTimeout(drawerFallback);
      clickVideo.classList.add("is-active");
      setTimeout(() => {
        if (isAwake) {
          idleVideo.classList.remove("is-active");
          idleVideo.pause();
        }
      }, 260);
    };
    clickVideo.addEventListener("playing", onPlaying, { once: true });
    clickVideo.play().catch(() => {
      clearTimeout(drawerFallback);
      openDrawer();
    });
  }

  // Open drawer at 50% playback of the reaction clip
  clickVideo.addEventListener("timeupdate", () => {
    if (!isAwake || drawerOpened || !clickVideo.duration) return;
    if (clickVideo.currentTime / clickVideo.duration >= 0.5) {
      openDrawer();
    }
  });

  // Fallback in case video ends quickly
  clickVideo.addEventListener("ended", () => {
    if (isAwake && !drawerOpened) openDrawer();
  });

  // Reset back to idle desk loop
  function resetToIdle(immediate = false) {
    isAwake = false;
    drawerOpened = false;
    body.classList.remove("drawer-open", "character-awake");
    sidePanel.setAttribute("aria-hidden", "true");
    hotspot.classList.remove("is-disabled");
    hotspot.setAttribute("role", "button");
    hotspot.setAttribute("tabindex", "0");
    hotspot.setAttribute("aria-label", "Talk to Tarun to open profile");

    const isMobile = window.innerWidth <= 768;

    if (window.gsap && !immediate) {
      gsap
        .timeline()
        .to(sidePanel, {
          xPercent: isMobile ? 0 : 100,
          yPercent: isMobile ? 100 : 0,
          x: 0,
          y: 0,
          duration: 0.45,
          ease: "power2.in",
          onComplete: () => {
            if (!drawerOpened) gsap.set(sidePanel, { clearProps: "transform" });
          },
        })
        .to(stageInner, { x: 0, y: 0, scale: 1, duration: 0.65, ease: "power3.out" }, 0);
    } else {
      if (window.gsap) {
        gsap.set(sidePanel, { clearProps: "transform" });
        gsap.set(stageInner, { x: 0, y: 0, scale: 1 });
      } else {
        sidePanel.style.transform = isMobile ? "translateY(100%)" : "translateX(100%)";
      }
    }

    clickVideo.pause();
    clickVideo.classList.remove("is-active");
    idleVideo.classList.add("is-active");
    idleVideo.play().catch(() => {});
  }

  // Track pointer for "Hey!" stalker
  window.addEventListener("pointermove", (e) => {
    if (!stalker) return;
    stalkerX(e.clientX);
    stalkerY(e.clientY);
  });

  hotspot.addEventListener("pointerenter", () => {
    if (!isAwake && !body.classList.contains("not-first")) {
      stalker?.classList.add("is-visible");
    }
  });

  hotspot.addEventListener("pointerleave", () => {
    stalker?.classList.remove("is-visible");
  });

  hotspot.addEventListener("click", activateCharacter);

  hotspot.addEventListener("keydown", (e) => {
    if (!isAwake && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      activateCharacter();
    }
  });

  resetBtn?.addEventListener("click", () => resetToIdle(false));
  closeDrawerBtn?.addEventListener("click", () => resetToIdle(false));

  // Drawer navigation links jump to portfolio slides & reset banner for when user returns
  drawerLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetHash = link.getAttribute("href");
      if (targetHash && targetHash.startsWith("#") && typeof window.stageGo === "function") {
        e.preventDefault();
        window.stageGo(targetHash);
        setTimeout(() => resetToIdle(true), 700);
      }
    });
  });

  // Escape closes the drawer
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawerOpened && !body.classList.contains("not-first")) {
      resetToIdle(false);
    }
  });

  // Expose pause/resume for the slide deck controller
  window.__banner = {
    pause(paused) {
      if (paused) {
        idleVideo.pause();
        clickVideo.pause();
        stalker?.classList.remove("is-visible");
      } else if (!isAwake) {
        idleVideo.play().catch(() => {});
      }
    },
    reset: () => resetToIdle(true),
  };
});
