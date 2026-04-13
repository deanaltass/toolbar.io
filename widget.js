(function() {
  'use strict';

  const CONFIG = window.__accessWidgetConfig || {};
  const brandColor = CONFIG.color || '#2563EB';
  const position = CONFIG.position || 'bottom-right';
  const logo = CONFIG.logo || null;
  const clientName = CONFIG.name || '';

  const STATE = {
    open: false,
    biggerText: false,
    textSpacing: false,
    dyslexia: false,
    contrast: false,
    invertColors: false,
    highlightLinks: false,
    hideImages: false,
    pauseAnimations: false,
    readingMask: false,
    bigCursor: false,
    speaking: false,
    activeProfile: null
  };

  const positionStyles = {
    'bottom-right': 'bottom:24px;right:24px;',
    'bottom-left': 'bottom:24px;left:24px;',
    'top-right': 'top:24px;right:24px;',
    'top-left': 'top:24px;left:24px;'
  };

  const pos = positionStyles[position] || positionStyles['bottom-right'];
  const isLeft = position.includes('left');
  const isTop = position.includes('top');

  const css = `
    #aw-root * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, 'Segoe UI', sans-serif; }
    #aw-trigger {
      position: fixed; ${pos} z-index: 2147483647;
      width: 52px; height: 52px; border-radius: 50%;
      background: ${brandColor}; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 16px rgba(0,0,0,0.18);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    #aw-trigger:hover { transform: scale(1.08); box-shadow: 0 6px 20px rgba(0,0,0,0.22); }
    #aw-trigger svg { width: 26px; height: 26px; }
    #aw-panel {
      position: fixed; ${pos} z-index: 999999;
      width: 340px;
      background: #fff; border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.06);
      transform: scale(0.92) translateY(${isTop ? '-8px' : '8px'});
      opacity: 0; pointer-events: none;
      transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1), opacity 0.18s ease;
      ${isTop ? 'top: 80px;' : 'bottom: 80px;'} ${isLeft ? 'left: 24px;' : 'right: 24px;'}
      max-height: calc(100vh - 120px); overflow-y: auto;
    }
    #aw-panel.open {
      transform: scale(1) translateY(0);
      opacity: 1; pointer-events: all;
    }
    #aw-panel-header {
      padding: 16px 18px 14px;
      border-bottom: 1px solid #f0f0f0;
      display: flex; align-items: center; justify-content: space-between;
    }
    #aw-panel-title { font-size: 13px; font-weight: 600; color: #111; letter-spacing: -0.01em; }
    #aw-close {
      width: 28px; height: 28px; border-radius: 50%; border: none;
      background: #f5f5f5; cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: background 0.15s;
    }
    #aw-close:hover { background: #ebebeb; }
    #aw-profiles {
      padding: 12px 14px;
      display: grid; grid-template-columns: repeat(3,1fr); gap: 8px;
      border-bottom: 1px solid #f0f0f0;
    }
    .aw-profile {
      border: 1.5px solid #e8e8e8; border-radius: 10px; background: #fafafa;
      padding: 10px 6px; cursor: pointer; text-align: center;
      transition: all 0.15s; display: flex; flex-direction: column; align-items: center; gap: 5px;
    }
    .aw-profile:hover { border-color: ${brandColor}30; background: ${brandColor}08; }
    .aw-profile.active { border-color: ${brandColor}; background: ${brandColor}10; }
    .aw-profile svg { width: 20px; height: 20px; color: #555; }
    .aw-profile.active svg { color: ${brandColor}; }
    .aw-profile span { font-size: 10px; color: #666; font-weight: 500; line-height: 1.2; }
    .aw-profile.active span { color: ${brandColor}; }
    #aw-grid {
      padding: 12px 14px;
      display: grid; grid-template-columns: repeat(3,1fr); gap: 8px;
    }
    .aw-btn {
      border: 1.5px solid #e8e8e8; border-radius: 10px; background: #fafafa;
      padding: 12px 8px 10px; cursor: pointer; text-align: center;
      transition: all 0.15s; display: flex; flex-direction: column; align-items: center; gap: 6px;
      position: relative;
    }
    .aw-btn:hover { border-color: ${brandColor}30; background: ${brandColor}08; }
    .aw-btn.active { border-color: ${brandColor}; background: ${brandColor}10; }
    .aw-btn svg { width: 22px; height: 22px; color: #444; flex-shrink: 0; }
    .aw-btn.active svg { color: ${brandColor}; }
    .aw-btn span { font-size: 10px; color: #666; font-weight: 500; line-height: 1.2; }
    .aw-btn.active span { color: ${brandColor}; }
    .aw-active-dot {
      position: absolute; top: 6px; right: 6px;
      width: 6px; height: 6px; border-radius: 50%;
      background: ${brandColor}; display: none;
    }
    .aw-btn.active .aw-active-dot { display: block; }
    #aw-footer {
      padding: 10px 14px 14px;
      border-top: 1px solid #f0f0f0;
      display: flex; align-items: center; justify-content: space-between;
    }
    #aw-reset {
      font-size: 11px; color: #999; background: none; border: none; cursor: pointer;
      padding: 4px 0; transition: color 0.15s;
    }
    #aw-reset:hover { color: #555; }
    #aw-brand { font-size: 10px; color: #bbb; }
    #aw-reading-mask {
      position: fixed; top: 0; left: 0; right: 0; bottom: 0;
      z-index: 999990; pointer-events: none; display: none;
    }
    #aw-reading-mask .aw-mask-top, #aw-reading-mask .aw-mask-bottom {
      position: absolute; left: 0; right: 0; background: rgba(0,0,0,0.55);
    }
    #aw-reading-mask .aw-mask-top { top: 0; }
    #aw-reading-mask .aw-mask-bottom { bottom: 0; }
    @media (prefers-color-scheme: dark) {
      #aw-panel { background: #1a1a1a; box-shadow: 0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.08); }
      #aw-panel-header { border-color: #2a2a2a; }
      #aw-panel-title { color: #f0f0f0; }
      #aw-close { background: #2a2a2a; }
      #aw-close:hover { background: #333; }
      #aw-close svg { color: #aaa; }
      #aw-profiles { border-color: #2a2a2a; }
      .aw-profile { border-color: #2a2a2a; background: #222; }
      .aw-profile span { color: #999; }
      #aw-grid { }
      .aw-btn { border-color: #2a2a2a; background: #222; }
      .aw-btn span { color: #999; }
      .aw-btn svg { color: #aaa; }
      #aw-footer { border-color: #2a2a2a; }
      #aw-reset { color: #555; }
      #aw-reset:hover { color: #aaa; }
      #aw-brand { color: #444; }
    }
  `;

  function icon(path, viewBox) {
    return `<svg viewBox="${viewBox||'0 0 24 24'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  }

  const ICONS = {
    accessibility: `<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1.5" fill="white" stroke="none"/><path d="M8 8h8M12 8v4M9 21l3-5 3 5M10 12v4M14 12v4"/></svg>`,
    close: icon('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'),
    text: icon('<path d="M4 7V4h16v3M9 20h6M12 4v16"/>'),
    spacing: icon('<path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>'),
    dyslexia: icon('<path d="M4 19V5l4 7 4-7 4 7 4-7v14"/>'),
    contrast: icon('<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18"/>'),
    invert: icon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M12 3v18"/>'),
    links: icon('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
    images: icon('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/><line x1="3" y1="3" x2="21" y2="21"/>'),
    pause: icon('<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'),
    mask: icon('<path d="M3 12h18M12 8h10M12 16h10M2 8h4M2 16h4"/>'),
    cursor: icon('<path d="M4 4l7 18 2.5-7L21 12.5 4 4z"/>'),
    tts: icon('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'),
    reset: icon('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.5"/>'),
    vision: icon('<circle cx="12" cy="12" r="3"/><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/>'),
    motor: icon('<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>'),
    cognitive: icon('<circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>'),
  };

  const features = [
    { id: 'biggerText', label: 'Bigger text', icon: ICONS.text },
    { id: 'textSpacing', label: 'Text spacing', icon: ICONS.spacing },
    { id: 'dyslexia', label: 'Dyslexia font', icon: ICONS.dyslexia },
    { id: 'contrast', label: 'High contrast', icon: ICONS.contrast },
    { id: 'invertColors', label: 'Invert colours', icon: ICONS.invert },
    { id: 'highlightLinks', label: 'Highlight links', icon: ICONS.links },
    { id: 'hideImages', label: 'Hide images', icon: ICONS.images },
    { id: 'pauseAnimations', label: 'Pause animations', icon: ICONS.pause },
    { id: 'readingMask', label: 'Reading mask', icon: ICONS.mask },
    { id: 'bigCursor', label: 'Big cursor', icon: ICONS.cursor },
    { id: 'tts', label: 'Read aloud', icon: ICONS.tts },
  ];

  const profiles = [
    { id: 'vision', label: 'Visual', icon: ICONS.vision, features: ['contrast', 'biggerText', 'highlightLinks'] },
    { id: 'motor', label: 'Motor', icon: ICONS.motor, features: ['bigCursor', 'biggerText', 'highlightLinks'] },
    { id: 'cognitive', label: 'Cognitive', icon: ICONS.cognitive, features: ['dyslexia', 'textSpacing', 'readingMask'] },
  ];

  let styleEl, dyslexicFontLoaded = false;
  let maskEl, maskTop, maskBottom, maskY = 200;
  let speechSynth = window.speechSynthesis;
  let speaking = false;

  function init() {
    injectStyles();
    buildDOM();
    bindEvents();
    buildMask();
  }

  function injectStyles() {
    styleEl = document.createElement('style');
    styleEl.id = 'aw-styles';
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  function buildDOM() {
    const root = document.createElement('div');
    root.id = 'aw-root';
    root.setAttribute('aria-label', 'Accessibility options');

    root.innerHTML = `
      <button id="aw-trigger" aria-label="Open accessibility menu" aria-expanded="false">
        ${ICONS.accessibility}
      </button>
      <div id="aw-panel" role="dialog" aria-label="Accessibility settings" aria-modal="true">
        <div id="aw-panel-header">
          <span id="aw-panel-title">${clientName ? clientName + ' ' : ''}Accessibility</span>
          <button id="aw-close" aria-label="Close accessibility menu">
            ${ICONS.close}
          </button>
        </div>
        <div id="aw-profiles">
          ${profiles.map(p => `
            <button class="aw-profile" data-profile="${p.id}" aria-label="${p.label} profile">
              ${p.icon}
              <span>${p.label}</span>
            </button>
          `).join('')}
        </div>
        <div id="aw-grid">
          ${features.map(f => `
            <button class="aw-btn" data-feature="${f.id}" aria-label="${f.label}" aria-pressed="false">
              <div class="aw-active-dot"></div>
              ${f.icon}
              <span>${f.label}</span>
            </button>
          `).join('')}
        </div>
        <div id="aw-footer">
          <button id="aw-reset">${ICONS.reset} Reset all</button>
          <span id="aw-brand">Powered by AccessKit</span>
        </div>
      </div>
    `;

    document.body.appendChild(root);
  }

  function buildMask() {
    maskEl = document.createElement('div');
    maskEl.id = 'aw-reading-mask';
    maskTop = document.createElement('div');
    maskTop.className = 'aw-mask-top';
    maskBottom = document.createElement('div');
    maskBottom.className = 'aw-mask-bottom';
    maskEl.appendChild(maskTop);
    maskEl.appendChild(maskBottom);
    document.body.appendChild(maskEl);
    document.addEventListener('mousemove', function(e) {
      if (!STATE.readingMask) return;
      maskY = e.clientY;
      updateMask();
    });
  }

  function updateMask() {
    const bandHeight = 48;
    maskTop.style.height = Math.max(0, maskY - bandHeight/2) + 'px';
    maskBottom.style.top = (maskY + bandHeight/2) + 'px';
    maskBottom.style.height = (window.innerHeight - maskY - bandHeight/2) + 'px';
  }

  function bindEvents() {
    const trigger = document.getElementById('aw-trigger');
    const panel = document.getElementById('aw-panel');
    const closeBtn = document.getElementById('aw-close');
    const resetBtn = document.getElementById('aw-reset');

    trigger.addEventListener('click', function() {
      STATE.open = !STATE.open;
      panel.classList.toggle('open', STATE.open);
      trigger.setAttribute('aria-expanded', STATE.open);
    });

    closeBtn.addEventListener('click', function() {
      STATE.open = false;
      panel.classList.remove('open');
      document.getElementById('aw-trigger').setAttribute('aria-expanded', 'false');
    });

    document.querySelectorAll('.aw-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        const feat = this.getAttribute('data-feature');
        if (feat === 'tts') { toggleTTS(); return; }
        STATE[feat] = !STATE[feat];
        this.classList.toggle('active', STATE[feat]);
        this.setAttribute('aria-pressed', STATE[feat]);
        applyFeature(feat, STATE[feat]);
        STATE.activeProfile = null;
        document.querySelectorAll('.aw-profile').forEach(function(p) { p.classList.remove('active'); });
      });
    });

    document.querySelectorAll('.aw-profile').forEach(function(btn) {
      btn.addEventListener('click', function() {
        const pid = this.getAttribute('data-profile');
        if (STATE.activeProfile === pid) {
          STATE.activeProfile = null;
          this.classList.remove('active');
          resetAll();
        } else {
          resetAll();
          STATE.activeProfile = pid;
          document.querySelectorAll('.aw-profile').forEach(function(p) { p.classList.remove('active'); });
          this.classList.add('active');
          const profile = profiles.find(function(p) { return p.id === pid; });
          profile.features.forEach(function(feat) {
            STATE[feat] = true;
            const btn = document.querySelector('[data-feature="'+feat+'"]');
            if (btn) { btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true'); }
            applyFeature(feat, true);
          });
        }
      });
    });

    resetBtn.addEventListener('click', function() {
      resetAll();
      STATE.activeProfile = null;
      document.querySelectorAll('.aw-profile').forEach(function(p) { p.classList.remove('active'); });
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && STATE.open) {
        STATE.open = false;
        document.getElementById('aw-panel').classList.remove('open');
        document.getElementById('aw-trigger').setAttribute('aria-expanded', 'false');
        document.getElementById('aw-trigger').focus();
      }
    });
  }

  function applyFeature(feat, active) {
    const html = document.documentElement;
    switch(feat) {
      case 'biggerText':
        html.style.fontSize = active ? '120%' : '';
        break;
      case 'textSpacing':
        document.body.style.letterSpacing = active ? '0.12em' : '';
        document.body.style.wordSpacing = active ? '0.16em' : '';
        document.body.style.lineHeight = active ? '1.8' : '';
        break;
      case 'dyslexia':
        if (active) {
          loadDyslexicFont(function() {
            document.body.style.fontFamily = 'OpenDyslexic, sans-serif';
          });
        } else {
          document.body.style.fontFamily = '';
        }
        break;
      case 'contrast':
        if (active) {
          document.body.style.filter = 'contrast(1.5) brightness(0.95)';
        } else {
          document.body.style.filter = STATE.invertColors ? 'invert(1) hue-rotate(180deg)' : '';
        }
        break;
      case 'invertColors':
        if (active) {
          document.body.style.filter = 'invert(1) hue-rotate(180deg)';
          STATE.contrast = false;
          const cBtn = document.querySelector('[data-feature="contrast"]');
          if (cBtn) { cBtn.classList.remove('active'); cBtn.setAttribute('aria-pressed','false'); }
        } else {
          document.body.style.filter = '';
        }
        break;
      case 'highlightLinks':
        toggleHighlightLinks(active);
        break;
      case 'hideImages':
        toggleHideImages(active);
        break;
      case 'pauseAnimations':
        if (active) {
          const s = document.createElement('style');
          s.id = 'aw-pause-anim';
          s.textContent = '*, *::before, *::after { animation-play-state: paused !important; transition: none !important; }';
          document.head.appendChild(s);
        } else {
          const s = document.getElementById('aw-pause-anim');
          if (s) s.remove();
        }
        break;
      case 'readingMask':
        maskEl.style.display = active ? 'block' : 'none';
        if (active) updateMask();
        break;
      case 'bigCursor':
        if (active) {
          const s = document.createElement('style');
          s.id = 'aw-big-cursor';
          s.textContent = '*, *::before, *::after { cursor: url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M4 4l7 18 2.5-7L21 12.5 4 4z\' fill=\'black\' stroke=\'white\' stroke-width=\'1\'/%3E%3C/svg%3E") 0 0, auto !important; }';
          document.head.appendChild(s);
        } else {
          const s = document.getElementById('aw-big-cursor');
          if (s) s.remove();
        }
        break;
    }
  }

  function toggleHighlightLinks(active) {
    if (active) {
      const s = document.createElement('style');
      s.id = 'aw-hl-links';
      s.textContent = 'a { outline: 2px solid #f59e0b !important; outline-offset: 2px !important; background: #fef3c7 !important; }';
      document.head.appendChild(s);
    } else {
      const s = document.getElementById('aw-hl-links');
      if (s) s.remove();
    }
  }

  function toggleHideImages(active) {
    if (active) {
      const s = document.createElement('style');
      s.id = 'aw-hide-img';
      s.textContent = 'img, video, svg:not(#aw-root svg) { opacity: 0 !important; }';
      document.head.appendChild(s);
    } else {
      const s = document.getElementById('aw-hide-img');
      if (s) s.remove();
    }
  }

  function loadDyslexicFont(cb) {
    if (dyslexicFontLoaded) { cb(); return; }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.cdnfonts.com/css/opendyslexic';
    link.onload = function() { dyslexicFontLoaded = true; cb(); };
    document.head.appendChild(link);
  }

  function toggleTTS() {
    if (!speechSynth) return;
    if (speaking) {
      speechSynth.cancel();
      speaking = false;
      const btn = document.querySelector('[data-feature="tts"]');
      if (btn) { btn.classList.remove('active'); btn.setAttribute('aria-pressed','false'); }
      return;
    }
    const text = document.body.innerText.replace(/\s+/g,' ').trim().slice(0, 3000);
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = document.documentElement.lang || 'en-GB';
    utt.rate = 0.95;
    utt.onend = function() {
      speaking = false;
      const btn = document.querySelector('[data-feature="tts"]');
      if (btn) { btn.classList.remove('active'); btn.setAttribute('aria-pressed','false'); }
    };
    speechSynth.speak(utt);
    speaking = true;
    const btn = document.querySelector('[data-feature="tts"]');
    if (btn) { btn.classList.add('active'); btn.setAttribute('aria-pressed','true'); }
  }

  function resetAll() {
    Object.keys(STATE).forEach(function(k) {
      if (k !== 'open' && k !== 'activeProfile') STATE[k] = false;
    });
    speaking = false;
    if (speechSynth) speechSynth.cancel();

    document.documentElement.style.fontSize = '';
    document.body.style.filter = '';
    document.body.style.fontFamily = '';
    document.body.style.letterSpacing = '';
    document.body.style.wordSpacing = '';
    document.body.style.lineHeight = '';
    maskEl.style.display = 'none';

    ['aw-pause-anim','aw-big-cursor','aw-hl-links','aw-hide-img'].forEach(function(id) {
      const el = document.getElementById(id);
      if (el) el.remove();
    });

    document.querySelectorAll('.aw-btn').forEach(function(btn) {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed','false');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
