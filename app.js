// Wavestack Interactive UI Controller
(function () {
  'use strict';

  // ---- CONFIG: Live Formspree endpoint & real founder contact ----
  const FORM_ENDPOINT = 'https://formspree.io/f/mljnagev';
  const CONTACT_EMAIL = 'jaydeepprajapati30941@gmail.com';

  // ---- 1. Mobile Navigation Drawer ----
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  function toggleDrawer(forceClose) {
    if (!menuBtn || !mobileDrawer) return;
    const open = forceClose === true ? false : !mobileDrawer.classList.contains('is-open');
    mobileDrawer.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', open);
      iconClose.classList.toggle('hidden', !open);
    }
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => toggleDrawer());
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(true));
    });
  }

  // ---- 2. Scroll-Spy Active Pill in Fixed Bottom Navbar ----
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const sections = navLinks
    .map((l) => document.getElementById(l.getAttribute('data-section')))
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const active = link.getAttribute('data-section') === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  if (sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveNav(visible[0].target.id);
      },
      { rootMargin: '-22% 0px -56% 0px', threshold: [0.05, 0.25, 0.5] }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  // ---- 3. Quick Search (Desktop bottom dock + Mobile drawer) ----
  const searchIndex = [
    { label: 'Deterministic Reflex Engine', meta: 'Hero · 0.807 µs', target: '#engine' },
    { label: 'Micro & Nano UAVs (60–100 mm)', meta: 'Use Cases', target: '#use-cases' },
    { label: 'Swarm Drones (80–90% lower cost)', meta: 'Use Cases', target: '#use-cases' },
    { label: 'Defense & Tactical Micro-UAVs', meta: 'Use Cases', target: '#use-cases' },
    { label: 'Standard AI vs Wavestack Table', meta: 'Compare', target: '#compare' },
    { label: 'QNX 8.0 Flight Demo Video', meta: 'YouTube Demo', target: '#status' },
    { label: 'Testbed & Benchmark Methodology', meta: 'Status · 0 B / 0.807 µs', target: '#status' },
    { label: 'Testing Suite (131+ Tests)', meta: 'Testing · PX4 Replay & Watchdog', target: '#testing' },
    { label: 'PX4 .ulg Replay Run 1–3 (14,997 ticks)', meta: 'Testing · p50 2.80 µs', target: '#testing', testTab: 'replay' },
    { label: 'watchdog_tests.rs (8/8 PASS)', meta: 'Testing · Narrow Obstacle', target: '#testing', testTab: 'replay' },
    { label: 'Integration Tests (22 files · 105 tests)', meta: 'Testing · tests/*.rs', target: '#testing', testTab: 'integration' },
    { label: 'Unit Tests, C Smoke & Python Scripts', meta: 'Testing · src/ & benches', target: '#testing', testTab: 'unit' },
    { label: 'Saved Repo Reports (10 files)', meta: 'Testing · BENCHMARK_REPORT.md', target: '#testing', testTab: 'reports' },
    { label: 'Architecture & wave_core.h C-ABI', meta: 'Docs · Rust #![no_std]', target: '#architecture', tab: 'c-abi' },
    { label: 'wave_config.toml', meta: 'Docs · Runtime Config', target: '#architecture', tab: 'config' },
    { label: 'ROS2 / MAVLink Launch', meta: 'Docs · Bridge', target: '#architecture', tab: 'ros2' },
    { label: 'Future Problems (5 Pillars)', meta: 'Size · Power · Cost', target: '#pillars' },
    { label: 'Wavestack Roadmap (Phase 1–3)', meta: 'Roadmap', target: '#roadmap' },
    { label: 'Built By / Founder', meta: 'Team', target: '#team' },
    { label: 'Technical FAQ', meta: 'FAQ', target: '#faq' },
    { label: 'Request SDK / Pilot Form', meta: 'Contact', target: '#sdk' },
  ];

  const searchForm = document.getElementById('nav-search-form');
  const searchInput = document.getElementById('nav-search-input');
  const searchResults = document.getElementById('nav-search-results');

  function jumpToItem(target, tabName, testTabName) {
    if (tabName) activateCodeTab(tabName);
    if (testTabName) activateTestTab(testTabName);
    const el = document.querySelector(target);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toggleDrawer(true);
  }

  function renderSearch(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    const matches = q
      ? searchIndex.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.meta.toLowerCase().includes(q)
        )
      : searchIndex.slice(0, 6);

    searchResults.innerHTML = matches.length
      ? matches
          .map(
            (m) => `
          <button type="button" data-jump="${m.target}" ${m.tab ? `data-tab="${m.tab}"` : ''} ${m.testTab ? `data-test-tab="${m.testTab}"` : ''}
            class="w-full text-left px-4 py-2.5 hover:bg-[#F3F4F6] flex items-center justify-between gap-3 transition-colors border-b border-[#F1F3F5] last:border-b-0">
            <span class="text-sm font-medium text-[#0F171A] truncate">${m.label}</span>
            <span class="text-[11px] font-mono text-[#3E8E0B] font-semibold shrink-0">${m.meta.split('·')[0].trim()}</span>
          </button>`
          )
          .join('')
      : '<div class="px-4 py-3 text-sm text-[#5A6572]">No matching section found.</div>';

    searchResults.classList.add('is-open');
    searchResults.querySelectorAll('button[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        jumpToItem(
          btn.getAttribute('data-jump'),
          btn.getAttribute('data-tab'),
          btn.getAttribute('data-test-tab')
        );
        searchResults.classList.remove('is-open');
        searchInput.blur();
      });
    });
  }

  if (searchInput && searchResults && searchForm) {
    searchInput.addEventListener('focus', () => renderSearch(searchInput.value));
    searchInput.addEventListener('input', () => renderSearch(searchInput.value));
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      renderSearch(searchInput.value);
      const first = searchResults.querySelector('button[data-jump]');
      if (first) first.click();
    });
    document.addEventListener('click', (e) => {
      if (!searchForm.contains(e.target)) searchResults.classList.remove('is-open');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') searchResults.classList.remove('is-open');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
    });
  }

  // Mobile search quick-jump
  const mobileSearchForm = document.getElementById('mobile-search-form');
  const mobileSearchInput = document.getElementById('mobile-search-input');
  if (mobileSearchForm && mobileSearchInput) {
    mobileSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = mobileSearchInput.value.trim().toLowerCase();
      const hit = searchIndex.find(
        (m) => m.label.toLowerCase().includes(q) || m.meta.toLowerCase().includes(q)
      );
      if (hit) jumpToItem(hit.target, hit.tab, hit.testTab);
      else jumpToItem('#compare');
    });
  }

  // ---- 4. QNX 8.0 Toggle Popover ----
  const qnxToggle = document.getElementById('qnx-status-toggle');
  const qnxPopover = document.getElementById('qnx-popover');
  const qnxModeLabel = document.getElementById('qnx-mode-label');

  if (qnxToggle && qnxPopover) {
    qnxToggle.addEventListener('click', () => {
      const next = qnxToggle.getAttribute('aria-pressed') !== 'true';
      qnxToggle.setAttribute('aria-pressed', String(next));
      if (qnxModeLabel) qnxModeLabel.textContent = next ? 'QNX 8.0' : 'MCU Bare';
      const detail = document.getElementById('qnx-popover-detail');
      if (detail) {
        detail.textContent = next
          ? 'Profile: QNX SDP 8.0 (SCHED_FIFO · 1000 Hz · 0 missed frames under CPU load).'
          : 'Profile: Bare-Metal ARM Cortex-M7 / ESP32-S3 (#![no_std] · 0-byte heap · static RAM).';
      }
      qnxPopover.classList.remove('hidden');
      clearTimeout(window.__qnxTimer);
      window.__qnxTimer = setTimeout(() => qnxPopover.classList.add('hidden'), 3600);
    });
    document.addEventListener('click', (e) => {
      if (!qnxToggle.contains(e.target) && !qnxPopover.contains(e.target)) {
        qnxPopover.classList.add('hidden');
      }
    });
  }

  // ---- 5. Architecture Flow Node Details ----
  const archDetails = {
    sensors: {
      badge: 'STAGE 01 · INPUT',
      title: 'Sensors (ToF / LiDAR / IMU)',
      desc: 'Ingests raw multi-zone Time-of-Flight arrays, solid-state LiDAR ranges, and 1000 Hz IMU gyro/accel vectors over SPI/I2C/UART with static ring buffers.',
      stat: 'DMA interrupt → static ring',
    },
    encoder: {
      badge: 'STAGE 02 · GEOMETRY',
      title: '48-Beam Spherical Encoder',
      desc: 'Projects asynchronous depth pings and body-frame attitude into a fixed 48-beam spherical proximity field with stale-data handling and tilt compensation.',
      stat: '192 B fixed f32[48]',
    },
    core: {
      badge: 'STAGE 03 · REFLEX CORE',
      title: 'Wave-Core (#![no_std] Rust)',
      desc: 'Evaluates obstacle-avoidance impulse vectors, wind-shear damping, and velocity safety bounds on caller stack—no allocator, no GC, no GPU required.',
      stat: '~0.807 µs/cycle (p50)',
    },
    output: {
      badge: 'STAGE 04 · ACTUATION',
      title: 'MAVLink v2 / ROS2 Output',
      desc: 'Emits bounded velocity corrections and attitude overrides via C-ABI directly into PX4, ArduPilot, QNX 8.0 loops, or optional ROS2 companion nodes.',
      stat: 'Locked 1000 Hz',
    },
  };

  const archNodes = document.querySelectorAll('.arch-node[data-arch]');
  archNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const data = archDetails[node.getAttribute('data-arch')];
      if (!data) return;
      archNodes.forEach((n) => n.classList.remove('is-active'));
      node.classList.add('is-active');
      const b = document.getElementById('arch-detail-badge');
      const t = document.getElementById('arch-detail-title');
      const d = document.getElementById('arch-detail-desc');
      const s = document.getElementById('arch-detail-stat');
      if (b) b.textContent = data.badge;
      if (t) t.textContent = data.title;
      if (d) d.textContent = data.desc;
      if (s) s.textContent = data.stat;
    });
  });

  // ---- 6. Code Snippet Tabs + Copy ----
  const codeTabs = document.querySelectorAll('.code-tab[data-tab]');
  const codePanels = document.querySelectorAll('[data-code-panel]');
  const codeFilename = document.getElementById('code-filename');
  const copyBtn = document.getElementById('copy-code-btn');
  const copyLabel = document.getElementById('copy-code-label');

  const tabFileNames = {
    'c-abi': 'include/wave_core.h',
    config: 'config/wave_config.toml',
    ros2: 'launch/wavestack_mavlink.launch.py',
  };

  function activateCodeTab(tabKey) {
    codeTabs.forEach((btn) => {
      const active = btn.getAttribute('data-tab') === tabKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    codePanels.forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-code-panel') !== tabKey);
    });
    if (codeFilename && tabFileNames[tabKey]) codeFilename.textContent = tabFileNames[tabKey];
  }

  codeTabs.forEach((btn) => {
    btn.addEventListener('click', () => activateCodeTab(btn.getAttribute('data-tab')));
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const activeCode = document.querySelector('[data-code-panel]:not(.hidden) code');
      if (!activeCode) return;
      try {
        await navigator.clipboard.writeText(activeCode.innerText);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = activeCode.innerText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      if (copyLabel) copyLabel.textContent = 'Copied!';
      copyBtn.classList.add('border-[#C4F15B]', 'text-[#C4F15B]');
      setTimeout(() => {
        if (copyLabel) copyLabel.textContent = 'Copy';
        copyBtn.classList.remove('border-[#C4F15B]', 'text-[#C4F15B]');
      }, 1800);
    });
  }

  // ---- 7. Testing Suite Tabs ----
  const testTabs = document.querySelectorAll('.test-tab[data-test-tab]');
  const testPanels = document.querySelectorAll('[data-test-panel]');

  function activateTestTab(tabKey) {
    testTabs.forEach((btn) => {
      const active = btn.getAttribute('data-test-tab') === tabKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    testPanels.forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-test-panel') !== tabKey);
    });
  }

  testTabs.forEach((btn) => {
    btn.addEventListener('click', () => activateTestTab(btn.getAttribute('data-test-tab')));
  });

  // ---- 8. FAQ Accordion ----
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ---- 8. Scroll Reveal & Metric Count-Up ----
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('.reveal');
  const counterEls = document.querySelectorAll('[data-count-to]');

  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';
    const target = parseFloat(el.dataset.countTo);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    if (prefersReduced || Number.isNaN(target)) {
      el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
      return;
    }
    const duration = 850;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
    }
    requestAnimationFrame(tick);
  }

  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    counterEls.forEach(animateCounter);
  } else {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.hasAttribute('data-count-to')) animateCounter(entry.target);
            entry.target.querySelectorAll?.('[data-count-to]').forEach(animateCounter);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
    counterEls.forEach((el) => io.observe(el));
  }

  // ---- 9. Production-Ready Pilot SDK Form (Endpoint + Graceful Fallback) ----
  const sdkForm = document.getElementById('pilot-sdk-form');
  const sdkSuccess = document.getElementById('pilot-sdk-success');
  const sdkSubmitBtn = document.getElementById('pilot-sdk-submit');
  const sdkMsg = document.getElementById('sdk-success-msg');

  if (sdkForm && sdkSuccess && sdkMsg) {
    sdkForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = sdkForm.querySelector('#sdk-name').value.trim();
      const email = sdkForm.querySelector('#sdk-email').value.trim();
      const droneType = sdkForm.querySelector('#sdk-drone-type').value;
      if (!name || !email) return;

      if (sdkSubmitBtn) {
        sdkSubmitBtn.disabled = true;
        sdkSubmitBtn.textContent = 'Sending...';
      }

      if (FORM_ENDPOINT) {
        try {
          const res = await fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name, email, droneType, source: 'wavestack-website' }),
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          sdkMsg.textContent = `Thanks, ${name}! Your pilot SDK request for "${droneType}" has been sent. We will reply to ${email} shortly.`;
          sdkSuccess.classList.remove('hidden');
          sdkForm.reset();
        } catch {
          sdkMsg.innerHTML = `Could not submit automatically right now. Please email <a href="mailto:${CONTACT_EMAIL}?subject=Wavestack%20Pilot%20SDK%20(${encodeURIComponent(droneType)})" class="underline text-[#C4F15B]">${CONTACT_EMAIL}</a> or reach out via GitHub (<a href="https://github.com/jay-123-oss" target="_blank" rel="noopener noreferrer" class="underline text-[#C4F15B]">jay-123-oss</a>).`;
          sdkSuccess.classList.remove('hidden');
        }
      } else {
        const subject = encodeURIComponent(`Wavestack Pilot SDK — ${droneType}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nPlatform: ${droneType}\n`);
        sdkMsg.innerHTML = `Preview mode (live form endpoint not connected yet). Click to send directly via email: <a href="mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}" class="underline text-[#C4F15B] font-semibold">Open Email Draft</a> or message on <a href="https://github.com/jay-123-oss" target="_blank" rel="noopener noreferrer" class="underline text-[#C4F15B]">GitHub</a>.`;
        sdkSuccess.classList.remove('hidden');
        sdkForm.reset();
      }

      setTimeout(() => {
        if (sdkSubmitBtn) {
          sdkSubmitBtn.disabled = false;
          sdkSubmitBtn.textContent = 'Request SDK / Pilot';
        }
      }, 1800);
    });
  }
})();
