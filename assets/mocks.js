// Illustrations of the five case studies, drawn in HTML/CSS.
// The real tools are internal, so these show the idea, not real screens or data.
(function () {
  const av = (t, c) => `<i class="av" style="--c:${c}">${t}</i>`;
  const bar = (title) => `<div class="m-bar"><i></i><i></i><i></i><span>${title}</span></div>`;

  const MOCKS = {
    // 1. AI internal assistant: a chat that answers from internal docs, with sources
    c1: `${bar("assistant · internal")}
      <div class="m-body m-chat">
        <aside class="m-side">
          <b>Chats</b>
          <span class="on">Site measurement steps</span>
          <span>Vendor onboarding</span>
          <span>Leave policy</span>
          <span>Release checklist</span>
        </aside>
        <div class="m-thread">
          <p class="q">How do I raise a site measurement request?</p>
          <div class="a">
            <p>Three steps, from the operations handbook:</p>
            <ol><li>Open the project and choose <em>Request measurement</em></li><li>Pick a slot the customer confirmed</li><li>Attach the floor plan, if there is one</li></ol>
            <div class="src"><span>Ops handbook · p. 12</span><span>Scheduling guide</span></div>
          </div>
          <div class="m-input"><span>Ask about a process, policy or doc</span><i>↵</i></div>
        </div>
      </div>`,

    // 2. Design collaboration platform: canvas editor with layers, properties and live cursors
    c2: `${bar("studio · Diwali campaign")}
      <div class="m-body m-canvas">
        <aside class="m-side">
          <b>Layers</b>
          <span>Headline</span><span class="on">Hero image</span><span>Offer badge</span><span>Logo</span><span>Background</span>
        </aside>
        <div class="m-stage">
          <div class="poster">
            <div class="ph"><div class="sun"></div><div class="lamp"></div></div>
            <div class="pt"><b>Festive living rooms</b><small>Book a free design session</small></div>
            <div class="sel"><i></i><i></i><i></i><i></i></div>
          </div>
          <div class="cur" style="left:68%;top:22%;--c:#3f6ea6"><svg viewBox="0 0 12 12"><path d="M1 1l9 4-4 1-1 4z"/></svg><span>Asha</span></div>
          <div class="cur" style="left:18%;top:74%;--c:#6b8f71"><svg viewBox="0 0 12 12"><path d="M1 1l9 4-4 1-1 4z"/></svg><span>Ravi</span></div>
        </div>
        <aside class="m-props">
          <b>Image</b>
          <label>W <span>1080</span></label><label>H <span>720</span></label>
          <label>Radius <span>12</span></label>
          <b>Brand colours</b>
          <div class="sw"><i style="--c:#b8512f"></i><i style="--c:#2a231f"></i><i style="--c:#e9d9c7"></i><i style="--c:#6b8f71"></i></div>
          <div class="avs">${av("A", "#3f6ea6")}${av("R", "#6b8f71")}${av("T", "#b8512f")}</div>
        </aside>
      </div>`,

    // 3. 3D design productivity: an isometric room in a browser-based 3D tool
    c3: `${bar("planner · 3D view")}
      <div class="m-body m-3d">
        <aside class="m-tools"><i class="on">⬚</i><i>▭</i><i>◫</i><i>⟲</i><i>⌖</i></aside>
        <div class="m-view">
          <svg viewBox="0 0 400 260" role="img" aria-label="Isometric kitchen model">
            <defs><pattern id="iso" width="20" height="11.5" patternUnits="userSpaceOnUse" patternTransform="skewX(-60)"><path d="M0 0H20" stroke="rgba(42,35,31,.07)"/></pattern></defs>
            <polygon points="200,40 360,132 200,224 40,132" fill="#efe4d6"/>
            <polygon points="200,40 360,132 200,224 40,132" fill="url(#iso)"/>
            <polygon points="40,132 200,40 200,-20 40,72" fill="#f6eee4"/>
            <polygon points="200,40 360,132 360,72 200,-20" fill="#eadccb"/>
            <!-- base cabinets along the left wall -->
            <polygon points="60,120 160,62 160,92 60,150" fill="#d8c3ab"/>
            <polygon points="60,120 160,62 180,74 80,132" fill="#f8f2ea"/>
            <polygon points="80,132 180,74 180,104 80,162" fill="#c9ad8f"/>
            <!-- tall unit -->
            <polygon points="214,48 254,71 254,11 214,-12" fill="#b8512f"/>
            <polygon points="254,71 274,59 274,-1 254,11" fill="#9c4428"/>
            <!-- island -->
            <polygon points="170,150 230,116 270,139 210,173" fill="#fbf7f1"/>
            <polygon points="170,150 210,173 210,193 170,170" fill="#d8c3ab"/>
            <polygon points="210,173 270,139 270,159 210,193" fill="#c9ad8f"/>
            <!-- dimension line -->
            <path d="M80 172 L180 114" stroke="#2a231f" stroke-width="1" stroke-dasharray="3 3" opacity=".5"/>
            <rect x="106" y="134" width="46" height="16" rx="4" fill="#2a231f"/><text x="129" y="145.5" font-size="9" fill="#fff" text-anchor="middle" font-family="JetBrains Mono, monospace">2400</text>
          </svg>
        </div>
        <aside class="m-props">
          <b>Selected</b>
          <label>Module <span>Tall unit</span></label>
          <label>Width <span>600</span></label><label>Height <span>2100</span></label>
          <label>Finish <span>Terracotta</span></label>
          <button>Add to quote</button>
        </aside>
      </div>`,

    // 4. PHP to Next.js migration: the same page before and after
    c4: `${bar("migration · product page")}
      <div class="m-body m-diff">
        <div class="pane old"><b>product.php</b>
<pre><span>&lt;?php include 'header.php'; ?&gt;</span>
<span>&lt;?php</span>
<span>  $id = $_GET['id'];</span>
<span>  $row = mysql_query("SELECT * ...");</span>
<span>?&gt;</span>
<span>&lt;div class="product"&gt;</span>
<span>  &lt;h1&gt;&lt;?= $row['name'] ?&gt;&lt;/h1&gt;</span>
<span>&lt;/div&gt;</span></pre></div>
        <div class="pane new"><b>app/product/[id]/page.tsx</b>
<pre><span>export default async function Page({ params }) {</span>
<span>  const product = await getProduct(params.id);</span>
<span>  return (</span>
<span>    &lt;Layout&gt;</span>
<span>      &lt;ProductHero product={product} /&gt;</span>
<span>    &lt;/Layout&gt;</span>
<span>  );</span>
<span>}</span></pre></div>
      </div>`,

    // 5. Leading a frontend team: review queue on the shared component library
    c5: `${bar("pull requests · ui-kit")}
      <div class="m-body m-prs">
        <div class="m-tabs"><span class="on">Open</span><span>Needs review</span><span>Merged</span></div>
        <ul>
          <li><i class="st ok"></i><div><b>Button: add loading state</b><small>ui-kit · #482</small></div><span class="rv">${av("T", "#b8512f")}${av("A", "#3f6ea6")}</span><em>Approved</em></li>
          <li><i class="st wait"></i><div><b>DatePicker keyboard support</b><small>ui-kit · #479</small></div><span class="rv">${av("T", "#b8512f")}</span><em>In review</em></li>
          <li><i class="st ok"></i><div><b>Docs: form patterns</b><small>docs · #91</small></div><span class="rv">${av("R", "#6b8f71")}</span><em>Approved</em></li>
          <li><i class="st wait"></i><div><b>Table: sticky header</b><small>ui-kit · #476</small></div><span class="rv">${av("T", "#b8512f")}${av("K", "#8a6d4f")}</span><em>Changes asked</em></li>
          <li><i class="st ok"></i><div><b>Lint rule for unused props</b><small>config · #33</small></div><span class="rv">${av("A", "#3f6ea6")}</span><em>Approved</em></li>
        </ul>
      </div>`,
  };
  window.MOCKS = MOCKS;
  const fill = () => document.querySelectorAll("[data-mock]").forEach((el) => { if (!el.dataset.filled && MOCKS[el.dataset.mock]) { el.innerHTML = MOCKS[el.dataset.mock]; el.dataset.filled = "1"; } });
  window.fillMocks = fill;
  fill();
})();
