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

      root.setAttribute('data-crour', '1');
      root.setAttribute('data-crour-theme', p.isAmoled ? 'amoled' : (isDark ? 'dark' : 'light'));
      root.setAttribute('data-crour-bubbles', cfg.bubbleStyle || 'expressive');
      root.setAttribute('data-crour-corners', cfg.cornerScale || 'default');
      root.setAttribute('data-crour-density', cfg.density || 'default');
      root.setAttribute('data-crour-hide-stories', cfg.hideStories ? '1' : '0');
      root.setAttribute('data-crour-hide-promos', cfg.hidePromos ? '1' : '0');
      root.setAttribute('data-crour-tonal', cfg.tonalMode ? '1' : '0');

      root.classList.toggle('theme-dark', isDark);
      root.classList.toggle('theme-light', !isDark);

      const vars = {
        '--m3-primary': p.primary,
        '--m3-on-primary': p.onPrimary,
        '--m3-primary-container': p.primaryContainer,
        '--m3-on-primary-container': p.onPrimaryContainer,
        '--m3-secondary-container': p.secondaryContainer,
        '--m3-on-secondary-container': p.onSecondaryContainer,
        '--m3-tertiary': p.tertiaryAccent,
        '--m3-surface': p.surface,
        '--m3-surface-low': p.surfaceLow,
        '--m3-surface-container': p.surfaceContainer,
        '--m3-surface-high': p.surfaceHigh,
        '--m3-surface-highest': p.surfaceHighest,
        '--m3-on-surface': p.onSurface,
        '--m3-on-surface-variant': p.onSurfaceVariant,
        '--m3-outline': p.outline,
        '--m3-outline-variant': p.outlineVariant,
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

  function updatePrefs(patch) {
    try {
      if (window.CrourBridge) {
        if (window.CrourBridge.hapticTick) window.CrourBridge.hapticTick();
        if (window.CrourBridge.updatePrefs) {
          state = JSON.parse(window.CrourBridge.updatePrefs(JSON.stringify(patch)));
        }
      }
    } catch (_) {}
    applyTokens();
    renderPanelContent();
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
    renderPanelContent();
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

    const colorRef = scroll.querySelector('[data-testid="settings-animations"] > span:first-child > div')
      || scroll.querySelector('[data-testid="settings-privacy"] > span:first-child > div');
    const iconBox = clone.querySelector('span:first-child > div');
    if (colorRef && iconBox) {
      iconBox.className = colorRef.className;
    }

    const directSpans = Array.from(clone.children).filter((el) => el.tagName === 'SPAN');
    if (directSpans.length >= 2) {
      directSpans[1].textContent = 'crourgram';
      if (directSpans[2]) {
        directSpans[2].textContent = t('Theme & layout', 'Оформление и вид');
      }
    } else {
      const titleNode = clone.querySelector('.title');
      const subNode = clone.querySelector('.subtitle');
      if (titleNode) titleNode.textContent = 'crourgram';
      if (subNode) subNode.textContent = t('Theme & layout', 'Оформление и вид');
    }

    const openHandler = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openPanel(true);
    };
    const clickTarget = clone.querySelector('.ListItem-button') || clone;
    clickTarget.addEventListener('click', openHandler, true);
    clickTarget.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        openHandler(e);
      }
    }, true);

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
    logo.addEventListener('touchstart', () => {
      cancel();
      timer = setTimeout(() => {
        openPanel(false);
      }, 750);
    }, { passive: true });
    logo.addEventListener('touchend', cancel, { passive: true });
    logo.addEventListener('touchmove', cancel, { passive: true });
  }

  function ensurePanelHost() {
    let host = document.getElementById('crour-panel-host');
    if (host) return host;
    const root = document.body || document.documentElement;
    host = document.createElement('div');
    host.id = 'crour-panel-host';
    host.addEventListener('click', (e) => {
      if (e.target === host) closePanel();
    });
    const panel = document.createElement('div');
    panel.id = 'crour-panel';
    host.appendChild(panel);
    root.appendChild(host);
    return host;
  }

  function openPanel(inlineMode) {
    ensureStyleTag();
    const host = ensurePanelHost();
    host.classList.toggle('inline-mode', !!inlineMode);
    renderPanelContent();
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
    if (host) {
      host.classList.remove('open');
    }
    panelOpen = false;
    try {
      if (window.CrourBridge && window.CrourBridge.setPanelOpen) {
        window.CrourBridge.setPanelOpen(false);
      }
    } catch (_) {}
  }

  function makeChipGroup(items, activeVal, onSelect) {
    const wrap = document.createElement('div');
    wrap.className = 'crour-chips';
    items.forEach(([val, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crour-chip' + (activeVal === val ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => onSelect(val));
      wrap.appendChild(btn);
    });
    return wrap;
  }

  function makeToggleCard(label, checked, onChange) {
    const card = document.createElement('div');
    card.className = 'crour-card';
    const row = document.createElement('div');
    row.className = 'crour-toggle-row';
    const span = document.createElement('span');
    span.className = 'crour-toggle-label';
    span.textContent = label;
    const sw = document.createElement('div');
    sw.className = 'crour-switch' + (checked ? ' on' : '');
    row.appendChild(span);
    row.appendChild(sw);
    row.addEventListener('click', () => onChange(!checked));
    card.appendChild(row);
    return card;
  }

  function renderPanelContent() {
    const panel = document.getElementById('crour-panel');
    if (!panel || !state || !state.prefs) return;
    const cfg = state.prefs;
    const swatches = state.swatches || {};
    panel.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'crour-header';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'crour-back-btn';
    backBtn.setAttribute('aria-label', t('Back', 'Назад'));
    backBtn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
    backBtn.addEventListener('click', closePanel);

    const title = document.createElement('div');
    title.className = 'crour-header-title';
    title.textContent = 'crourgram';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'crour-reset-btn';
    resetBtn.textContent = t('Reset', 'Сброс');
    resetBtn.addEventListener('click', resetPrefs);

    header.appendChild(backBtn);
    header.appendChild(title);
    header.appendChild(resetBtn);
    panel.appendChild(header);

    const scroll = document.createElement('div');
    scroll.className = 'crour-scroll';

    const secColor = document.createElement('div');
    const lblColor = document.createElement('div');
    lblColor.className = 'crour-section-label';
    lblColor.textContent = t('Color', 'Цвет');
    secColor.appendChild(lblColor);

    const grpColor = document.createElement('div');
    grpColor.className = 'crour-group';

    const themeCard = document.createElement('div');
    themeCard.className = 'crour-card';
    const themeTitle = document.createElement('div');
    themeTitle.className = 'crour-card-title';
    themeTitle.textContent = t('Theme', 'Тема');
    themeCard.appendChild(themeTitle);
    themeCard.appendChild(
      makeChipGroup(
        [
          ['system', t('System', 'Система')],
          ['light', t('Light', 'Светлая')],
          ['dark', t('Dark', 'Тёмная')],
          ['amoled', 'AMOLED']
        ],
        cfg.themeMode,
        (val) => updatePrefs({ themeMode: val })
      )
    );
    grpColor.appendChild(themeCard);

    const palCard = document.createElement('div');
    palCard.className = 'crour-card';
    const palTitle = document.createElement('div');
    palTitle.className = 'crour-card-title';
    palTitle.textContent = t('Palette', 'Палитра');
    palCard.appendChild(palTitle);

    const swatchGrid = document.createElement('div');
    swatchGrid.className = 'crour-swatches';
    const palItems = [
      ['dynamic', t('Dynamic', 'Система')],
      ['lavender', t('Lavender', 'Лаванда')],
      ['sage', t('Sage', 'Шалфей')],
      ['terracotta', t('Terra', 'Терра')],
      ['ocean', t('Ocean', 'Океан')],
      ['rose', t('Rose', 'Роза')],
      ['mono', t('Mono', 'Моно')],
      ['custom', t('Custom', 'Свой')]
    ];
    palItems.forEach(([id, name]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'crour-swatch' + (cfg.palette === id ? ' active' : '');
      const dot = document.createElement('span');
      dot.className = 'crour-swatch-dot';
      dot.style.backgroundColor = swatches[id] || cfg.customHex || '#6750A4';
      const lbl = document.createElement('span');
      lbl.textContent = name;
      btn.appendChild(dot);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => updatePrefs({ palette: id }));
      swatchGrid.appendChild(btn);
    });
    palCard.appendChild(swatchGrid);

    const customRow = document.createElement('div');
    customRow.className = 'crour-custom-row';
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.className = 'crour-color-native';
    colorInput.value = cfg.customHex || '#6750A4';
    const hexInput = document.createElement('input');
    hexInput.type = 'text';
    hexInput.className = 'crour-hex-input';
    hexInput.maxLength = 7;
    hexInput.value = cfg.customHex || '#6750A4';
    colorInput.addEventListener('input', (e) => {
      const hex = e.target.value.toUpperCase();
      hexInput.value = hex;
      updatePrefs({ palette: 'custom', customHex: hex });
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

    const secLayout = document.createElement('div');
    const lblLayout = document.createElement('div');
    lblLayout.className = 'crour-section-label';
    lblLayout.textContent = t('Layout', 'Интерфейс');
    secLayout.appendChild(lblLayout);

    const grpLayout = document.createElement('div');
    grpLayout.className = 'crour-group';

    const bubbleCard = document.createElement('div');
    bubbleCard.className = 'crour-card';
    const bubbleTitle = document.createElement('div');
    bubbleTitle.className = 'crour-card-title';
    bubbleTitle.textContent = t('Bubbles', 'Сообщения');
    bubbleCard.appendChild(bubbleTitle);
    bubbleCard.appendChild(
      makeChipGroup(
        [
          ['expressive', t('Expressive', 'Объём')],
          ['rounded', t('Rounded', 'Мягкие')],
          ['flat', t('Flat', 'Плоские')]
        ],
        cfg.bubbleStyle,
        (val) => updatePrefs({ bubbleStyle: val })
      )
    );
    grpLayout.appendChild(bubbleCard);

    const cornerCard = document.createElement('div');
    cornerCard.className = 'crour-card';
    const cornerTitle = document.createElement('div');
    cornerTitle.className = 'crour-card-title';
    cornerTitle.textContent = t('Corners', 'Скругление');
    cornerCard.appendChild(cornerTitle);
    cornerCard.appendChild(
      makeChipGroup(
        [
          ['compact', t('Compact', 'Меньше')],
          ['default', t('Default', 'Обычное')],
          ['pill', t('Pill', 'Макс')]
        ],
        cfg.cornerScale,
        (val) => updatePrefs({ cornerScale: val })
      )
    );
    grpLayout.appendChild(cornerCard);

    const densityCard = document.createElement('div');
    densityCard.className = 'crour-card';
    const densityTitle = document.createElement('div');
    densityTitle.className = 'crour-card-title';
    densityTitle.textContent = t('Density', 'Плотность');
    densityCard.appendChild(densityTitle);
    densityCard.appendChild(
      makeChipGroup(
        [
          ['default', t('Default', 'Обычная')],
          ['compact', t('Compact', 'Компакт')]
        ],
        cfg.density,
        (val) => updatePrefs({ density: val })
      )
    );
    grpLayout.appendChild(densityCard);

    const fontCard = document.createElement('div');
    fontCard.className = 'crour-card';
    const fontTitle = document.createElement('div');
    fontTitle.className = 'crour-card-title';
    fontTitle.textContent = t('Text size', 'Размер текста');
    fontCard.appendChild(fontTitle);
    fontCard.appendChild(
      makeChipGroup(
        [
          [90, '90%'],
          [100, '100%'],
          [110, '110%']
        ],
        cfg.fontScale,
        (val) => updatePrefs({ fontScale: val })
      )
    );
    grpLayout.appendChild(fontCard);

    secLayout.appendChild(grpLayout);
    scroll.appendChild(secLayout);

    const secFeed = document.createElement('div');
    const lblFeed = document.createElement('div');
    lblFeed.className = 'crour-section-label';
    lblFeed.textContent = t('Extra', 'Дополнительно');
    secFeed.appendChild(lblFeed);

    const grpFeed = document.createElement('div');
    grpFeed.className = 'crour-group';
    grpFeed.appendChild(
      makeToggleCard(t('Hide stories', 'Скрыть истории'), !!cfg.hideStories, (val) =>
        updatePrefs({ hideStories: val })
      )
    );
    grpFeed.appendChild(
      makeToggleCard(t('Hide promos', 'Скрыть промо'), !!cfg.hidePromos, (val) =>
        updatePrefs({ hidePromos: val })
      )
    );
    grpFeed.appendChild(
      makeToggleCard(t('Tonal surfaces', 'Тональный фон'), !!cfg.tonalMode, (val) =>
        updatePrefs({ tonalMode: val })
      )
    );
    secFeed.appendChild(grpFeed);
    scroll.appendChild(secFeed);

    const footer = document.createElement('div');
    footer.className = 'crour-footer';
    footer.textContent = `crourgram ${state.version || '1.0.0'}`;
    scroll.appendChild(footer);

    panel.appendChild(scroll);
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
          if (needsTokenSync()) {
            applyTokens();
          }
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
  }

  window.__crourSyncFromNative = (nextState) => {
    if (nextState) state = nextState;
    ensureStyleTag();
    applyTokens();
    if (panelOpen) renderPanelContent();
  };

  window.__crourOpenSettings = () => {
    const inSettings = !!document.querySelector('.settings-main-scroll');
    openPanel(inSettings);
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
    });
  } else {
    injectSettingsRow();
    attachAuthLongPress();
  }
})();
