(() => {
  if (window.__crourInitialized) {
    if (window.__crourSyncFromNative && window.__CROUR_INITIAL_STATE__) {
      window.__crourSyncFromNative(window.__CROUR_INITIAL_STATE__);
    }
    return;
  }
  window.__crourInitialized = true;

  let state = window.__CROUR_INITIAL_STATE__ || readBridgeState();
  let panelOpen = false;
  let observer = null;
  let applying = false;
  let refs = null;

  let fxCanvas = null;
  let fxCtx = null;
  let fxRaf = 0;
  let fxParticles = [];
  let fxKey = '';
  let fxPhase = 0;

  function readBridgeState() {
    try {
      if (window.CrourBridge && window.CrourBridge.getStateJson) {
        return JSON.parse(window.CrourBridge.getStateJson());
      }
    } catch (_) {}
    return null;
  }

  function isRussian() {
    const htmlLang = (document.documentElement.lang || '').toLowerCase();
    const navLang = (navigator.language || '').toLowerCase();
    return htmlLang.startsWith('ru') || navLang.startsWith('ru');
  }

  function t(en, ru) {
    return isRussian() ? ru : en;
  }

  function ensureStyleTag() {
    const parent = document.head || document.documentElement;
    if (!parent) return;
    let style = document.getElementById('crourgram-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'crourgram-css';
      parent.appendChild(style);
    }
    if (window.__CROUR_CSS__ && style.textContent !== window.__CROUR_CSS__) {
      style.textContent = window.__CROUR_CSS__;
    }
  }

  function hexToRgbTuple(hex) {
    const clean = (hex || '#000000').replace('#', '');
    if (clean.length !== 6) return '0, 0, 0';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  function applyTokens() {
    if (!state || !state.palette || !state.prefs) return;
    applying = true;
    try {
      const root = document.documentElement;
      const p = state.palette;
      const cfg = state.prefs;
      const isDark = !!p.isDark;
      const radiusPx = `${cfg.cornerRadius || 20}px`;
      const tailPx = `${Math.max(4, Math.round((cfg.cornerRadius || 20) * 0.3))}px`;

      root.setAttribute('data-crour', '1');
      root.setAttribute('data-crour-theme', p.isAmoled ? 'amoled' : (isDark ? 'dark' : 'light'));
      root.setAttribute('data-crour-bubbles', cfg.bubbleStyle || 'expressive');
      root.setAttribute('data-crour-density', cfg.density || 'default');
      root.setAttribute('data-crour-font', cfg.fontFamily || 'system');
      root.setAttribute('data-crour-avatar', cfg.avatarShape || 'squircle');
      root.setAttribute('data-crour-wallpaper', cfg.wallpaperStyle || 'tonal');
      root.setAttribute('data-crour-hide-stories', cfg.hideStories ? '1' : '0');
      root.setAttribute('data-crour-hide-promos', cfg.hidePromos ? '1' : '0');
      root.setAttribute('data-crour-hide-gifts', cfg.hideGifts ? '1' : '0');
      root.setAttribute('data-crour-hide-reactions', cfg.hideReactions ? '1' : '0');
      root.setAttribute('data-crour-tonal', cfg.tonalMode ? '1' : '0');
      root.setAttribute('data-crour-motion', cfg.expressiveMotion ? '1' : '0');

      root.classList.toggle('theme-dark', isDark);
      root.classList.toggle('theme-light', !isDark);

      const vars = {
        '--m3-primary': p.primary,
        '--m3-on-primary': p.onPrimary,
        '--m3-primary-container': p.primaryContainer,
        '--m3-on-primary-container': p.onPrimaryContainer,
        '--m3-secondary-container': p.secondaryContainer,
        '--m3-on-secondary-container': p.onSecondaryContainer,
        '--m3-tertiary': p.tertiary,
        '--m3-tertiary-container': p.tertiaryContainer,
        '--m3-on-tertiary-container': p.onTertiaryContainer,
        '--m3-surface': p.surface,
        '--m3-surface-low': p.surfaceLow,
        '--m3-surface-container': p.surfaceContainer,
        '--m3-surface-high': p.surfaceHigh,
        '--m3-surface-highest': p.surfaceHighest,
        '--m3-on-surface': p.onSurface,
        '--m3-on-surface-variant': p.onSurfaceVariant,
        '--m3-outline': p.outline,
        '--m3-outline-variant': p.outlineVariant,
        '--m3-radius-bubble': radiusPx,
        '--m3-radius-bubble-tail': tailPx,
        '--m3-font-scale': String((cfg.fontScale || 100) / 100),
        '--color-primary': p.primary,
        '--color-primary-foreground': p.onPrimary,
        '--color-primary-shade': p.primary,
        '--color-primary-shade-darker': p.primary,
        '--color-primary-tint': `${p.primary}1A`,
        '--color-primary-opacity': `${p.primary}33`,
        '--color-primary-opacity-hover': `${p.primary}40`,
        '--color-background': p.surface,
        '--color-background-secondary': p.surfaceLow,
        '--color-background-secondary-accent': p.surfaceContainer,
        '--color-background-sidebar': p.surfaceLow,
        '--color-background-selected': p.surfaceHigh,
        '--color-background-compact-menu': p.surfaceContainer,
        '--color-background-own': p.primaryContainer,
        '--color-background-own-selected': p.secondaryContainer,
        '--color-chat-hover': p.surfaceHigh,
        '--color-chat-active': p.primary,
        '--color-chat-active-greyed': p.secondaryContainer,
        '--color-item-hover': p.surfaceHigh,
        '--color-item-active': p.surfaceHighest,
        '--color-text': p.onSurface,
        '--color-text-rgb': hexToRgbTuple(p.onSurface),
        '--color-text-own': p.onPrimaryContainer,
        '--color-text-own-rgb': hexToRgbTuple(p.onPrimaryContainer),
        '--color-text-secondary': p.onSurfaceVariant,
        '--color-text-secondary-rgb': hexToRgbTuple(p.onSurfaceVariant),
        '--color-text-secondary-own': p.onPrimaryContainer,
        '--color-icon-secondary': p.onSurfaceVariant,
        '--color-text-meta': p.onSurfaceVariant,
        '--color-text-meta-colored': p.primary,
        '--color-message-meta-own': p.onPrimaryContainer,
        '--color-accent-own': p.primary,
        '--color-links': p.primary,
        '--color-own-links': p.primary,
        '--color-active': p.primary,
        '--color-borders': p.outlineVariant,
        '--color-borders-input': p.outlineVariant,
        '--color-dividers': p.outlineVariant,
        '--color-dividers-android': p.outlineVariant,
        '--color-composer-button': p.onSurfaceVariant,
        '--message-incoming-background': p.surfaceContainer,
        '--message-incoming-selected': p.surfaceHigh,
        '--message-incoming-text': p.onSurface,
        '--message-incoming-meta': p.onSurfaceVariant,
        '--message-incoming-links': p.primary,
        '--message-outgoing-background': p.primaryContainer,
        '--message-outgoing-selected': p.secondaryContainer,
        '--message-outgoing-text': p.onPrimaryContainer,
        '--message-outgoing-meta': p.onPrimaryContainer,
        '--message-outgoing-links': p.primary,
        '--color-message-reaction': p.surfaceHigh,
        '--color-message-reaction-hover': p.surfaceHighest,
        '--color-message-reaction-own': p.secondaryContainer,
        '--color-message-reaction-hover-own': p.primaryContainer,
        '--color-voice-transcribe-button': p.secondaryContainer,
        '--color-voice-transcribe-button-own': p.primaryContainer
      };

      for (const [key, val] of Object.entries(vars)) {
        if (val) {
          root.style.setProperty(key, val, 'important');
        }
      }

      if (document.body) {
        document.body.classList.toggle('no-glass-effect', !!cfg.tonalMode);
        document.body.classList.toggle('no-menu-blur', !!cfg.tonalMode);
      }

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', p.surface);
      syncTelegramStoredTheme(isDark ? 'dark' : 'light');
      if (observer) observer.takeRecords();
    } finally {
      applying = false;
    }
    syncWeatherEngine();
  }

  function syncTelegramStoredTheme(themeName) {
    try {
      const raw = localStorage.getItem('tt-global-state');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.settings && parsed.settings.byKey && parsed.settings.byKey.theme !== themeName) {
        parsed.settings.byKey.theme = themeName;
        parsed.settings.byKey.shouldUseSystemTheme = false;
        localStorage.setItem('tt-global-state', JSON.stringify(parsed));
      }
    } catch (_) {}
  }

  function ensureFxCanvas() {
    const parent = document.body || document.documentElement;
    if (!parent) return null;
    if (!fxCanvas) {
      fxCanvas = document.getElementById('crour-fx-canvas');
    }
    if (!fxCanvas) {
      fxCanvas = document.createElement('canvas');
      fxCanvas.id = 'crour-fx-canvas';
      parent.appendChild(fxCanvas);
    } else if (document.body && fxCanvas.parentNode !== document.body) {
      document.body.appendChild(fxCanvas);
    }
    fxCtx = fxCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth || 360;
    const h = window.innerHeight || 800;
    if (fxCanvas.width !== Math.round(w * dpr) || fxCanvas.height !== Math.round(h * dpr)) {
      fxCanvas.width = Math.round(w * dpr);
      fxCanvas.height = Math.round(h * dpr);
    }
    if (fxCtx) {
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return fxCtx;
  }

  function spawnParticle(effect, w, h, randomY) {
    const y = randomY ? Math.random() * h : -12;
    if (effect === 'snow') {
      return {
        x: Math.random() * w,
        y,
        r: 1.4 + Math.random() * 2.8,
        vy: 0.45 + Math.random() * 0.95,
        vx: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.32 + Math.random() * 0.55
      };
    }
    if (effect === 'rain') {
      return {
        x: Math.random() * (w + 80),
        y: randomY ? Math.random() * h : -30,
        len: 10 + Math.random() * 14,
        vy: 7.5 + Math.random() * 4.5,
        vx: -1.6 - Math.random() * 0.8,
        alpha: 0.22 + Math.random() * 0.35
      };
    }
    if (effect === 'sakura') {
      return {
        x: Math.random() * w,
        y,
        r: 3.5 + Math.random() * 4.0,
        vy: 0.6 + Math.random() * 0.9,
        vx: 0.35 + Math.random() * 0.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.04,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.4
      };
    }
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.8 + Math.random() * 3.0,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.6
    };
  }

  function syncWeatherEngine() {
    if (!state || !state.prefs || !document.body) return;
    const effect = state.prefs.weatherEffect || 'none';
    const intensity = state.prefs.weatherIntensity || 2;
    const key = `${effect}:${intensity}`;

    if (effect === 'none' || document.hidden) {
      if (fxRaf) {
        cancelAnimationFrame(fxRaf);
        fxRaf = 0;
      }
      if (fxCanvas && fxCtx) {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      }
      if (effect === 'none' && fxCanvas) {
        fxCanvas.style.display = 'none';
      }
      fxKey = key;
      return;
    }

    ensureFxCanvas();
    if (!fxCanvas || !fxCtx) return;
    fxCanvas.style.display = 'block';

    const w = window.innerWidth || 360;
    const h = window.innerHeight || 800;
    const counts = {
      snow: [26, 48, 76],
      rain: [32, 58, 90],
      sakura: [18, 34, 54],
      fireflies: [18, 32, 48],
      aurora: [1, 1, 1]
    };
    const targetCount = (counts[effect] || counts.snow)[Math.max(0, Math.min(2, intensity - 1))];

    if (fxKey !== key || fxParticles.length !== targetCount) {
      fxParticles = [];
      for (let i = 0; i < targetCount; i++) {
        fxParticles.push(spawnParticle(effect, w, h, true));
      }
      fxKey = key;
    }

    if (!fxRaf) {
      const tick = () => {
        if (!state || !state.prefs || state.prefs.weatherEffect === 'none' || document.hidden) {
          fxRaf = 0;
          return;
        }
        ensureFxCanvas();
        const cw = window.innerWidth || 360;
        const ch = window.innerHeight || 800;
        const p = state.palette || {};
        const eff = state.prefs.weatherEffect;
        const isDark = !!p.isDark;
        fxCtx.clearRect(0, 0, cw, ch);
        fxPhase += 0.016;

        if (eff === 'aurora') {
          const alphaScale = 0.08 + (state.prefs.weatherIntensity || 2) * 0.045;
          const x1 = cw * (0.25 + 0.18 * Math.sin(fxPhase * 0.55));
          const y1 = ch * (0.14 + 0.06 * Math.cos(fxPhase * 0.4));
          const g1 = fxCtx.createRadialGradient(x1, y1, 10, x1, y1, cw * 0.72);
          g1.addColorStop(0, `rgba(${hexToRgbTuple(p.primary || '#6750A4')}, ${alphaScale})`);
          g1.addColorStop(1, 'rgba(0,0,0,0)');
          fxCtx.fillStyle = g1;
          fxCtx.fillRect(0, 0, cw, ch);

          const x2 = cw * (0.78 - 0.16 * Math.cos(fxPhase * 0.48));
          const y2 = ch * (0.28 + 0.08 * Math.sin(fxPhase * 0.35));
          const g2 = fxCtx.createRadialGradient(x2, y2, 10, x2, y2, cw * 0.65);
          g2.addColorStop(0, `rgba(${hexToRgbTuple(p.tertiary || '#984061')}, ${alphaScale * 0.9})`);
          g2.addColorStop(1, 'rgba(0,0,0,0)');
          fxCtx.fillStyle = g2;
          fxCtx.fillRect(0, 0, cw, ch);
        } else {
          const snowRgb = isDark ? '240, 246, 255' : hexToRgbTuple(p.primary || '#3B5BA9');
          const rainRgb = isDark ? '195, 224, 255' : hexToRgbTuple(p.primary || '#2C63B8');
          const sakuraRgb = isDark ? '255, 194, 214' : '226, 118, 154';
          const fireflyRgb = hexToRgbTuple(p.primary || '#D0BCFF');

          for (let i = 0; i < fxParticles.length; i++) {
            const pt = fxParticles[i];
            if (eff === 'snow') {
              pt.phase += 0.018;
              pt.x += pt.vx + Math.sin(pt.phase) * 0.42;
              pt.y += pt.vy;
              if (pt.y > ch + 14 || pt.x < -18 || pt.x > cw + 18) {
                fxParticles[i] = spawnParticle(eff, cw, ch, false);
              }
              const haloAlpha = isDark ? pt.alpha * 0.22 : pt.alpha * 0.24;
              const coreAlpha = isDark ? pt.alpha * 0.92 : pt.alpha * 0.85;
              if (pt.r >= 2.4) {
                fxCtx.fillStyle = isDark ? `rgba(220, 236, 255, ${haloAlpha})` : `rgba(${snowRgb}, ${haloAlpha * 0.75})`;
                fxCtx.beginPath();
                fxCtx.arc(pt.x, pt.y, pt.r * 1.55, 0, Math.PI * 2);
                fxCtx.fill();
                fxCtx.strokeStyle = isDark ? `rgba(255, 255, 255, ${coreAlpha})` : `rgba(255, 255, 255, 0.98)`;
                fxCtx.lineWidth = 1.25;
                fxCtx.lineCap = 'round';
                const arm = pt.r * 1.35;
                for (let k = 0; k < 3; k++) {
                  const ang = pt.phase * 0.35 + (k * Math.PI) / 3;
                  const dx = Math.cos(ang) * arm;
                  const dy = Math.sin(ang) * arm;
                  fxCtx.beginPath();
                  fxCtx.moveTo(pt.x - dx, pt.y - dy);
                  fxCtx.lineTo(pt.x + dx, pt.y + dy);
                  fxCtx.stroke();
                }
              } else {
                fxCtx.fillStyle = isDark ? `rgba(255, 255, 255, ${coreAlpha})` : `rgba(${snowRgb}, ${pt.alpha * 0.32})`;
                fxCtx.beginPath();
                fxCtx.arc(pt.x, pt.y, pt.r * 0.9, 0, Math.PI * 2);
                fxCtx.fill();
              }
            } else if (eff === 'rain') {
              pt.x += pt.vx;
              pt.y += pt.vy;
              if (pt.y > ch + 20 || pt.x < -30) {
                fxParticles[i] = spawnParticle(eff, cw, ch, false);
              }
              fxCtx.strokeStyle = `rgba(${rainRgb}, ${isDark ? pt.alpha : pt.alpha * 0.6})`;
              fxCtx.lineWidth = 1.3;
              fxCtx.beginPath();
              fxCtx.moveTo(pt.x, pt.y);
              fxCtx.lineTo(pt.x + pt.vx * 1.4, pt.y + pt.len);
              fxCtx.stroke();
            } else if (eff === 'sakura') {
              pt.phase += 0.025;
              pt.rot += pt.vrot;
              pt.x += pt.vx + Math.sin(pt.phase) * 0.5;
              pt.y += pt.vy;
              if (pt.y > ch + 16 || pt.x > cw + 20) {
                fxParticles[i] = spawnParticle(eff, cw, ch, false);
              }
              fxCtx.save();
              fxCtx.translate(pt.x, pt.y);
              fxCtx.rotate(pt.rot);
              fxCtx.fillStyle = `rgba(${sakuraRgb}, ${pt.alpha})`;
              fxCtx.beginPath();
              fxCtx.ellipse(0, 0, pt.r, pt.r * 0.55, 0, 0, Math.PI * 2);
              fxCtx.fill();
              fxCtx.restore();
            } else {
              pt.phase += 0.03;
              pt.x += pt.vx + Math.cos(pt.phase * 0.7) * 0.28;
              pt.y += pt.vy;
              if (pt.y < -14 || pt.x < -14 || pt.x > cw + 14) {
                pt.x = Math.random() * cw;
                pt.y = ch + 10;
              }
              const pulse = 0.45 + 0.55 * Math.abs(Math.sin(pt.phase));
              fxCtx.fillStyle = `rgba(${fireflyRgb}, ${pt.alpha * pulse})`;
              fxCtx.beginPath();
              fxCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
              fxCtx.fill();
            }
          }
        }
        fxRaf = requestAnimationFrame(tick);
      };
      fxRaf = requestAnimationFrame(tick);
    }
  }

  function updatePrefs(patch, withHaptic = true) {
    try {
      if (window.CrourBridge) {
        if (withHaptic && window.CrourBridge.hapticTick) window.CrourBridge.hapticTick();
        if (window.CrourBridge.updatePrefs) {
          state = JSON.parse(window.CrourBridge.updatePrefs(JSON.stringify(patch)));
        }
      }
    } catch (_) {}
    applyTokens();
    syncPanelDom();
  }

  function resetPrefs() {
    try {
      if (window.CrourBridge) {
        if (window.CrourBridge.hapticTick) window.CrourBridge.hapticTick();
        if (window.CrourBridge.resetPrefs) {
          state = JSON.parse(window.CrourBridge.resetPrefs());
        }
      }
    } catch (_) {}
    applyTokens();
    syncPanelDom();
  }

  function injectSettingsRow() {
    const scroll = document.querySelector('.settings-main-scroll');
    if (!scroll) return;
    if (scroll.querySelector('[data-testid="crourgram-settings"]')) return;

    const anchor =
      scroll.querySelector('[data-testid="settings-general"]') ||
      scroll.querySelector('[data-testid="settings-language"]') ||
      scroll.querySelector('[data-list-row="true"]');
    if (!anchor || !anchor.parentNode) return;

    const clone = anchor.cloneNode(true);
    clone.setAttribute('data-testid', 'crourgram-settings');

    const iconEl = clone.querySelector('[class*="icon-"]');
    if (iconEl) {
      Array.from(iconEl.classList).forEach((cls) => {
        if (cls.startsWith('icon-') && cls !== 'icon') {
          iconEl.classList.remove(cls);
        }
      });
      iconEl.classList.add('icon-appearance-filled');
    }

    const colorRef =
      scroll.querySelector('[data-testid="settings-animations"] > span:first-child > div') ||
      scroll.querySelector('[data-testid="settings-privacy"] > span:first-child > div');
    const iconBox = clone.querySelector('span:first-child > div');
    if (colorRef && iconBox) {
      iconBox.className = colorRef.className;
    }

    const directSpans = Array.from(clone.children).filter((el) => el.tagName === 'SPAN');
    if (directSpans.length >= 2) {
      directSpans[1].textContent = 'crourgram';
      if (directSpans[2]) {
        directSpans[2].textContent = t('Theme, weather & layout', 'Тема, погода и вид');
      }
    } else {
      const titleNode = clone.querySelector('.title');
      const subNode = clone.querySelector('.subtitle');
      if (titleNode) titleNode.textContent = 'crourgram';
      if (subNode) subNode.textContent = t('Theme, weather & layout', 'Тема, погода и вид');
    }

    const openHandler = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openPanel();
    };
    const clickTarget = clone.querySelector('.ListItem-button') || clone;
    clickTarget.addEventListener('click', openHandler, true);
    clickTarget.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Enter' || e.key === ' ') openHandler(e);
      },
      true
    );

    anchor.parentNode.insertBefore(clone, anchor.nextSibling);
  }

  function attachAuthLongPress() {
    const logo = document.querySelector('#auth-qr-form #logo, #auth-phone-number-form #logo');
    if (!logo || logo.dataset.crourBound === '1') return;
    logo.dataset.crourBound = '1';
    let timer = null;
    const cancel = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
    logo.addEventListener(
      'touchstart',
      () => {
        cancel();
        timer = setTimeout(() => {
          openPanel();
        }, 700);
      },
      { passive: true }
    );
    logo.addEventListener('touchend', cancel, { passive: true });
    logo.addEventListener('touchmove', cancel, { passive: true });
  }

  function ensurePanelHost() {
    let host = document.getElementById('crour-panel-host');
    if (host) return host;
    const root = document.body || document.documentElement;
    host = document.createElement('div');
    host.id = 'crour-panel-host';
    const panel = document.createElement('div');
    panel.id = 'crour-panel';
    host.appendChild(panel);
    root.appendChild(host);
    buildPanelDom(panel);
    return host;
  }

  function openPanel() {
    ensureStyleTag();
    const host = ensurePanelHost();
    syncPanelDom();
    panelOpen = true;
    requestAnimationFrame(() => {
      host.classList.add('open');
    });
    try {
      if (window.CrourBridge && window.CrourBridge.setPanelOpen) {
        window.CrourBridge.setPanelOpen(true);
      }
    } catch (_) {}
  }

  function closePanel() {
    const host = document.getElementById('crour-panel-host');
    if (host) host.classList.remove('open');
    panelOpen = false;
    try {
      if (window.CrourBridge && window.CrourBridge.setPanelOpen) {
        window.CrourBridge.setPanelOpen(false);
      }
    } catch (_) {}
  }

  function svgCheck(size) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`;
  }

  function iconSvg(pathData) {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${pathData}</svg>`;
  }

  function buildSegmented(items, key, targetMap) {
    const wrap = document.createElement('div');
    wrap.className = 'crour-seg';
    targetMap[key] = [];
    items.forEach(([val, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crour-seg-btn';
      btn.dataset.val = String(val);
      btn.textContent = label;
      btn.addEventListener('click', () => updatePrefs({ [key]: val }));
      wrap.appendChild(btn);
      targetMap[key].push(btn);
    });
    return wrap;
  }

  function buildChips(items, key, targetMap) {
    const wrap = document.createElement('div');
    wrap.className = 'crour-chips';
    targetMap[key] = [];
    items.forEach(([val, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crour-chip';
      btn.dataset.val = String(val);
      btn.textContent = label;
      btn.addEventListener('click', () => updatePrefs({ [key]: val }));
      wrap.appendChild(btn);
      targetMap[key].push(btn);
    });
    return wrap;
  }

  function buildSliderCard(title, key, min, max, step, unit, targetSliders) {
    const card = document.createElement('div');
    card.className = 'crour-card';
    const head = document.createElement('div');
    head.className = 'crour-card-head';
    const tEl = document.createElement('div');
    tEl.className = 'crour-card-title';
    tEl.textContent = title;
    const pill = document.createElement('span');
    pill.className = 'crour-value-pill';
    head.appendChild(tEl);
    head.appendChild(pill);

    const range = document.createElement('input');
    range.type = 'range';
    range.className = 'crour-range';
    range.min = String(min);
    range.max = String(max);
    range.step = String(step);

    range.addEventListener('input', (e) => {
      const num = parseInt(e.target.value, 10);
      pill.textContent = `${num}${unit}`;
      if (state && state.prefs) {
        state.prefs[key] = num;
        applyTokens();
        syncPreviewOnly();
      }
    });
    range.addEventListener('change', (e) => {
      const num = parseInt(e.target.value, 10);
      updatePrefs({ [key]: num });
    });

    card.appendChild(head);
    card.appendChild(range);
    targetSliders[key] = { range, pill, unit };
    return card;
  }

  function buildSwitchRow(title, sub, iconPath, key, targetSwitches) {
    const card = document.createElement('div');
    card.className = 'crour-card';
    const row = document.createElement('div');
    row.className = 'crour-row';

    const ic = document.createElement('div');
    ic.className = 'crour-row-icon';
    ic.innerHTML = iconSvg(iconPath);

    const text = document.createElement('div');
    text.className = 'crour-row-text';
    const titleEl = document.createElement('div');
    titleEl.className = 'crour-row-title';
    titleEl.textContent = title;
    const subEl = document.createElement('div');
    subEl.className = 'crour-row-sub';
    subEl.textContent = sub;
    text.appendChild(titleEl);
    text.appendChild(subEl);

    const sw = document.createElement('div');
    sw.className = 'crour-switch';
    const thumb = document.createElement('div');
    thumb.className = 'crour-switch-thumb';
    thumb.innerHTML = svgCheck(13);
    sw.appendChild(thumb);

    row.appendChild(ic);
    row.appendChild(text);
    row.appendChild(sw);

    row.addEventListener('click', () => {
      const cur = !!(state && state.prefs && state.prefs[key]);
      updatePrefs({ [key]: !cur });
    });

    card.appendChild(row);
    targetSwitches[key] = sw;
    return card;
  }

  function buildPanelDom(panel) {
    const segs = {};
    const chips = {};
    const sliders = {};
    const switches = {};
    const swatchesMap = {};

    const header = document.createElement('div');
    header.className = 'crour-header';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'crour-icon-btn';
    backBtn.setAttribute('aria-label', t('Back', 'Назад'));
    backBtn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>';
    backBtn.addEventListener('click', closePanel);

    const title = document.createElement('div');
    title.className = 'crour-header-title';
    title.textContent = 'crourgram';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'crour-icon-btn';
    resetBtn.setAttribute('aria-label', t('Reset', 'Сброс'));
    resetBtn.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
    resetBtn.addEventListener('click', resetPrefs);

    header.appendChild(backBtn);
    header.appendChild(title);
    header.appendChild(resetBtn);
    panel.appendChild(header);

    const scroll = document.createElement('div');
    scroll.className = 'crour-scroll';

    const preview = document.createElement('div');
    preview.className = 'crour-preview-card';
    const prevTop = document.createElement('div');
    prevTop.className = 'crour-preview-top';
    const prevAvatar = document.createElement('div');
    prevAvatar.className = 'crour-preview-avatar';
    prevAvatar.textContent = 'C';
    const prevMeta = document.createElement('div');
    prevMeta.className = 'crour-preview-meta';
    const prevName = document.createElement('div');
    prevName.className = 'crour-preview-name';
    prevName.textContent = 'crourgram';
    const prevSub = document.createElement('div');
    prevSub.className = 'crour-preview-sub';
    prevMeta.appendChild(prevName);
    prevMeta.appendChild(prevSub);
    prevTop.appendChild(prevAvatar);
    prevTop.appendChild(prevMeta);

    const prevMsgs = document.createElement('div');
    prevMsgs.className = 'crour-preview-msgs';
    const bIn = document.createElement('div');
    bIn.className = 'crour-bubble-in';
    const bInTxt = document.createElement('span');
    bInTxt.textContent = t('Hey, how is the new look?', 'Привет, как тебе новая тема?');
    const bInTime = document.createElement('span');
    bInTime.className = 'crour-bubble-time';
    bInTime.textContent = '20:14';
    bIn.appendChild(bInTxt);
    bIn.appendChild(bInTime);

    const bOut = document.createElement('div');
    bOut.className = 'crour-bubble-out';
    const bOutTxt = document.createElement('span');
    bOutTxt.textContent = t('Clean and smooth', 'Выглядит свежо и плавно');
    const bOutTime = document.createElement('span');
    bOutTime.className = 'crour-bubble-time';
    bOutTime.textContent = '20:15 ✓✓';
    bOut.appendChild(bOutTxt);
    bOut.appendChild(bOutTime);

    prevMsgs.appendChild(bIn);
    prevMsgs.appendChild(bOut);
    preview.appendChild(prevTop);
    preview.appendChild(prevMsgs);
    scroll.appendChild(preview);

    const secColor = document.createElement('div');
    const lblColor = document.createElement('div');
    lblColor.className = 'crour-section-label';
    lblColor.textContent = t('Theme & Color', 'Тема и палитра');
    secColor.appendChild(lblColor);
    const grpColor = document.createElement('div');
    grpColor.className = 'crour-group';

    const themeCard = document.createElement('div');
    themeCard.className = 'crour-card';
    const themeHead = document.createElement('div');
    themeHead.className = 'crour-card-head';
    const themeTitle = document.createElement('div');
    themeTitle.className = 'crour-card-title';
    themeTitle.textContent = t('Mode', 'Режим');
    themeHead.appendChild(themeTitle);
    themeCard.appendChild(themeHead);
    themeCard.appendChild(
      buildSegmented(
        [
          ['system', t('System', 'Система')],
          ['light', t('Light', 'Светлая')],
          ['dark', t('Dark', 'Тёмная')],
          ['amoled', 'AMOLED']
        ],
        'themeMode',
        segs
      )
    );
    grpColor.appendChild(themeCard);

    const palCard = document.createElement('div');
    palCard.className = 'crour-card';
    const palHead = document.createElement('div');
    palHead.className = 'crour-card-head';
    const palTitle = document.createElement('div');
    palTitle.className = 'crour-card-title';
    palTitle.textContent = t('Palette', 'Палитра');
    palHead.appendChild(palTitle);
    palCard.appendChild(palHead);

    const swatchGrid = document.createElement('div');
    swatchGrid.className = 'crour-swatches';
    [
      ['dynamic', t('System', 'Монет')],
      ['violet', t('Violet', 'Фиолет')],
      ['cobalt', t('Cobalt', 'Кобальт')],
      ['mint', t('Mint', 'Мята')],
      ['coral', t('Coral', 'Коралл')],
      ['amber', t('Amber', 'Янтарь')],
      ['cyan', t('Cyan', 'Бирюза')],
      ['custom', t('Custom', 'Свой')]
    ].forEach(([id, name]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crour-swatch';
      const dot = document.createElement('span');
      dot.className = 'crour-swatch-dot';
      dot.innerHTML = svgCheck(15);
      const lbl = document.createElement('span');
      lbl.textContent = name;
      btn.appendChild(dot);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => updatePrefs({ palette: id }));
      swatchGrid.appendChild(btn);
      swatchesMap[id] = { btn, dot };
    });
    palCard.appendChild(swatchGrid);

    const customRow = document.createElement('div');
    customRow.className = 'crour-custom-row';
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.className = 'crour-color-native';
    const hexInput = document.createElement('input');
    hexInput.type = 'text';
    hexInput.className = 'crour-hex-input';
    hexInput.maxLength = 7;

    colorInput.addEventListener('input', (e) => {
      const hex = e.target.value.toUpperCase();
      hexInput.value = hex;
      updatePrefs({ palette: 'custom', customHex: hex }, false);
    });
    hexInput.addEventListener('change', (e) => {
      const val = e.target.value.trim();
      if (/^#?[0-9a-fA-F]{6}$/.test(val)) {
        const normalized = val.startsWith('#') ? val.toUpperCase() : `#${val.toUpperCase()}`;
        updatePrefs({ palette: 'custom', customHex: normalized });
      }
    });
    customRow.appendChild(colorInput);
    customRow.appendChild(hexInput);
    palCard.appendChild(customRow);
    grpColor.appendChild(palCard);
    secColor.appendChild(grpColor);
    scroll.appendChild(secColor);

    const secFx = document.createElement('div');
    const lblFx = document.createElement('div');
    lblFx.className = 'crour-section-label';
    lblFx.textContent = t('Atmosphere & Weather', 'Погода и эффекты');
    secFx.appendChild(lblFx);
    const grpFx = document.createElement('div');
    grpFx.className = 'crour-group';

    const fxCard = document.createElement('div');
    fxCard.className = 'crour-card';
    const fxHead = document.createElement('div');
    fxHead.className = 'crour-card-head';
    const fxTitle = document.createElement('div');
    fxTitle.className = 'crour-card-title';
    fxTitle.textContent = t('Effect', 'Эффект');
    fxHead.appendChild(fxTitle);
    fxCard.appendChild(fxHead);
    fxCard.appendChild(
      buildChips(
        [
          ['none', t('Off', 'Выкл')],
          ['snow', t('Snow', 'Снег')],
          ['rain', t('Rain', 'Дождь')],
          ['sakura', t('Sakura', 'Сакура')],
          ['fireflies', t('Glow', 'Огоньки')],
          ['aurora', t('Aurora', 'Сияние')]
        ],
        'weatherEffect',
        chips
      )
    );
    grpFx.appendChild(fxCard);
    grpFx.appendChild(buildSliderCard(t('Intensity', 'Интенсивность'), 'weatherIntensity', 1, 3, 1, '', sliders));

    const wpCard = document.createElement('div');
    wpCard.className = 'crour-card';
    const wpHead = document.createElement('div');
    wpHead.className = 'crour-card-head';
    const wpTitle = document.createElement('div');
    wpTitle.className = 'crour-card-title';
    wpTitle.textContent = t('Background', 'Фон');
    wpHead.appendChild(wpTitle);
    wpCard.appendChild(wpHead);
    wpCard.appendChild(
      buildSegmented(
        [
          ['tonal', t('Tonal', 'Тональный')],
          ['gradient', t('Gradient', 'Градиент')],
          ['plain', t('Plain', 'Ровный')]
        ],
        'wallpaperStyle',
        segs
      )
    );
    grpFx.appendChild(wpCard);
    secFx.appendChild(grpFx);
    scroll.appendChild(secFx);

    const secChat = document.createElement('div');
    const lblChat = document.createElement('div');
    lblChat.className = 'crour-section-label';
    lblChat.textContent = t('Chats & Shapes', 'Чаты и геометрия');
    secChat.appendChild(lblChat);
    const grpChat = document.createElement('div');
    grpChat.className = 'crour-group';

    const bubbleCard = document.createElement('div');
    bubbleCard.className = 'crour-card';
    const bubbleHead = document.createElement('div');
    bubbleHead.className = 'crour-card-head';
    const bubbleTitle = document.createElement('div');
    bubbleTitle.className = 'crour-card-title';
    bubbleTitle.textContent = t('Bubbles', 'Сообщения');
    bubbleHead.appendChild(bubbleTitle);
    bubbleCard.appendChild(bubbleHead);
    bubbleCard.appendChild(
      buildSegmented(
        [
          ['expressive', t('Expressive', 'Хвост')],
          ['pill', t('Pill', 'Пилюля')],
          ['clean', t('Clean', 'Мягкие')],
          ['flat', t('Flat', 'Контур')]
        ],
        'bubbleStyle',
        segs
      )
    );
    grpChat.appendChild(bubbleCard);

    grpChat.appendChild(buildSliderCard(t('Corner radius', 'Скругление'), 'cornerRadius', 8, 28, 1, ' px', sliders));

    const avatarCard = document.createElement('div');
    avatarCard.className = 'crour-card';
    const avatarHead = document.createElement('div');
    avatarHead.className = 'crour-card-head';
    const avatarTitle = document.createElement('div');
    avatarTitle.className = 'crour-card-title';
    avatarTitle.textContent = t('Avatars', 'Аватары');
    avatarHead.appendChild(avatarTitle);
    avatarCard.appendChild(avatarHead);
    avatarCard.appendChild(
      buildSegmented(
        [
          ['squircle', t('Squircle', 'Сквиркл')],
          ['rounded', t('Rounded', 'Мягкий')],
          ['circle', t('Circle', 'Круг')]
        ],
        'avatarShape',
        segs
      )
    );
    grpChat.appendChild(avatarCard);

    const densityCard = document.createElement('div');
    densityCard.className = 'crour-card';
    const densityHead = document.createElement('div');
    densityHead.className = 'crour-card-head';
    const densityTitle = document.createElement('div');
    densityTitle.className = 'crour-card-title';
    densityTitle.textContent = t('List density', 'Плотность списка');
    densityHead.appendChild(densityTitle);
    densityCard.appendChild(densityHead);
    densityCard.appendChild(
      buildSegmented(
        [
          ['default', t('Comfortable', 'Свободно')],
          ['compact', t('Compact', 'Компактно')]
        ],
        'density',
        segs
      )
    );
    grpChat.appendChild(densityCard);

    const fontCard = document.createElement('div');
    fontCard.className = 'crour-card';
    const fontHead = document.createElement('div');
    fontHead.className = 'crour-card-head';
    const fontTitle = document.createElement('div');
    fontTitle.className = 'crour-card-title';
    fontTitle.textContent = t('Font', 'Шрифт');
    fontHead.appendChild(fontTitle);
    fontCard.appendChild(fontHead);
    fontCard.appendChild(
      buildSegmented(
        [
          ['system', t('System', 'Системный')],
          ['rounded', t('Rounded', 'Мягкий')],
          ['mono', t('Mono', 'Моно')]
        ],
        'fontFamily',
        segs
      )
    );
    grpChat.appendChild(fontCard);
    grpChat.appendChild(buildSliderCard(t('Text size', 'Размер текста'), 'fontScale', 85, 120, 5, '%', sliders));
    secChat.appendChild(grpChat);
    scroll.appendChild(secChat);

    const secToggles = document.createElement('div');
    const lblToggles = document.createElement('div');
    lblToggles.className = 'crour-section-label';
    lblToggles.textContent = t('Interface', 'Интерфейс');
    secToggles.appendChild(lblToggles);
    const grpToggles = document.createElement('div');
    grpToggles.className = 'crour-group';

    grpToggles.appendChild(
      buildSwitchRow(
        t('Hide stories', 'Скрыть истории'),
        t('Remove top story bar and rings', 'Убирает ленту историй и обводки'),
        '<circle cx="12" cy="12" r="9"/><path d="M9 12l6 0"/>',
        'hideStories',
        switches
      )
    );
    grpToggles.appendChild(
      buildSwitchRow(
        t('Hide promos', 'Скрыть промо'),
        t('Hide Premium banners in settings', 'Скрывает баннеры Premium'),
        '<path d="M12 2l2.9 6.1L22 9.2l-5 4.9 1.2 6.9L12 17.8 5.8 21 7 14.1 2 9.2l7.1-1.1z"/>',
        'hidePromos',
        switches
      )
    );
    grpToggles.appendChild(
      buildSwitchRow(
        t('Hide gift buttons', 'Скрыть подарки'),
        t('Clean input bar without gift icon', 'Убирает кнопку подарков'),
        '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/>',
        'hideGifts',
        switches
      )
    );
    grpToggles.appendChild(
      buildSwitchRow(
        t('Hide reactions', 'Скрыть реакции'),
        t('Minimal bubbles without reaction chips', 'Скрывает чипы реакций под сообщениями'),
        '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
        'hideReactions',
        switches
      )
    );
    grpToggles.appendChild(
      buildSwitchRow(
        t('Tonal surfaces', 'Тональный режим'),
        t('Disable heavy blur for faster scrolling', 'Отключает blur ради плавности'),
        '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 12h18"/>',
        'tonalMode',
        switches
      )
    );
    grpToggles.appendChild(
      buildSwitchRow(
        t('Expressive motion', 'Живые анимации'),
        t('Spring touch bounce and pill morph', 'Пружинные переходы при нажатии'),
        '<path d="M4 14a8 8 0 0 1 16 0"/><path d="M8 14a4 4 0 0 1 8 0"/>',
        'expressiveMotion',
        switches
      )
    );
    secToggles.appendChild(grpToggles);
    scroll.appendChild(secToggles);

    const footer = document.createElement('div');
    footer.className = 'crour-footer';
    scroll.appendChild(footer);

    panel.appendChild(scroll);

    refs = {
      segs,
      chips,
      sliders,
      switches,
      swatchesMap,
      colorInput,
      hexInput,
      preview,
      prevSub,
      bIn,
      bOut,
      footer
    };
  }

  function syncPreviewOnly() {
    if (!refs || !state || !state.prefs) return;
    const cfg = state.prefs;
    refs.preview.className = `crour-preview-card wp-${cfg.wallpaperStyle || 'tonal'}`;
    const bStyle = `style-${cfg.bubbleStyle || 'expressive'}`;
    refs.bIn.className = `crour-bubble-in ${bStyle}`;
    refs.bOut.className = `crour-bubble-out ${bStyle}`;
    const fxLabels = {
      none: t('No weather effect', 'Без эффектов'),
      snow: t('Snow', 'Снег'),
      rain: t('Rain', 'Дождь'),
      sakura: t('Sakura', 'Сакура'),
      fireflies: t('Glow', 'Огоньки'),
      aurora: t('Aurora', 'Сияние')
    };
    refs.prevSub.textContent = `${fxLabels[cfg.weatherEffect] || ''} · ${cfg.cornerRadius || 20}px`;
  }

  function syncPanelDom() {
    if (!refs || !state || !state.prefs) return;
    const cfg = state.prefs;
    const swatches = state.swatches || {};

    Object.entries(refs.segs).forEach(([key, buttons]) => {
      const active = String(cfg[key]);
      buttons.forEach((b) => b.classList.toggle('active', b.dataset.val === active));
    });

    Object.entries(refs.chips).forEach(([key, buttons]) => {
      const active = String(cfg[key]);
      buttons.forEach((b) => b.classList.toggle('active', b.dataset.val === active));
    });

    Object.entries(refs.swatchesMap).forEach(([id, obj]) => {
      obj.btn.classList.toggle('active', cfg.palette === id);
      obj.dot.style.backgroundColor = swatches[id] || cfg.customHex || '#65558F';
    });

    refs.colorInput.value = cfg.customHex || '#65558F';
    if (document.activeElement !== refs.hexInput) {
      refs.hexInput.value = cfg.customHex || '#65558F';
    }

    Object.entries(refs.sliders).forEach(([key, obj]) => {
      const val = cfg[key];
      obj.range.value = String(val);
      obj.pill.textContent = `${val}${obj.unit}`;
    });

    Object.entries(refs.switches).forEach(([key, sw]) => {
      sw.classList.toggle('on', !!cfg[key]);
    });

    refs.footer.textContent = `crourgram ${state.version || '1.0.0'}`;
    syncPreviewOnly();
  }

  function needsTokenSync() {
    if (!state || !state.palette) return false;
    const root = document.documentElement;
    const isDark = !!state.palette.isDark;
    return (
      root.getAttribute('data-crour') !== '1' ||
      root.classList.contains('theme-dark') !== isDark ||
      root.style.getPropertyValue('--m3-surface').trim() !== state.palette.surface ||
      root.style.getPropertyValue('--color-primary').trim() !== state.palette.primary
    );
  }

  function startObserver() {
    if (observer) return;
    let scheduled = false;
    observer = new MutationObserver((mutations) => {
      if (applying) return;
      for (const m of mutations) {
        if (m.target === document.documentElement && m.type === 'attributes') {
          if (needsTokenSync()) applyTokens();
          break;
        }
      }
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          ensureStyleTag();
          injectSettingsRow();
          attachAuthLongPress();
        });
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
      childList: true,
      subtree: true
    });

    window.addEventListener('resize', () => {
      if (fxCanvas) syncWeatherEngine();
    });
    document.addEventListener('visibilitychange', () => {
      syncWeatherEngine();
    });
  }

  window.__crourSyncFromNative = (nextState) => {
    if (nextState) state = nextState;
    ensureStyleTag();
    applyTokens();
    if (panelOpen) syncPanelDom();
  };

  window.__crourOpenSettings = () => {
    openPanel();
  };

  window.__crourCloseSettings = () => {
    if (panelOpen) {
      closePanel();
      return true;
    }
    return false;
  };

  ensureStyleTag();
  applyTokens();
  startObserver();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      ensureStyleTag();
      applyTokens();
      injectSettingsRow();
      attachAuthLongPress();
      syncWeatherEngine();
    });
  } else {
    injectSettingsRow();
    attachAuthLongPress();
    syncWeatherEngine();
  }
})();
