// Modular Testing Hub & Detail Page Renderers
// Components: TestCard, TestingHub, TestDetailLayout
(function () {
  'use strict';

  const { TESTS, REPO_ARCHIVE } = window.WAVESTACK_TESTS_DATA || { TESTS: [], REPO_ARCHIVE: { watchdog: [], reports: [] } };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mediaFigure(src, title, caption, badge) {
    return `
      <figure class="bento-card p-3.5 sm:p-4 flex flex-col gap-3 group">
        <div class="relative rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#F8F9FA] cursor-zoom-in" data-lightbox="${esc(src)}" data-lightbox-caption="${esc(title + (caption ? ' — ' + caption : ''))}">
          <img src="${esc(src)}" alt="${esc(title)}" loading="lazy" class="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.02]" />
          ${badge ? `<span class="absolute top-2.5 left-2.5 rounded-full bg-[#0F171A]/85 backdrop-blur-sm text-[#C4F15B] font-mono text-[0.64rem] font-bold px-2.5 py-0.5">${esc(badge)}</span>` : ''}
          <span class="absolute bottom-2.5 right-2.5 rounded-full bg-white/90 border border-[#E5E7EB] text-[#0F171A] font-mono text-[0.64rem] font-semibold px-2 py-0.5 opacity-90 group-hover:bg-[#C4F15B] transition-colors">Zoom ⤢</span>
        </div>
        <figcaption class="px-1">
          <div class="font-display font-semibold text-sm text-[#0F171A]">${esc(title)}</div>
          ${caption ? `<p class="text-[0.74rem] text-[#5A6572] mt-0.5 leading-relaxed">${esc(caption)}</p>` : ''}
        </figcaption>
      </figure>`;
  }

  function wireLightbox() {
    let modal = document.getElementById('ws-lightbox');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'ws-lightbox';
      modal.className = 'hidden fixed inset-0 z-[100] bg-[#0F171A]/90 backdrop-blur-sm p-4 sm:p-8 flex flex-col items-center justify-center gap-3';
      modal.innerHTML = `
        <button id="ws-lightbox-close" type="button" aria-label="Close image preview" class="absolute top-4 right-4 h-10 w-10 rounded-full bg-white text-[#0F171A] font-bold text-lg hover:bg-[#C4F15B] transition-colors cursor-pointer">×</button>
        <img id="ws-lightbox-img" src="" alt="" class="max-h-[82vh] max-w-[94vw] rounded-2xl border border-white/15 bg-white object-contain shadow-2xl" />
        <p id="ws-lightbox-cap" class="text-xs sm:text-sm font-mono text-[#E5E7EB] text-center max-w-[780px]"></p>`;
      document.body.appendChild(modal);
      const close = () => modal.classList.add('hidden');
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.id === 'ws-lightbox-close') close();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') close();
      });
    }

    document.querySelectorAll('[data-lightbox]').forEach((el) => {
      if (el.dataset.lbBound) return;
      el.dataset.lbBound = '1';
      el.addEventListener('click', () => {
        const img = document.getElementById('ws-lightbox-img');
        const cap = document.getElementById('ws-lightbox-cap');
        if (img) img.src = el.getAttribute('data-lightbox');
        if (cap) cap.textContent = el.getAttribute('data-lightbox-caption') || '';
        modal.classList.remove('hidden');
      });
    });
  }

  function statusBadge(label, tone) {
    if (tone === 'pass') {
      return `<span class="inline-flex items-center gap-1 rounded-full bg-[#C4F15B] text-[#0F171A] font-mono text-[0.68rem] font-bold px-2.5 py-1 whitespace-nowrap">${esc(label)}</span>`;
    }
    if (tone === 'borderline') {
      return `<span class="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#92400E] font-mono text-[0.68rem] font-bold px-2.5 py-1 whitespace-nowrap">${esc(label)}</span>`;
    }
    return `<span class="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] border border-[#EF4444]/30 text-[#991B1B] font-mono text-[0.68rem] font-bold px-2.5 py-1 whitespace-nowrap">${esc(label)}</span>`;
  }

  function heroMetricCard(m) {
    const base = 'rounded-[20px] p-5 border flex flex-col justify-between min-h-[112px]';
    if (m.tone === 'lime') {
      return `<div class="${base} bg-[#C4F15B] border-[#5BC018]/25">
        <div class="text-[0.72rem] font-mono uppercase tracking-wider font-semibold text-[#2A3B12]">${esc(m.label)}</div>
        <div class="font-display font-bold text-2xl sm:text-[1.9rem] leading-none text-[#0F171A] mt-3 tabular-nums">${esc(m.value)}</div>
        ${m.sub ? `<div class="text-[0.74rem] text-[#2A3B12] mt-1.5 font-medium">${esc(m.sub)}</div>` : ''}
      </div>`;
    }
    if (m.tone === 'dark') {
      return `<div class="${base} bg-[#0F171A] border-[#1F2933] text-white">
        <div class="text-[0.72rem] font-mono uppercase tracking-wider font-semibold text-[#A8B2BC]">${esc(m.label)}</div>
        <div class="font-display font-bold text-2xl sm:text-[1.9rem] leading-none text-[#C4F15B] mt-3 tabular-nums">${esc(m.value)}</div>
        ${m.sub ? `<div class="text-[0.74rem] text-[#CBD5E1] mt-1.5">${esc(m.sub)}</div>` : ''}
      </div>`;
    }
    return `<div class="${base} bg-white border-[#E5E7EB] shadow-sm">
      <div class="text-[0.72rem] font-mono uppercase tracking-wider font-semibold text-[#5A6572]">${esc(m.label)}</div>
      <div class="font-display font-bold text-2xl sm:text-[1.9rem] leading-none text-[#0F171A] mt-3 tabular-nums">${esc(m.value)}</div>
      ${m.sub ? `<div class="text-[0.74rem] text-[#5A6572] mt-1.5">${esc(m.sub)}</div>` : ''}
    </div>`;
  }

  // ---- Reusable Card Component ----
  function renderTestCard(t) {
    return `
      <a href="${esc(t.href)}" data-category="${esc(t.filterKey)}" class="test-hub-card bento-card p-6 sm:p-7 flex flex-col justify-between gap-5 group no-underline text-inherit">
        <div>
          <div class="flex items-center justify-between gap-2 mb-4 flex-wrap">
            <span class="font-mono text-[0.7rem] font-bold uppercase tracking-wider text-[#5A6572]">${esc(t.category)} · 0${t.order}</span>
            ${statusBadge(t.status, t.statusTone)}
          </div>
          <h3 class="font-display text-xl sm:text-[1.35rem] font-semibold text-[#0F171A] tracking-tight leading-snug group-hover:text-[#3E8E0B] transition-colors">
            ${esc(t.title)}
          </h3>
          <p class="font-mono text-[0.72rem] text-[#5A6572] mt-1.5">${esc(t.environment)}</p>
          <p class="text-[0.9rem] text-[#5A6572] leading-relaxed mt-3">${esc(t.summary)}</p>
        </div>

        <div class="space-y-4">
          <div class="grid grid-cols-3 gap-2">
            ${t.miniMetrics
              .map(
                (mm) => `
              <div class="rounded-xl bg-[#F6F7F9] border border-[#E5E7EB] px-2.5 py-2">
                <div class="font-mono text-[0.62rem] uppercase text-[#5A6572]">${esc(mm.label)}</div>
                <div class="font-mono text-[0.74rem] font-bold text-[#0F171A] mt-0.5 truncate">${esc(mm.value)}</div>
              </div>`
              )
              .join('')}
          </div>
          <div class="pt-3 border-t border-[#ECEFF2] flex items-center justify-between">
            <span class="font-mono text-[0.72rem] font-semibold text-[#3E8E0B]">${esc(t.cardBadge)}</span>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-[#0F171A] group-hover:bg-[#C4F15B] text-white group-hover:text-[#0F171A] px-3.5 py-1.5 text-xs font-semibold transition-colors">
              Open Full Report →
            </span>
          </div>
        </div>
      </a>`;
  }

  // ---- Shared Top Logo + Fixed Bottom Nav ----
  function renderChrome() {
    const header = document.getElementById('site-header');
    if (header) {
      header.innerHTML = `
        <header class="relative z-40 px-4 pt-5 sm:px-6 lg:px-8">
          <div class="mx-auto max-w-[1320px] flex items-center justify-between gap-3">
            <a href="/" class="flex items-center shrink-0 rounded-xl" aria-label="Wavestack Home">
              <img src="/assets/wavestack-logo.png" alt="Wavestack" class="h-8 sm:h-9 w-auto object-contain" />
            </a>
            <a href="/testing" class="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#0F171A] hover:border-[#5BC018] transition-colors lg:hidden">
              Testing Hub
            </a>
          </div>
        </header>`;
    }

    const nav = document.getElementById('site-bottom-nav');
    if (nav) {
      nav.innerHTML = `
        <nav aria-label="Primary navigation" class="bottom-fixed-nav flex items-center justify-center gap-2">
          <div class="nav-pill-shell rounded-full p-1.5 flex items-center gap-1 shrink-0 overflow-x-auto">
            <a href="/#engine" class="nav-link">Engine</a>
            <a href="/#use-cases" class="nav-link hidden sm:inline-flex">Use Cases</a>
            <a href="/#compare" class="nav-link hidden md:inline-flex">Compare</a>
            <a href="/testing" class="nav-link is-active" aria-current="true">Testing</a>
            <a href="/#roadmap" class="nav-link hidden sm:inline-flex">Roadmap</a>
            <a href="/#status" class="nav-link hidden md:inline-flex">Status</a>
          </div>
          <div class="hidden sm:flex relative items-center shrink-0">
            <button id="qnx-status-toggle" type="button" aria-pressed="true" class="status-toggle status-toggle-dock cursor-pointer">
              <span class="h-2 w-2 rounded-full bg-[#5BC018] pulse-lime" aria-hidden="true"></span>
              <span id="qnx-mode-label" class="font-mono text-[0.72rem] font-semibold text-[#0F171A] tracking-tight">QNX 8.0</span>
              <span class="status-switch-track" aria-hidden="true"><span class="status-switch-thumb"></span></span>
            </button>
            <div id="qnx-popover" class="hidden absolute right-0 bottom-[calc(100%+12px)] w-72 rounded-2xl bg-white border border-[#E5E7EB] p-3.5 shadow-xl z-50">
              <div class="flex items-center gap-2 mb-1">
                <span class="h-2 w-2 rounded-full bg-[#5BC018]"></span>
                <span class="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3E8E0B]">Verified Target Profile</span>
              </div>
              <p id="qnx-popover-detail" class="text-xs text-[#5A6572] leading-relaxed">Profile: QNX SDP 8.0 (SCHED_FIFO · 1000 Hz · 0 missed frames).</p>
            </div>
          </div>
        </nav>`;

      const qnxToggle = document.getElementById('qnx-status-toggle');
      const qnxPopover = document.getElementById('qnx-popover');
      const qnxLabel = document.getElementById('qnx-mode-label');
      if (qnxToggle && qnxPopover) {
        qnxToggle.addEventListener('click', () => {
          const next = qnxToggle.getAttribute('aria-pressed') !== 'true';
          qnxToggle.setAttribute('aria-pressed', String(next));
          if (qnxLabel) qnxLabel.textContent = next ? 'QNX 8.0' : 'MCU Bare';
          const detail = document.getElementById('qnx-popover-detail');
          if (detail) {
            detail.textContent = next
              ? 'Profile: QNX SDP 8.0 (SCHED_FIFO · 1000 Hz · 0 missed frames).'
              : 'Profile: Bare-Metal ARM Cortex-M4F (#![no_std] · 38.25 KB RAM · 0 B heap).';
          }
          qnxPopover.classList.remove('hidden');
          clearTimeout(window.__qnxTimer);
          window.__qnxTimer = setTimeout(() => qnxPopover.classList.add('hidden'), 3600);
        });
        document.addEventListener('click', (e) => {
          if (!qnxToggle.contains(e.target) && !qnxPopover.contains(e.target)) qnxPopover.classList.add('hidden');
        });
      }
    }

    const footer = document.getElementById('site-footer');
    if (footer) {
      footer.innerHTML = `
        <footer class="border-t border-[#E5E7EB] bg-[#F3F4F6] pt-8 pb-28">
          <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-5">
            <a href="/" aria-label="Wavestack Home"><img src="/assets/wavestack-logo.png" alt="Wavestack" class="h-7 w-auto" /></a>
            <div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#5A6572]">
              <a href="/" class="hover:text-[#0F171A]">Home</a>
              <a href="/testing" class="hover:text-[#0F171A] font-semibold text-[#0F171A]">Testing Hub</a>
              <a href="https://github.com/jay-123-oss" target="_blank" rel="noopener noreferrer" class="hover:text-[#0F171A]">GitHub</a>
              <a href="https://www.youtube.com/watch?v=2bQYYuYMOuo&t=11s" target="_blank" rel="noopener noreferrer" class="hover:text-[#0F171A]">YouTube</a>
              <a href="/privacy" class="hover:text-[#0F171A]">Privacy</a>
            </div>
            <p class="text-xs text-[#5A6572] font-mono">© 2026 Wavestack · <span class="text-[#3E8E0B] font-semibold">#![no_std]</span></p>
          </div>
        </footer>`;
    }
  }

  // ---- Testing Hub Page Renderer (/testing) ----
  function renderTestingHub(rootEl) {
    const filters = [
      { key: 'all', label: 'All (5)' },
      { key: 'rtos', label: 'RTOS' },
      { key: 'simulation', label: 'Simulation' },
      { key: 'stress', label: 'Stress Test' },
      { key: 'speed', label: 'Speed Limits' },
      { key: 'embedded', label: 'Embedded' },
    ];

    rootEl.innerHTML = `
      <section class="pt-8 pb-16 sm:pt-12">
        <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <!-- Breadcrumb -->
          <div class="mb-6">
            <a href="/" class="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E7EB] px-4 py-1.5 text-xs font-semibold text-[#0F171A] hover:border-[#5BC018] transition-colors">
              ← Back to Homepage
            </a>
          </div>

          <!-- Hero Header -->
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span class="section-kicker mb-3.5"><span class="h-2 w-2 rounded-full bg-[#5BC018] pulse-lime"></span>Verification Hub</span>
              <h1 class="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.06] text-[#0F171A]">
                Testing &amp; <span class="font-light text-[#6B7280]">Verification Matrix</span>
              </h1>
              <p class="mt-3 text-[0.98rem] text-[#5A6572] max-w-[680px] leading-relaxed">
                Deterministic <span class="hl-dark">#![no_std]</span> Rust validation across <strong class="text-[#0F171A]">QNX 8.0 RTOS</strong>, live <strong class="text-[#0F171A]">PX4 + Gazebo Harmonic</strong> physics, injected fault stress conditions, progressive speed ceilings, and bare-metal ARM Cortex-M4F footprints.
              </p>
            </div>
            <div class="accent-callout px-4 py-3 text-xs text-[#374151] max-w-[360px]">
              <strong class="text-[#0F171A]">Zero fabricated PASS badges.</strong> Failed stress runs, borderline grazes, and physical LiDAR limits are reported honestly.
            </div>
          </div>

          <!-- Top KPI Strip -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-9">
            ${heroMetricCard({ label: 'Runtime Heap', value: '0 bytes', sub: 'strict zero-heap verified', tone: 'lime' })}
            ${heroMetricCard({ label: 'Core Latency', value: '~0.807 µs', sub: 'QNX 8.0 p50 · CPU-only', tone: 'white' })}
            ${heroMetricCard({ label: 'Loop Frequency', value: '1000 Hz', sub: '0 missed frames (QNX)', tone: 'white' })}
            ${heroMetricCard({ label: 'Live ENV 4 Collisions', value: '0', sub: 'clean 3 & 5 m/s PASS', tone: 'dark' })}
          </div>

          <!-- Filter Pills -->
          <div class="flex items-center gap-2 overflow-x-auto pb-2 mb-6" role="tablist" aria-label="Filter test reports">
            ${filters
              .map(
                (f, i) => `<button type="button" data-filter="${f.key}" class="test-tab ${i === 0 ? 'is-active' : ''}">${esc(f.label)}</button>`
              )
              .join('')}
          </div>

          <!-- 5 Dedicated Test Cards Grid -->
          <div id="hub-cards-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-12">
            ${TESTS.map(renderTestCard).join('')}
          </div>

          <!-- Real Visual Evidence Gallery -->
          <div class="mb-12">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 class="font-display text-xl sm:text-2xl font-semibold text-[#0F171A]">3D Digital Twin &amp; Telemetry Snapshots</h2>
                <p class="text-xs text-[#5A6572] mt-0.5">Actual multi-view renders &amp; telemetry captures from the Robotics repository. Click any frame to zoom.</p>
              </div>
              <span class="hl-lime px-3 py-1">REAL ARTIFACTS</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              ${mediaFigure('/assets/testing/sim_blast_wall.jpg', 'Scenario 1: Concrete Blast Wall (8.0 m/s)', 'C-ABI override (+4.5 m/s climb vault) · 2.84 µs cycle', 'BLAST WALL')}
              ${mediaFigure('/assets/testing/sim_thin_wire.jpg', 'Scenario 2: 2 cm High-Voltage Wire Snag', '45° bank lateral slalom S-curve · 2.87 µs cycle', 'WIRE SLALOM')}
              ${mediaFigure('/assets/testing/sim_vortex_clamp.jpg', 'Scenario 3: Downdraft Vortex & Altitude Clamp', '1.85 m AGL floor margin · 2.85 µs cycle', 'ALTITUDE CLAMP')}
            </div>
          </div>

          <!-- Compact Repo Artifacts Archive Strip -->
          <div class="bento-card p-6 sm:p-7">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 class="font-display text-xl font-semibold text-[#0F171A]">Repository Test Artifacts &amp; Watchdog Checks</h2>
                <p class="text-xs text-[#5A6572] mt-1">8/8 <code class="font-mono text-[#0F171A]">watchdog_tests.rs</code> cases + 10 saved report files in repository.</p>
              </div>
              <span class="hl-lime px-3 py-1">131+ automated tests</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-5">
              ${REPO_ARCHIVE.watchdog
                .map(
                  (w) => `<div class="test-check-pill"><span class="h-5 w-5 rounded-full bg-[#C4F15B] text-[#0F171A] flex items-center justify-center text-[11px] font-bold shrink-0">✓</span><span class="break-all">${esc(w)}</span></div>`
                )
                .join('')}
            </div>

            <div class="pt-4 border-t border-[#ECEFF2] flex flex-wrap gap-2">
              ${REPO_ARCHIVE.reports
                .map(
                  (r) => `<span class="rounded-full bg-[#F3F4F6] border border-[#E5E7EB] px-3 py-1 font-mono text-[0.68rem] text-[#0F171A]">${esc(r)}</span>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>`;

    // Wire Filter Pills
    const buttons = rootEl.querySelectorAll('[data-filter]');
    const cards = rootEl.querySelectorAll('.test-hub-card');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-filter');
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((c) => {
          const show = key === 'all' || c.getAttribute('data-category') === key;
          c.classList.toggle('hidden', !show);
        });
      });
    });
  }

  // ---- Specific Detail Body Sections ----
  function renderCustomBody(t) {
    if (t.slug === 'qnx-rtos') {
      return `
        <div class="bento-card overflow-hidden">
          <div class="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between gap-2">
            <h2 class="font-display text-lg sm:text-xl font-semibold text-[#0F171A]">QNX 8.0 Sub-Tests Matrix</h2>
            <span class="hl-lime px-3 py-1">4 / 4 PASS</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[600px]">
              <thead><tr class="bg-[#F8F9FA] border-b border-[#E5E7EB] text-[0.7rem] font-mono uppercase tracking-wider text-[#5A6572]">
                <th class="py-3 px-6">Binary / Node</th><th class="py-3 px-6">Verification Scope</th><th class="py-3 px-6">Measured Result</th><th class="py-3 px-6">Status</th>
              </tr></thead>
              <tbody class="divide-y divide-[#ECEFF2] text-sm">
                ${t.subTests
                  .map(
                    (s) => `<tr class="compare-row">
                    <td class="py-3.5 px-6 font-mono font-semibold text-[#0F171A]">${esc(s.name)}</td>
                    <td class="py-3.5 px-6 text-[#5A6572]">${esc(s.scope)}</td>
                    <td class="py-3.5 px-6 font-mono font-semibold text-[#0F171A]">${esc(s.result)}</td>
                    <td class="py-3.5 px-6">${statusBadge(s.status, s.tone)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="bento-card p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div class="flex items-center gap-2.5">
              <span class="hl-lime">DEMO VIDEO</span>
              <h2 class="font-display text-lg font-semibold text-[#0F171A]">QNX 8.0 Flight &amp; Reflex Demo</h2>
            </div>
            <a href="${esc(t.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="font-mono text-xs font-semibold text-[#3E8E0B] hover:underline">Open on YouTube ↗</a>
          </div>
          <div class="video-frame">
            <iframe src="${esc(t.youtubeEmbed)}" title="Wavestack QNX 8.0 Flight Demo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          ${mediaFigure('/assets/testing/px4_vs_wavestack.png', 'PX4 Flight Log Replay vs. Wave-Core (48-Beam)', 'Top: 2.5 m trigger windows · Mid: vx/vz reflex commands · Bottom: log latency histogram (p50 = 2.80 µs, p99 = 5.80 µs)', 'REAL PLOT')}
          ${mediaFigure('/assets/testing/latency_cdf.png', 'Control-Loop Latency CDF (Log Scale)', 'Wave-Stack (med 123.0 µs full loop) vs. Reactive (189.9 µs) vs. Conventional (561.9 µs) across identical replay runs', 'CDF BENCHMARK')}
        </div>

        <div class="bento-card overflow-hidden">
          <div class="px-6 py-4 border-b border-[#E5E7EB]">
            <h2 class="font-display text-lg font-semibold text-[#0F171A]">1M-Iteration Control-Loop Micro-Benchmark</h2>
            <p class="text-xs text-[#5A6572] mt-0.5">Identical machine &amp; method · source: <code class="font-mono">results/latency_native_replay.md</code></p>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[660px]">
              <thead><tr class="bg-[#F8F9FA] border-b border-[#E5E7EB] text-[0.7rem] font-mono uppercase tracking-wider text-[#5A6572]">
                <th class="py-3 px-6">Evaluation Target</th><th class="py-3 px-4">p50</th><th class="py-3 px-4">p99</th><th class="py-3 px-4">Max</th><th class="py-3 px-6">Calls &gt; 1000 µs</th>
              </tr></thead>
              <tbody class="divide-y divide-[#ECEFF2] text-sm font-mono">
                ${t.baselineBench
                  .map(
                    (b, idx) => `<tr class="compare-row ${idx === 0 ? 'bg-[#F4FBE4]/45' : ''}">
                    <td class="py-3 px-6 font-sans font-semibold text-[#0F171A]">${esc(b.target)}</td>
                    <td class="py-3 px-4 font-bold text-[#0F171A]">${esc(b.p50)}</td>
                    <td class="py-3 px-4 text-[#374151]">${esc(b.p99)}</td>
                    <td class="py-3 px-4 text-[#374151]">${esc(b.max)}</td>
                    <td class="py-3 px-6 ${idx === 3 ? 'text-[#991B1B] font-bold' : 'text-[#3E8E0B] font-bold'}">${esc(b.gt1ms)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>`;
    }

    if (t.slug === 'px4-gazebo-env4') {
      const c = t.cleanCsvStats;
      const maxMode = Math.max(...c.modes.map((m) => m.count));
      return `
        <div class="bento-card p-6 sm:p-7">
          <h2 class="font-display text-xl font-semibold text-[#0F171A] mb-4">ENV 4 Tactical Course Zones</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${t.zones
              .map(
                (z) => `<div class="rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] p-4">
                <div class="flex items-center gap-2 mb-1.5">
                  <span class="hl-dark text-[0.68rem] px-2 py-0.5">${esc(z.id)}</span>
                  <span class="font-display font-semibold text-[#0F171A]">${esc(z.name)}</span>
                </div>
                <p class="font-mono text-xs text-[#3E8E0B] font-semibold">${esc(z.spec)}</p>
                <p class="text-xs text-[#5A6572] mt-1.5 leading-relaxed">${esc(z.behavior)}</p>
              </div>`
              )
              .join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7 bento-card p-6 sm:p-7">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 class="font-display text-lg sm:text-xl font-semibold text-[#0F171A]">Clean Run Telemetry (<code class="font-mono text-sm">env4_auto_3mps_clean.csv</code>)</h2>
              <span class="hl-lime px-3 py-1">0 COLLISIONS</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              <div class="rounded-xl bg-[#F6F7F9] p-3"><div class="font-mono text-[0.64rem] text-[#5A6572] uppercase">Takeoff (&lt;1.2 m)</div><div class="font-mono text-sm font-bold text-[#3E8E0B] mt-0.5">0 / ${c.takeoffCount} False</div></div>
              <div class="rounded-xl bg-[#F6F7F9] p-3"><div class="font-mono text-[0.64rem] text-[#5A6572] uppercase">ESC Min Z</div><div class="font-mono text-sm font-bold text-[#0F171A] mt-0.5">${esc(c.escMinZ)}</div></div>
              <div class="rounded-xl bg-[#F6F7F9] p-3"><div class="font-mono text-[0.64rem] text-[#5A6572] uppercase">Peak Vault Z</div><div class="font-mono text-sm font-bold text-[#0F171A] mt-0.5">${esc(c.escMaxZ)}</div></div>
              <div class="rounded-xl bg-[#F6F7F9] p-3"><div class="font-mono text-[0.64rem] text-[#5A6572] uppercase">Avg Latency</div><div class="font-mono text-sm font-bold text-[#0F171A] mt-0.5">${esc(c.avgLat)}</div></div>
              <div class="rounded-xl bg-[#F6F7F9] p-3"><div class="font-mono text-[0.64rem] text-[#5A6572] uppercase">Max Latency</div><div class="font-mono text-sm font-bold text-[#0F171A] mt-0.5">${esc(c.maxLat)}</div></div>
              <div class="rounded-xl bg-[#F6F7F9] p-3"><div class="font-mono text-[0.64rem] text-[#5A6572] uppercase">Logged Distance</div><div class="font-mono text-sm font-bold text-[#0F171A] mt-0.5">${esc(c.maxX)}</div></div>
            </div>
            <p class="font-mono text-[0.72rem] text-[#3E8E0B] bg-[#F4FBE4] border border-[#DDF49D] rounded-xl px-3.5 py-2.5">
              First overpass_cleared = true → ${esc(c.firstOverpassLatch)}
            </p>
          </div>

          <div class="lg:col-span-5 bento-card p-6 sm:p-7">
            <h2 class="font-display text-lg font-semibold text-[#0F171A] mb-4">Reflex Mode Distribution (${c.rows} samples)</h2>
            <div class="space-y-3">
              ${c.modes
                .map(
                  (m) => `<div>
                  <div class="flex justify-between font-mono text-[0.72rem] mb-1">
                    <span class="font-semibold text-[#0F171A]">${esc(m.name)}</span>
                    <span class="text-[#5A6572]">${m.count} (${Math.round((m.count / c.rows) * 100)}%)</span>
                  </div>
                  <div class="h-2.5 rounded-full bg-[#ECEFF2] overflow-hidden">
                    <div class="h-full rounded-full ${m.name === 'VERTICAL_ESCAPE' || m.name === 'OVERPASS_CLEARED' ? 'bg-[#5BC018]' : 'bg-[#0F171A]'}" style="width:${Math.max(4, Math.round((m.count / maxMode) * 100))}%"></div>
                  </div>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- Real Embedded HIL Demo Video + 3D Digital Twin Stills -->
        <div class="bento-card p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div class="flex items-center gap-2.5 flex-wrap">
              <span class="hl-lime">HIL VIDEO CLIP</span>
              <h2 class="font-display text-lg font-semibold text-[#0F171A]">3D HIL Replay Demo (<code class="font-mono text-sm">hil_investor_grade_demo.mp4</code>)</h2>
            </div>
            <span class="rounded-full bg-[#FEF3C7] text-[#92400E] font-mono text-[0.66rem] font-bold px-2.5 py-0.5">ENV 4 60s OBS CAPTURE PENDING</span>
          </div>
          <div class="rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#0F171A]">
            <video controls preload="metadata" poster="/assets/testing/sim_blast_wall.jpg" class="w-full h-auto block max-h-[540px]">
              <source src="/assets/testing/hil_demo.mp4" type="video/mp4" />
              Your browser does not support HTML5 video.
            </video>
          </div>
          <p class="text-xs text-[#5A6572] mt-2.5">Real 2.84 MB MP4 recording from <code class="font-mono">recordings/hil_investor_grade_demo.mp4</code>. Side-by-side 60-second Gazebo Harmonic ENV 4 OBS capture will be added here once recorded.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${mediaFigure('/assets/testing/sim_blast_wall.jpg', 'Concrete Blast Wall Ingress', 'Multi-view digital twin with pilot FPV & ortho clearance profile', 'Z2 VAULT')}
          ${mediaFigure('/assets/testing/sim_thin_wire.jpg', 'Thin Wire & Slalom Bank', '45° banked lateral evasion vectoring around tight poles/wires', 'Z1 SLALOM')}
          ${mediaFigure('/assets/testing/arena_trajectories_2d.png', '2D Arena Avoidance Trajectories (S1–S5)', 'Head-on wall, 8-pole slalom, 2.0 m gate, pop-up evasion & patrol', 'TRAJECTORIES')}
        </div>`;
    }

    if (t.slug === 'stress-noise-dropout') {
      return `
        <div class="bento-card overflow-hidden">
          <div class="px-6 py-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-display text-xl font-semibold text-[#0F171A]">Suite A — Injected Fault Comparison Table</h2>
              <p class="text-xs text-[#5A6572] mt-0.5">Exact geometric-SDF checks from <code class="font-mono">artifacts/env4_suite/results.json</code></p>
            </div>
            <span class="font-mono text-xs text-[#5A6572]">All runs: <strong class="text-[#3E8E0B]">0 B heap</strong></span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[780px]">
              <thead><tr class="bg-[#F8F9FA] border-b border-[#E5E7EB] text-[0.68rem] font-mono uppercase tracking-wider text-[#5A6572]">
                <th class="py-3 px-5">Run ID</th><th class="py-3 px-4">Fault Injected</th><th class="py-3 px-4">Collisions</th><th class="py-3 px-4">Min Clearance</th><th class="py-3 px-4">Avg / Max Lat</th><th class="py-3 px-4">Max X</th><th class="py-3 px-5">Status</th>
              </tr></thead>
              <tbody class="divide-y divide-[#ECEFF2] text-xs sm:text-sm">
                ${t.runs
                  .map(
                    (r) => `<tr class="compare-row ${r.tone === 'pass' ? 'bg-[#F4FBE4]/35' : ''}">
                    <td class="py-3.5 px-5 font-mono font-semibold text-[#0F171A]">${esc(r.name)}<div class="font-sans text-[0.7rem] font-normal text-[#5A6572] mt-0.5">${esc(r.note)}</div></td>
                    <td class="py-3.5 px-4 text-[#374151]">${esc(r.injection)}</td>
                    <td class="py-3.5 px-4 font-mono font-bold ${r.collisions === '0' ? 'text-[#3E8E0B]' : 'text-[#991B1B]'}">${esc(r.collisions)}</td>
                    <td class="py-3.5 px-4 font-mono font-semibold text-[#0F171A]">${esc(r.minDist)}</td>
                    <td class="py-3.5 px-4 font-mono text-[#5A6572]">${esc(r.latAvg)} / ${esc(r.latMax)}</td>
                    <td class="py-3.5 px-4 font-mono text-[#0F171A]">${esc(r.maxX)}</td>
                    <td class="py-3.5 px-5">${statusBadge(r.status, r.tone)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          ${mediaFigure('/assets/testing/failure_heatmap.png', 'Failure Rate Heatmap by Obstacle Tier', 'Honest matrix: trees_sparse 0.5%, trees_medium 3.8%, trees_dense 11.1%, plus physical limits on sub-pixel wires', 'HONEST DATA')}
          ${mediaFigure('/assets/testing/success_rate.png', 'Success Rate Under Stress (95% Wilson CI)', 'Compares conventional, reactive, and wave_stack across noise, wind gusts, IMU bias, comms loss, and CPU load', 'STRESS CI')}
        </div>

        <div class="accent-callout p-6">
          <div class="font-mono text-[0.72rem] font-bold uppercase tracking-wider text-[#3E8E0B] mb-1.5">Honest Engineering Note — SensorWatchdog3D</div>
          <p class="text-sm text-[#374151] leading-relaxed">
            Across every injected fault — including <strong class="text-[#0F171A]">10% Gaussian range noise + spikes</strong>, <strong class="text-[#0F171A]">20% extreme corruption</strong>, and <strong class="text-[#0F171A]">100 ms packet dropouts</strong> — <code class="font-mono text-xs text-[#0F171A]">SensorWatchdog3D</code> held dynamic heap at <span class="hl-lime">0 bytes</span>, blocked NaN/Inf propagation, and prevented catastrophic crashes or controller panics.
          </p>
        </div>`;
    }

    if (t.slug === 'speed-sweep') {
      // Inline crisp SVG stopping distance curve vs 25m LiDAR line
      const a = 6.0; // approx braking m/s^2 for visual curve illustrating d ≈ 24-29m @ 18-20 m/s
      const tLag = 0.08;
      const margin = 1.0;
      const pts = t.speeds.map((s) => {
        const dStop = (s.speed * s.speed) / (2 * a) + s.speed * tLag + margin;
        return { v: s.speed, d: Math.min(38, dStop) };
      });
      const W = 680, H = 220, padL = 48, padR = 24, padT = 22, padB = 34;
      const xOf = (v) => padL + ((v - 1) / 19) * (W - padL - padR);
      const yOf = (d) => H - padB - (d / 38) * (H - padT - padB);
      const poly = pts.map((p) => `${xOf(p.v).toFixed(1)},${yOf(p.d).toFixed(1)}`).join(' ');
      const lidarY = yOf(25).toFixed(1);

      return `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-5 bento-card p-6 flex flex-col justify-between bg-[#0F171A] border-[#1F2933] text-white">
            <div>
              <span class="hl-lime text-[0.68rem] mb-3">KINEMATIC LIMIT</span>
              <h2 class="font-display text-xl font-semibold text-white mb-3">Stopping-Distance Physics</h2>
              <div class="rounded-2xl bg-white/10 border border-white/15 px-4 py-5 text-center font-mono text-base sm:text-lg text-[#C4F15B] my-4">
                d<sub>stop</sub> = v<sup>2</sup> / (2a) + v · t<sub>lag</sub> + margin
              </div>
              <p class="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                At <strong class="text-white">18–20 m/s</strong>, the physical stopping distance (<span class="font-mono text-[#C4F15B]">d ≈ 24–29 m</span>) exceeds the <strong class="text-white">25 m simulated LiDAR horizon</strong>. The bottleneck is sensor physics, not Wave-Core (<span class="font-mono text-[#C4F15B]">~9–11 µs</span>).
              </p>
            </div>
            <div class="mt-4 pt-3 border-t border-white/10 font-mono text-[0.7rem] text-[#9CA3AF]">
              ENV 4 Zone 1 row spacing: 3.5 m · Clear gap: 1.7–2.1 m
            </div>
          </div>

          <div class="lg:col-span-7 bento-card p-6">
            <div class="flex items-center justify-between gap-2 mb-3">
              <h2 class="font-display text-lg font-semibold text-[#0F171A]">Illustrative Stopping Distance vs. 25 m LiDAR Horizon</h2>
              <span class="font-mono text-[0.68rem] text-[#5A6572]">a≈6 m/s²</span>
            </div>
            <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto" role="img" aria-label="Stopping distance curve vs 25m LiDAR range">
              <line x1="${padL}" y1="${lidarY}" x2="${W - padR}" y2="${lidarY}" stroke="#EF4444" stroke-width="2" stroke-dasharray="6 5" />
              <text x="${padL + 6}" y="${Number(lidarY) - 6}" fill="#991B1B" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700">25 m LiDAR Max Range</text>
              <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#CBD5E1" stroke-width="1.5" />
              <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#CBD5E1" stroke-width="1.5" />
              <polyline fill="none" stroke="#5BC018" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />
              ${pts
                .map((p, idx) => {
                  const st = t.speeds[idx].tone;
                  const fill = st === 'pass' ? '#C4F15B' : st === 'borderline' ? '#F59E0B' : '#0F171A';
                  return `<circle cx="${xOf(p.v).toFixed(1)}" cy="${yOf(p.d).toFixed(1)}" r="5" fill="${fill}" stroke="#0F171A" stroke-width="1.5" />
                  <text x="${xOf(p.v).toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="#5A6572" font-family="JetBrains Mono, monospace" font-size="10">${p.v}</text>`;
                })
                .join('')}
              <text x="${W / 2}" y="${H - 1}" text-anchor="middle" fill="#0F171A" font-family="Inter, sans-serif" font-size="10" font-weight="600">Target Speed (m/s)</text>
              <text x="14" y="${H / 2}" transform="rotate(-90 14 ${H / 2})" text-anchor="middle" fill="#5A6572" font-family="Inter, sans-serif" font-size="10">d_stop (m)</text>
            </svg>
          </div>
        </div>

        <div class="bento-card overflow-hidden">
          <div class="px-6 py-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-display text-xl font-semibold text-[#0F171A]">Suite B — Full Progressive Speed Table (1 → 20 m/s)</h2>
              <p class="text-xs text-[#5A6572] mt-0.5">Exact values from <code class="font-mono">artifacts/env4_suite/results.json</code></p>
            </div>
            <span class="font-mono text-xs text-[#5A6572]">9 speeds tested · <strong class="text-[#3E8E0B]">0 B heap</strong></span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[760px]">
              <thead><tr class="bg-[#F8F9FA] border-b border-[#E5E7EB] text-[0.68rem] font-mono uppercase tracking-wider text-[#5A6572]">
                <th class="py-3 px-5">Speed</th><th class="py-3 px-4">Collisions</th><th class="py-3 px-4">Min Clear</th><th class="py-3 px-4">Max X</th><th class="py-3 px-4">Avg Latency</th><th class="py-3 px-4">Status</th><th class="py-3 px-5">Observation</th>
              </tr></thead>
              <tbody class="divide-y divide-[#ECEFF2] text-xs sm:text-sm">
                ${t.speeds
                  .map(
                    (s) => `<tr class="compare-row ${s.tone === 'pass' ? 'bg-[#F4FBE4]/45' : ''}">
                    <td class="py-3 px-5 font-mono font-bold text-[#0F171A]">${s.speed} m/s</td>
                    <td class="py-3 px-4 font-mono font-bold ${s.collisions === 0 ? 'text-[#3E8E0B]' : 'text-[#991B1B]'}">${s.collisions}</td>
                    <td class="py-3 px-4 font-mono">${s.minDist >= 0 ? '+' : ''}${s.minDist.toFixed(3)} m</td>
                    <td class="py-3 px-4 font-mono">${s.maxX.toFixed(2)} m</td>
                    <td class="py-3 px-4 font-mono text-[#5A6572]">${s.latAvg.toFixed(2)} µs</td>
                    <td class="py-3 px-4">${statusBadge(s.status, s.tone)}</td>
                    <td class="py-3 px-5 text-xs text-[#5A6572]">${esc(s.note)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          ${mediaFigure('/assets/testing/speed_sweep_curve.png', 'Scenario S6: Open-Forest Speed Sweep (1–5 m/s)', '100% success across 15 seeded runs (3 seeds × 5 speeds) with 0.708–5.015 m min clearance', 'S6 SWEEP')}
          ${mediaFigure('/assets/testing/arena_trajectories_2d.png', '40 m × 40 m Multi-Scenario Flight Paths', 'Clean obstacle deflection paths across S1–S5 at 3.0–3.6 m/s cruise speeds', 'PATH GEOMETRY')}
        </div>`;
    }

    if (t.slug === 'embedded-abi') {
      return `
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7 bento-card p-6 sm:p-7">
            <div class="flex items-center justify-between gap-2 mb-4">
              <h2 class="font-display text-lg sm:text-xl font-semibold text-[#0F171A]">Static RAM Footprint Audit</h2>
              <span class="hl-lime px-3 py-1">38.25 KB TOTAL</span>
            </div>
            <div class="space-y-3.5">
              ${t.memoryBreakdown
                .map(
                  (m) => `<div>
                  <div class="flex justify-between font-mono text-xs mb-1">
                    <span class="font-semibold text-[#0F171A]">${esc(m.name)}</span>
                    <span class="text-[#5A6572]">${esc(m.kb)} (${esc(m.bytes)})</span>
                  </div>
                  <div class="h-2.5 rounded-full bg-[#ECEFF2] overflow-hidden">
                    <div class="h-full rounded-full bg-[#5BC018]" style="width:${Math.max(3, m.pct)}%"></div>
                  </div>
                  <div class="text-[0.72rem] text-[#5A6572] mt-1">${esc(m.purpose)}</div>
                </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="lg:col-span-5 bento-card p-6 sm:p-7">
            <h2 class="font-display text-lg font-semibold text-[#0F171A] mb-4">Standalone <code class="font-mono text-sm">wave_bridge --self-test</code></h2>
            <div class="space-y-2.5">
              ${t.selfTestSummary
                .map(
                  (r) => `<div class="flex items-center justify-between gap-3 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB] px-3.5 py-2.5 text-xs">
                  <span class="text-[#5A6572]">${esc(r.k)}</span>
                  <span class="font-mono font-bold text-[#0F171A] text-right">${esc(r.v)}</span>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div class="bento-card overflow-hidden">
            <div class="px-6 py-4 border-b border-[#E5E7EB]">
              <h2 class="font-display text-lg font-semibold text-[#0F171A]">MCU RAM Fitment (<code class="font-mono text-sm">thumbv7em-none-eabihf</code>)</h2>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead><tr class="bg-[#F8F9FA] border-b border-[#E5E7EB] text-[0.68rem] font-mono uppercase text-[#5A6572]">
                  <th class="py-2.5 px-5">Chipset</th><th class="py-2.5 px-4">Total RAM</th><th class="py-2.5 px-5">Free Headroom</th>
                </tr></thead>
                <tbody class="divide-y divide-[#ECEFF2] text-xs font-mono">
                  ${t.mcuFitment
                    .map(
                      (c) => `<tr class="compare-row">
                      <td class="py-3 px-5 font-sans font-semibold text-[#0F171A]">${esc(c.chip)}</td>
                      <td class="py-3 px-4">${esc(c.ram)}</td>
                      <td class="py-3 px-5 text-[#3E8E0B] font-bold">${esc(c.free)}</td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="code-shell p-5 sm:p-6">
            <div class="flex items-center justify-between mb-3">
              <span class="font-mono text-xs font-bold text-[#C4F15B]">include/wave_core.h — C99 Action Enums</span>
              <span class="font-mono text-[0.68rem] text-[#9CA3AF]">MIT / Apache-2.0</span>
            </div>
            <pre class="code-pre p-0 text-[0.76rem]"><code>${t.abiEnums
              .map(
                (e) => `<span class="tok-pp">#define</span> <span class="tok-key">${esc(e.name)}</span> <span class="tok-num">${esc(e.code)}</span> <span class="tok-cm">/* ${esc(e.desc)} */</span>`
              )
              .join('\n')}</code></pre>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${mediaFigure('/assets/testing/sim_vortex_clamp.jpg', 'C-ABI Live Telemetry — Downdraft Clamp (2.85 µs)', 'Zero-heap wave_core.h arbiter holding 1.85 m AGL floor margin in digital twin', 'C-ABI PROOF')}
          ${mediaFigure('/assets/testing/px4_vs_wavestack.png', '48-Beam Step Latency Histogram (Zero Heap)', 'p50 = 2.80 µs · p95 = 5.10 µs · p99 = 5.80 µs inside 1000 µs (1 kHz) budget', 'LATENCY AUDIT')}
        </div>`;
    }
    return '';
  }

  // ---- Detail Page Renderer (TestDetailLayout) ----
  function renderTestDetail(rootEl, slug) {
    const idx = TESTS.findIndex((x) => x.slug === slug);
    const t = TESTS[idx];
    if (!t) {
      rootEl.innerHTML = `<div class="mx-auto max-w-[900px] px-4 py-16 text-center"><h1 class="font-display text-3xl font-bold mb-4">Report Not Found</h1><a href="/testing" class="cta-pill-dark">← Back to Testing Hub</a></div>`;
      return;
    }
    const prev = idx > 0 ? TESTS[idx - 1] : null;
    const next = idx < TESTS.length - 1 ? TESTS[idx + 1] : null;

    rootEl.innerHTML = `
      <section class="pt-7 pb-14 sm:pt-10">
        <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 space-y-6">
          <!-- Breadcrumb -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <a href="/testing" class="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#0F171A] hover:border-[#5BC018] transition-colors">
              ← Back to Testing Hub
            </a>
            <span class="font-mono text-xs text-[#5A6572]">/testing / <strong class="text-[#0F171A]">${esc(t.slug)}</strong></span>
          </div>

          <!-- Header -->
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div class="flex items-center gap-2.5 mb-3 flex-wrap">
                <span class="section-kicker">${esc(t.category)} · Report 0${t.order} / 05</span>
                ${statusBadge(t.status, t.statusTone)}
              </div>
              <h1 class="font-display text-3xl sm:text-4xl lg:text-[2.7rem] font-semibold tracking-tight leading-[1.08] text-[#0F171A]">
                ${esc(t.title)}
              </h1>
              <p class="font-mono text-xs sm:text-sm text-[#5A6572] mt-2">${esc(t.environment)}</p>
            </div>
          </div>

          <!-- Key Metrics Strip -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            ${t.heroMetrics.map(heroMetricCard).join('')}
          </div>

          <!-- What Was Tested & Setup -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-7 bento-card p-6 sm:p-7">
              <h2 class="font-display text-lg sm:text-xl font-semibold text-[#0F171A] mb-3.5">What Was Tested</h2>
              <ul class="space-y-2.5 text-sm text-[#374151] leading-relaxed">
                ${t.whatTested
                  .map(
                    (w) => `<li class="flex items-start gap-2.5"><span class="h-5 w-5 rounded-full bg-[#C4F15B] text-[#0F171A] flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">✓</span><span>${esc(w)}</span></li>`
                  )
                  .join('')}
              </ul>
            </div>
            <div class="lg:col-span-5 bento-card p-6 sm:p-7">
              <h2 class="font-display text-lg sm:text-xl font-semibold text-[#0F171A] mb-3.5">Testbed Setup</h2>
              <div class="divide-y divide-[#ECEFF2] text-xs sm:text-sm">
                ${t.setupRows
                  .map(
                    (s) => `<div class="py-2.5 flex flex-col gap-0.5"><span class="font-mono text-[0.68rem] uppercase text-[#5A6572]">${esc(s.k)}</span><span class="font-medium text-[#0F171A] break-words">${esc(s.v)}</span></div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <!-- Custom Results / Tables / Charts -->
          ${renderCustomBody(t)}

          <!-- Engineering Takeaways & Honest Limitations -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div class="bento-card p-6 sm:p-7 border-[#C4F15B] ring-1 ring-[#C4F15B]/45">
              <span class="hl-lime text-[0.68rem] mb-3">ENGINEERING TAKEAWAYS</span>
              <ul class="space-y-2.5 text-sm text-[#374151] leading-relaxed">
                ${t.takeaways.map((x) => `<li class="flex items-start gap-2.5"><span class="text-[#5BC018] font-bold mt-0.5">→</span><span>${esc(x)}</span></li>`).join('')}
              </ul>
            </div>
            <div class="bento-card p-6 sm:p-7 bg-[#FAFBFC]">
              <span class="inline-flex rounded-full bg-[#F3F4F6] border border-[#D1D5DB] text-[#374151] font-mono text-[0.68rem] font-bold px-2.5 py-1 mb-3">HONEST LIMITATIONS</span>
              <ul class="space-y-2.5 text-sm text-[#5A6572] leading-relaxed">
                ${t.limitations.map((x) => `<li class="flex items-start gap-2.5"><span class="text-[#6B7280] font-bold mt-0.5">!</span><span>${esc(x)}</span></li>`).join('')}
              </ul>
            </div>
          </div>

          <!-- Prev / Next Test Navigation -->
          <div class="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${
              prev
                ? `<a href="${esc(prev.href)}" class="bento-card p-5 flex items-center justify-between gap-3 group"><div><div class="font-mono text-[0.68rem] text-[#5A6572]">← PREVIOUS TEST</div><div class="font-display font-semibold text-[#0F171A] group-hover:text-[#3E8E0B]">${esc(prev.shortTitle)}</div></div></a>`
                : `<a href="/testing" class="bento-card p-5 flex items-center justify-between gap-3 group"><div><div class="font-mono text-[0.68rem] text-[#5A6572]">← OVERVIEW</div><div class="font-display font-semibold text-[#0F171A] group-hover:text-[#3E8E0B]">Testing &amp; Verification Hub</div></div></a>`
            }
            ${
              next
                ? `<a href="${esc(next.href)}" class="bento-card p-5 flex items-center justify-end text-right gap-3 group"><div><div class="font-mono text-[0.68rem] text-[#5A6572]">NEXT TEST →</div><div class="font-display font-semibold text-[#0F171A] group-hover:text-[#3E8E0B]">${esc(next.shortTitle)}</div></div></a>`
                : `<a href="/testing" class="bento-card p-5 flex items-center justify-end text-right gap-3 group"><div><div class="font-mono text-[0.68rem] text-[#5A6572]">ALL REPORTS →</div><div class="font-display font-semibold text-[#0F171A] group-hover:text-[#3E8E0B]">Back to Testing Hub</div></div></a>`
            }
          </div>
        </div>
      </section>`;
  }

  // ---- Auto-Mount on Load ----
  document.addEventListener('DOMContentLoaded', () => {
    renderChrome();
    const hubRoot = document.getElementById('testing-hub-root');
    if (hubRoot) renderTestingHub(hubRoot);
    const detailRoot = document.getElementById('test-detail-root');
    if (detailRoot) renderTestDetail(detailRoot, detailRoot.getAttribute('data-slug'));
    wireLightbox();
  });
})();
