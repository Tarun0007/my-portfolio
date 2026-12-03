// Illustrations of the five case studies, drawn in HTML/CSS.
// The real tools are internal, so these show the idea, not real screens or data.
(function () {
  const bar = (title) => `<div class="m-bar"><i></i><i></i><i></i><span>${title}</span></div>`;
  const arch = (title, lTitle, lSub, lItems, lStatLbl, lStat, bridge, rTitle, rSub, rItems, rStatLbl, rStat) => `
    ${bar(title)}
    <div class="m-body m-migrate">
      <div class="m-col old">
        <div class="m-col-head"><span>${lTitle}</span><em>${lSub}</em></div>
        <div class="m-stack">${lItems.map((i) => `<div>${i}</div>`).join("")}</div>
        <div class="m-meter"><span>${lStatLbl}</span><b>${lStat}</b></div>
      </div>
      <div class="m-bridge" aria-hidden="true"><span>→</span><small>${bridge}</small></div>
      <div class="m-col new">
        <div class="m-col-head"><span>${rTitle}</span><em>${rSub}</em></div>
        <div class="m-stack">${rItems.map((i) => `<div>${i}</div>`).join("")}</div>
        <div class="m-meter"><span>${rStatLbl}</span><b>${rStat}</b></div>
      </div>
    </div>`;

  const MOCKS = {
    // 1. AI internal assistant: 3-stage RAG pipeline flow
    c1: `${bar("pipeline · internal AI assistant")}
      <div class="m-body m-pipe">
        <div class="m-nodes">
          <div class="m-node"><span>01</span><b>Knowledge Base</b><small>Handbooks &amp; wikis</small></div>
          <i class="m-conn">→</i>
          <div class="m-node accent"><span>02</span><b>LLM + Retrieval</b><small>Context &amp; prompts</small></div>
          <i class="m-conn">→</i>
          <div class="m-node"><span>03</span><b>Cited Answer</b><small>Verified sources</small></div>
        </div>
        <div class="m-pipe-out">
          <span class="m-dot"></span>
          <div><b>Daily workflow integration</b><small>Teams get grounded answers in seconds instead of searching across tools</small></div>
          <em>Instant</em>
        </div>
      </div>`,

    // 2. Design collaboration platform: 3-column hub-and-spoke creative workspace
    c2: `${bar("workspace · design collaboration")}
      <div class="m-body m-hub">
        <div class="m-spokes">
          <div class="m-spoke"><b>Brand Kits</b><small>Shared colours &amp; type</small></div>
          <div class="m-spoke"><b>Asset Library</b><small>Reusable templates</small></div>
        </div>
        <div class="m-hub-core">
          <span class="m-hub-ring"></span>
          <b>Design Hub</b>
          <small>React Canvas</small>
        </div>
        <div class="m-spokes">
          <div class="m-spoke"><b>Live Multiplayer</b><small>Real-time team edits</small></div>
          <div class="m-spoke"><b>Instant Export</b><small>Print &amp; web ready</small></div>
        </div>
      </div>`,

    // 3. 3D design productivity platform: browser 3D viewport + capability specs
    c3: `${bar("engine · 3D in the browser")}
      <div class="m-body m-3d-arch">
        <div class="m-iso-box" aria-hidden="true">
          <svg viewBox="0 0 180 140">
            <polygon points="90,16 156,52 90,88 24,52" fill="rgba(214,104,77,0.18)" stroke="#d6684d" stroke-width="2"/>
            <polygon points="24,52 90,88 90,126 24,90" fill="rgba(214,104,77,0.10)" stroke="#d6684d" stroke-width="2"/>
            <polygon points="90,88 156,52 156,90 90,126" fill="rgba(214,104,77,0.28)" stroke="#d6684d" stroke-width="2"/>
          </svg>
          <span>WebGL · Real-time 3D</span>
        </div>
        <div class="m-specs">
          <div class="m-spec"><b>Browser-native</b><small>No desktop CAD install</small></div>
          <div class="m-spec"><b>Modular rules</b><small>Snapping &amp; dimensions</small></div>
          <div class="m-spec"><b>Business sync</b><small>Direct to pricing &amp; quote</small></div>
        </div>
      </div>`,

    // 4. PHP to Next.js migration: before vs after architecture & speed
    c4: arch(
      "migration · architecture &amp; speed",
      "Legacy Monolith", "PHP + jQuery",
      ["Coupled templates", "Global CSS &amp; scripts", "Full-page reloads"],
      "Page load", "2.8s",
      "Next.js",
      "Modern Platform", "Next.js + TS",
      ["Modular React UI", "Type-safe components", "SSR &amp; smart caching"],
      "Page load", "0.6s"
    ),

    // 5. Leading a frontend team: 2x2 engineering leadership pillars
    c5: `${bar("leadership · 6–8 engineers")}
      <div class="m-body m-team">
        <div class="m-team-top"><span>Frontend Architecture</span><em>Shared UI Kit · Standards</em></div>
        <div class="m-pillars">
          <div class="m-pil"><b>01 · UI Kit</b><small>Reusable accessible components</small></div>
          <div class="m-pil"><b>02 · Code Reviews</b><small>Consistent TypeScript quality</small></div>
          <div class="m-pil"><b>03 · Mentoring</b><small>1:1 growth &amp; pair sessions</small></div>
          <div class="m-pil"><b>04 · Delivery</b><small>Predictable critical releases</small></div>
        </div>
      </div>`,
  };
  window.MOCKS = MOCKS;
  const fill = () => document.querySelectorAll("[data-mock]").forEach((el) => { if (!el.dataset.filled && MOCKS[el.dataset.mock]) { el.innerHTML = MOCKS[el.dataset.mock]; el.dataset.filled = "1"; } });
  window.fillMocks = fill;
  fill();
})();
