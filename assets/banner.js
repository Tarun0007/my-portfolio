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

  // Skip overlay for returning visitors or deep-linked hashes
  const seen = (() => {
    try {
      return sessionStorage.getItem("entered") === "1";
    } catch (e) {
      return false;
    }
  })();

  if (seen || location.hash) {
    if (loadingEl) loadingEl.style.display = "none";
    markEntered();
  } else {
    const scheduleHideLoading = () => {
      if (loaderTimer || loadingEl?.dataset.hidden === "true") return;
      loaderTimer = setTimeout(() => hideLoading(false), 2200);
    };

    if (idleVideo.readyState >= 2) {
      scheduleHideLoading();
    } else {
      idleVideo.addEventListener("loadeddata", scheduleHideLoading, { once: true });
      setTimeout(scheduleHideLoading, 1600);
    }

    loadingEl?.addEventListener("click", () => hideLoading(true));
    loadingEl?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        hideLoading(true);
      }
    });
  }

  // Ensure idle video plays cleanly
  idleVideo.play().catch(() => {});

  // Slide-in profile drawer with GSAP elastic timeline
  function openDrawer() {
    if (drawerOpened) return;
    drawerOpened = true;
    body.classList.add("drawer-open");
    sidePanel.setAttribute("aria-hidden", "false");

    const shiftX = window.innerWidth > 768 ? -Math.min(240, window.innerWidth * 0.2) : 0;

    if (window.gsap) {
      gsap
        .timeline()
        .to(stageInner, {
          x: shiftX,
          duration: 1.25,
          ease: "elastic.out(1, 0.62)",
        })
        .to(
          sidePanel,
          {
            x: 0,
            duration: 1.0,
            ease: "power3.out",
          },
          0
        );
    } else {
      sidePanel.style.transform = "translateX(0)";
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
    clickVideo.currentTime = 0;
    const onPlaying = () => {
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

    if (window.gsap && !immediate) {
      gsap
        .timeline()
        .to(sidePanel, {
          xPercent: 100,
          x: 0,
          duration: 0.45,
          ease: "power2.in",
          onComplete: () => {
            if (!drawerOpened) gsap.set(sidePanel, { clearProps: "transform" });
          },
        })
        .to(stageInner, { x: 0, duration: 0.65, ease: "power3.out" }, 0);
    } else {
      if (window.gsap) {
        gsap.set(sidePanel, { clearProps: "transform" });
        gsap.set(stageInner, { x: 0 });
      } else {
        sidePanel.style.transform = "translateX(100%)";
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
