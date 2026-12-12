    function sincronizarIconesComCor(corHex) {
      const corLimpa = normalizarHex(corHex, '#F48120');
      const faviconSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="16" fill="#FFFFFF"/>
          <path d="M32 54C32 54 11 40.2 11 24.5C11 17.2 16.5 12 23.2 12C27.4 12 30.8 14.1 32 17.2C33.2 14.1 36.6 12 40.8 12C47.5 12 53 17.2 53 24.5C53 40.2 32 54 32 54Z" fill="none" stroke="${corLimpa}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="32" y="37.5" text-anchor="middle" fill="${corLimpa}" font-family="Inter, sans-serif" font-size="19" font-weight="800">S</text>
        </svg>
      `.trim();

      const faviconUrl = `data:image/svg+xml,${encodeURIComponent(faviconSvg)}`;
      const faviconEl = document.getElementById('app-favicon');
      if (faviconEl) faviconEl.href = faviconUrl;

      const canvas = document.createElement('canvas');
      canvas.width = 180;
      canvas.height = 180;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 180, 180);

      ctx.save();
      ctx.translate(90, 82);
      ctx.strokeStyle = corLimpa;
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.bezierCurveTo(-48, 16, -54, -22, -32, -38);
      ctx.bezierCurveTo(-16, -50, 0, -34, 0, -24);
      ctx.bezierCurveTo(0, -34, 16, -50, 32, -38);
      ctx.bezierCurveTo(54, -22, 48, 16, 0, 48);
      ctx.stroke();

      ctx.fillStyle = corLimpa;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 44px Inter, sans-serif';
      ctx.fillText('S', 0, 2);
      ctx.restore();

      const iconDataUrl = canvas.toDataURL('image/png');
      const appleIconEl = document.getElementById('apple-icon');
      if (appleIconEl) appleIconEl.href = iconDataUrl;

      const manifest = {
        name: "My Natura",
        short_name: "My Natura",
        start_url: ".",
        display: "standalone",
        background_color: "#F4F5F7",
        theme_color: corLimpa,
        icons: [
          { src: faviconUrl, sizes: "any", type: "image/svg+xml" },
          { src: iconDataUrl, sizes: "180x180", type: "image/png" }
        ]
      };
      const manifestEl = document.getElementById('app-manifest');
      if (manifestEl) {
        if (manifestEl.href && manifestEl.href.startsWith('blob:')) {
          URL.revokeObjectURL(manifestEl.href);
        }
        const manifestBlob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
        manifestEl.href = URL.createObjectURL(manifestBlob);
      }
    }

    (function configurarAppEIcones() {
      sincronizarIconesComCor('#F48120');
      if (window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches) {
        document.getElementById('btn-abrir-instrucoes').style.display = 'none';
      }
    })();



    const PALETAS_PRE_SALVAS = [
      { id: 'natura', nome: 'Natura Laranja', cor: '#F48120', logo: '#F48120' },
      { id: 'floresta', nome: 'Floresta Verde', cor: '#16A34A', logo: '#16A34A' },
      { id: 'indigo', nome: 'Índigo Moderno', cor: '#4F46E5', logo: '#818CF8' }
    ];

    const TEMAS = [
      { id: 'system', nome: 'Padrão do sistema', icone: 'smartphone' },
      { id: 'light', nome: 'Claro', icone: 'sun' },
      { id: 'dark', nome: 'Escuro', icone: 'moon' }
    ];

    const PREFS_PADRAO = {
      palette: 'natura',
      theme: 'system',
      customColors: {
        bg: '#F4F5F7',
        text: '#18181B',
        btn: '#F48120',
        logo: '#F48120'
      },
      onboardingConcluido: false
    };

    const prefsSalvasRaw = localStorage.getItem('preferenciasMyNatura');
    let prefs = prefsSalvasRaw ? JSON.parse(prefsSalvasRaw) : { ...PREFS_PADRAO, customColors: { ...PREFS_PADRAO.customColors } };

    if (!prefs.customColors) {
      prefs.customColors = { ...PREFS_PADRAO.customColors };
    }
    if (!prefs.customColors.logo) {
      prefs.customColors.logo = normalizarHex(prefs.customColors.btn, '#F48120');
    }

    function resolverTema(tema) {
      if (tema === 'dark') return 'dark';
      if (tema === 'light') return 'light';
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function clonarPrefs(origem) {
      const btnNormalizado = normalizarHex(origem.customColors?.btn, '#F48120');
      return {
        palette: ['natura', 'floresta', 'indigo', 'custom'].includes(origem.palette) ? origem.palette : 'natura',
        theme: ['system', 'light', 'dark'].includes(origem.theme) ? origem.theme : 'system',
        customColors: {
          bg: normalizarHex(origem.customColors?.bg, '#F4F5F7'),
          text: normalizarHex(origem.customColors?.text, '#18181B'),
          btn: btnNormalizado,
          logo: normalizarHex(origem.customColors?.logo, btnNormalizado)
        },
        onboardingConcluido: Boolean(origem.onboardingConcluido)
      };
    }

    let rascunhoConfig = clonarPrefs(prefs);

    function normalizarHex(hex, fallback) {
      if (!hex) return fallback;
      const limpo = String(hex).trim();
      const match = limpo.match(/^#?([0-9a-fA-F]{6})$/);
      return match ? `#${match[1].toUpperCase()}` : fallback;
    }

    function escurecerHex(hex, percentual = 14) {
      const limpo = normalizarHex(hex, '#F48120').replace('#', '');
      const fator = 1 - percentual / 100;
      const r = Math.max(0, Math.round(parseInt(limpo.slice(0, 2), 16) * fator));
      const g = Math.max(0, Math.round(parseInt(limpo.slice(2, 4), 16) * fator));
      const b = Math.max(0, Math.round(parseInt(limpo.slice(4, 6), 16) * fator));
      return `#${[r, g, b].map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    }

    function salvarPreferencias() {
      localStorage.setItem('preferenciasMyNatura', JSON.stringify(prefs));
    }

    function obterCorLogoAtiva(cfg) {
      if (cfg.palette === 'custom') {
        return normalizarHex(cfg.customColors.logo, normalizarHex(cfg.customColors.btn, '#F48120'));
      }
      const encontrada = PALETAS_PRE_SALVAS.find(p => p.id === cfg.palette);
      return encontrada ? encontrada.logo : '#F48120';
    }

    function aplicarVariaveisEmElemento(el, cfg) {
      const temaResolvido = resolverTema(cfg.theme);
      el.dataset.palette = cfg.palette;
      el.dataset.theme = temaResolvido;

      const bgHex = normalizarHex(cfg.customColors.bg, '#F4F5F7');
      const textHex = normalizarHex(cfg.customColors.text, '#18181B');
      const btnHex = normalizarHex(cfg.customColors.btn, '#F48120');
      const logoHex = normalizarHex(cfg.customColors.logo, btnHex);

      el.style.setProperty('--custom-bg', bgHex);
      el.style.setProperty('--custom-text', textHex);
      el.style.setProperty('--custom-btn', btnHex);
      el.style.setProperty('--custom-btn-dark', escurecerHex(btnHex, 14));
      el.style.setProperty('--custom-logo', logoHex);
      return temaResolvido;
    }

    function aplicarVisualDeConfig(cfg) {
      aplicarVariaveisEmElemento(document.body, cfg);

      let corTema = '#F48120';
      if (cfg.palette === 'custom') {
        corTema = normalizarHex(cfg.customColors.btn, '#F48120');
      } else {
        const encontrada = PALETAS_PRE_SALVAS.find(p => p.id === cfg.palette);
        if (encontrada) corTema = encontrada.cor;
      }

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', corTema);

      sincronizarIconesComCor(obterCorLogoAtiva(cfg));
    }

    function atualizarPreviewConfig() {
      const previewArea = document.getElementById('config-preview-area');
      if (!previewArea) return;

      const temaResolvido = resolverTema(rascunhoConfig.theme);
      const bgHex = normalizarHex(rascunhoConfig.customColors.bg, '#F4F5F7');
      const textHex = normalizarHex(rascunhoConfig.customColors.text, '#18181B');
      const btnHex = normalizarHex(rascunhoConfig.customColors.btn, '#F48120');
      const btnDark = escurecerHex(btnHex, 14);
      const logoHex = normalizarHex(rascunhoConfig.customColors.logo, btnHex);

      const prePaleta = PALETAS_PRE_SALVAS.find(p => p.id === rascunhoConfig.palette);
      const corBotao = rascunhoConfig.palette === 'custom' ? btnHex : (prePaleta ? prePaleta.cor : '#F48120');
      const corBotaoDark = rascunhoConfig.palette === 'custom' ? btnDark : escurecerHex(corBotao, 14);
      const corLogoPreview = obterCorLogoAtiva(rascunhoConfig);

      let inlineVars = `--logo-color: ${corLogoPreview};`;
      if (rascunhoConfig.palette === 'custom') {
        inlineVars += `
          --bg-app: ${bgHex};
          --bg-surface: color-mix(in srgb, ${bgHex} 45%, ${textHex} 6%);
          --text-main: ${textHex};
          --text-secondary: color-mix(in srgb, ${textHex} 72%, transparent);
          --border: color-mix(in srgb, ${textHex} 14%, transparent);
          --primary: ${corBotao};
          --primary-dark: ${corBotaoDark};
          --primary-soft: color-mix(in srgb, ${corBotao} 15%, transparent);
          --primary-border: color-mix(in srgb, ${corBotao} 36%, transparent);
          --custom-logo: ${logoHex};
        `;
      }

      previewArea.innerHTML = `
        <div class="preview-box" data-palette="${rascunhoConfig.palette}" data-theme="${temaResolvido}" style="${inlineVars}">
          <div class="preview-card">
            <div class="preview-top">
              <div class="my-natura-logo">
                <svg viewBox="0 0 64 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="height: 26px;">
                  <path d="M32 53C32 53 11 39.2 11 23.5C11 16.2 16.5 11 23.2 11C27.4 11 30.8 13.1 32 16.2C33.2 13.1 36.6 11 40.8 11C47.5 11 53 16.2 53 23.5C53 39.2 32 53 32 53Z" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
                  <text x="32" y="36.5" text-anchor="middle" fill="currentColor" font-family="Inter, sans-serif" font-size="18.5" font-weight="800">S</text>
                </svg>
                <span class="my-natura-wordmark" style="font-size: 0.98rem; color: var(--text-main);">
                  <span class="word-my">My</span>
                  <span class="word-natura">Natura</span>
                </span>
              </div>
              <span class="preview-pill">${rascunhoConfig.theme === 'system' ? `Sistema (${temaResolvido === 'dark' ? 'Escuro' : 'Claro'})` : (temaResolvido === 'dark' ? 'Escuro' : 'Claro')}</span>
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 2px;">
              <span style="font-size: 0.8rem; color: var(--text-secondary);">Logo e botões seguem sua escolha</span>
              <span class="preview-btn"><i data-lucide="sparkles" size="14"></i><span>Botão</span></span>
            </div>
          </div>
        </div>
      `;

      lucide.createIcons({ root: previewArea });
    }

    function selecionarRascunhoPaleta(id) {
      rascunhoConfig.palette = id;
      renderizarControlesConfiguracoes();
    }

    function atualizarRascunhoHex(chave, valor, pickerId = null, textoId = null) {
      const hex = normalizarHex(valor, rascunhoConfig.customColors[chave]);
      rascunhoConfig.customColors[chave] = hex;
      rascunhoConfig.palette = 'custom';

      if (pickerId) {
        const picker = document.getElementById(pickerId);
        if (picker) picker.value = hex;
      }
      if (textoId) {
        const txt = document.getElementById(textoId);
        if (txt && document.activeElement !== txt) txt.value = hex;
      }

      const swatchCustom = document.getElementById('cfg-custom-swatch');
      if (swatchCustom && (chave === 'logo' || chave === 'btn')) {
        swatchCustom.style.background = chave === 'logo' ? hex : normalizarHex(rascunhoConfig.customColors.logo, hex);
      }
      atualizarPreviewConfig();
    }

    function selecionarRascunhoTema(id) {
      rascunhoConfig.theme = id;
      renderizarControlesConfiguracoes();
    }

    function salvarAlteracoesConfiguracoes() {
      prefs = clonarPrefs({
        ...rascunhoConfig,
        onboardingConcluido: true
      });
      salvarPreferencias();
      aplicarVisualDeConfig(prefs);
      renderizarControlesConfiguracoes();
      mostrarToast('Prontinho, Sabrina! Salvei suas escolhas e a cor da logo.');
    }

    function resetarCoresPadrao() {
      rascunhoConfig = clonarPrefs({
        palette: 'natura',
        theme: 'system',
        customColors: { ...PREFS_PADRAO.customColors },
        onboardingConcluido: true
      });
      prefs = clonarPrefs(rascunhoConfig);
      salvarPreferencias();
      aplicarVisualDeConfig(prefs);
      renderizarControlesConfiguracoes();
      mostrarToast('Voltei tudo para as cores padrão!');
    }

    function renderizarControlesConfiguracoes() {
      const paletteArea = document.getElementById('config-palette-area');
      const themeGrid = document.getElementById('config-theme-grid');

      const bgHex = normalizarHex(rascunhoConfig.customColors.bg, '#F4F5F7');
      const textHex = normalizarHex(rascunhoConfig.customColors.text, '#18181B');
      const btnHex = normalizarHex(rascunhoConfig.customColors.btn, '#F48120');
      const logoHex = normalizarHex(rascunhoConfig.customColors.logo, btnHex);

      const ativoHexNoConfig = document.activeElement && document.activeElement.id && document.activeElement.id.startsWith('cfg-hex-');
      if (!ativoHexNoConfig) {
        const botoesPre = PALETAS_PRE_SALVAS.map(p => `
          <button type="button" class="palette-option ${rascunhoConfig.palette === p.id ? 'active' : ''}" onclick="selecionarRascunhoPaleta('${p.id}')">
            <span class="palette-swatch" style="background: ${p.cor};"></span>
            <span>${p.nome}</span>
          </button>
        `).join('');

        const painelHex = rascunhoConfig.palette === 'custom' ? `
          <div class="hex-custom-panel">
            <div class="hex-item">
              <label class="input-label" for="cfg-hex-bg-txt">Fundo da tela (Hex)</label>
              <div class="hex-controls">
                <input id="cfg-hex-bg-pick" type="color" class="hex-color-picker" value="${bgHex}" oninput="atualizarRascunhoHex('bg', this.value, null, 'cfg-hex-bg-txt')">
                <input id="cfg-hex-bg-txt" type="text" class="hex-text-input" maxlength="7" value="${bgHex}" oninput="atualizarRascunhoHex('bg', this.value, 'cfg-hex-bg-pick', null)">
              </div>
            </div>

            <div class="hex-item">
              <label class="input-label" for="cfg-hex-text-txt">Cor das letras (Hex)</label>
              <div class="hex-controls">
                <input id="cfg-hex-text-pick" type="color" class="hex-color-picker" value="${textHex}" oninput="atualizarRascunhoHex('text', this.value, null, 'cfg-hex-text-txt')">
                <input id="cfg-hex-text-txt" type="text" class="hex-text-input" maxlength="7" value="${textHex}" oninput="atualizarRascunhoHex('text', this.value, 'cfg-hex-text-pick', null)">
              </div>
            </div>

            <div class="hex-item">
              <label class="input-label" for="cfg-hex-btn-txt">Cor dos botões (Hex)</label>
              <div class="hex-controls">
                <input id="cfg-hex-btn-pick" type="color" class="hex-color-picker" value="${btnHex}" oninput="atualizarRascunhoHex('btn', this.value, null, 'cfg-hex-btn-txt')">
                <input id="cfg-hex-btn-txt" type="text" class="hex-text-input" maxlength="7" value="${btnHex}" oninput="atualizarRascunhoHex('btn', this.value, 'cfg-hex-btn-pick', null)">
              </div>
            </div>

            <div class="hex-item">
              <label class="input-label" for="cfg-hex-logo-txt">Cor da logo (Hex)</label>
              <div class="hex-controls">
                <input id="cfg-hex-logo-pick" type="color" class="hex-color-picker" value="${logoHex}" oninput="atualizarRascunhoHex('logo', this.value, null, 'cfg-hex-logo-txt')">
                <input id="cfg-hex-logo-txt" type="text" class="hex-text-input" maxlength="7" value="${logoHex}" oninput="atualizarRascunhoHex('logo', this.value, 'cfg-hex-logo-pick', null)">
              </div>
            </div>
          </div>
        ` : '';

        paletteArea.innerHTML = `
          <div class="palette-grid">
            ${botoesPre}
            <button type="button" class="palette-option ${rascunhoConfig.palette === 'custom' ? 'active' : ''}" onclick="selecionarRascunhoPaleta('custom')">
              <span id="cfg-custom-swatch" class="palette-swatch" style="background: ${logoHex};"></span>
              <span>Personalizada (Hex)</span>
            </button>
          </div>
          ${painelHex}
        `;
      }

      themeGrid.innerHTML = TEMAS.map(t => `
        <button type="button" class="segment-btn ${rascunhoConfig.theme === t.id ? 'active' : ''}" onclick="selecionarRascunhoTema('${t.id}')">
          <i data-lucide="${t.icone}" size="15"></i>
          <span>${t.nome}</span>
        </button>
      `).join('');

      atualizarPreviewConfig();
      lucide.createIcons({ root: document.getElementById('aba-configuracoes') });
    }

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (prefs.theme === 'system') aplicarVisualDeConfig(prefs);
        if (rascunhoConfig.theme === 'system') atualizarPreviewConfig();
      });
    }

    

    let etapaAtual = 0;
    const TOTAL_ETAPAS = 3;

    function definirPaletaOnboarding(id) {
      prefs.palette = id;
      rascunhoConfig.palette = id;
      salvarPreferencias();
      aplicarVisualDeConfig(prefs);
      renderizarEtapaOnboarding();
    }

    function atualizarHexOnboarding(chave, valor, pickerId = null, textoId = null) {
      const hex = normalizarHex(valor, prefs.customColors[chave]);
      prefs.customColors[chave] = hex;
      prefs.palette = 'custom';
      rascunhoConfig.customColors[chave] = hex;
      rascunhoConfig.palette = 'custom';
      salvarPreferencias();

      if (pickerId) {
        const picker = document.getElementById(pickerId);
        if (picker) picker.value = hex;
      }
      if (textoId) {
        const txt = document.getElementById(textoId);
        if (txt && document.activeElement !== txt) txt.value = hex;
      }

      aplicarVisualDeConfig(prefs);
    }

    function definirTemaOnboarding(id) {
      prefs.theme = id;
      rascunhoConfig.theme = id;
      salvarPreferencias();
      aplicarVisualDeConfig(prefs);
      renderizarEtapaOnboarding();
    }

    function gerarBlocoPaletaOnboardingHtml() {
      const bgHex = normalizarHex(prefs.customColors.bg, '#F4F5F7');
      const textHex = normalizarHex(prefs.customColors.text, '#18181B');
      const btnHex = normalizarHex(prefs.customColors.btn, '#F48120');
      const logoHex = normalizarHex(prefs.customColors.logo, btnHex);

      const botoesPre = PALETAS_PRE_SALVAS.map(p => `
        <button type="button" class="palette-option ${prefs.palette === p.id ? 'active' : ''}" onclick="definirPaletaOnboarding('${p.id}')">
          <span class="palette-swatch" style="background: ${p.cor};"></span>
          <span>${p.nome}</span>
        </button>
      `).join('');

      const painelHex = prefs.palette === 'custom' ? `
        <div class="hex-custom-panel">
          <div class="hex-item">
            <label class="input-label" for="onb-hex-bg-txt">Fundo da tela (Hex)</label>
            <div class="hex-controls">
              <input id="onb-hex-bg-pick" type="color" class="hex-color-picker" value="${bgHex}" oninput="atualizarHexOnboarding('bg', this.value, null, 'onb-hex-bg-txt')">
              <input id="onb-hex-bg-txt" type="text" class="hex-text-input" maxlength="7" value="${bgHex}" oninput="atualizarHexOnboarding('bg', this.value, 'onb-hex-bg-pick', null)">
            </div>
          </div>

          <div class="hex-item">
            <label class="input-label" for="onb-hex-text-txt">Cor das letras (Hex)</label>
            <div class="hex-controls">
              <input id="onb-hex-text-pick" type="color" class="hex-color-picker" value="${textHex}" oninput="atualizarHexOnboarding('text', this.value, null, 'onb-hex-text-txt')">
              <input id="onb-hex-text-txt" type="text" class="hex-text-input" maxlength="7" value="${textHex}" oninput="atualizarHexOnboarding('text', this.value, 'onb-hex-text-pick', null)">
            </div>
          </div>

          <div class="hex-item">
            <label class="input-label" for="onb-hex-btn-txt">Cor dos botões (Hex)</label>
            <div class="hex-controls">
              <input id="onb-hex-btn-pick" type="color" class="hex-color-picker" value="${btnHex}" oninput="atualizarHexOnboarding('btn', this.value, null, 'onb-hex-btn-txt')">
              <input id="onb-hex-btn-txt" type="text" class="hex-text-input" maxlength="7" value="${btnHex}" oninput="atualizarHexOnboarding('btn', this.value, 'onb-hex-btn-pick', null)">
            </div>
          </div>

          <div class="hex-item">
            <label class="input-label" for="onb-hex-logo-txt">Cor da logo (Hex)</label>
            <div class="hex-controls">
              <input id="onb-hex-logo-pick" type="color" class="hex-color-picker" value="${logoHex}" oninput="atualizarHexOnboarding('logo', this.value, null, 'onb-hex-logo-txt')">
              <input id="onb-hex-logo-txt" type="text" class="hex-text-input" maxlength="7" value="${logoHex}" oninput="atualizarHexOnboarding('logo', this.value, 'onb-hex-logo-pick', null)">
            </div>
          </div>
        </div>
      ` : '';

      return `
        <div class="palette-grid">
          ${botoesPre}
          <button type="button" class="palette-option ${prefs.palette === 'custom' ? 'active' : ''}" onclick="definirPaletaOnboarding('custom')">
            <span class="palette-swatch" style="background: ${logoHex};"></span>
            <span>Do meu jeito (Hex)</span>
          </button>
        </div>
        ${painelHex}
      `;
    }

    function abrirOnboarding(etapaInicial = 0) {
      etapaAtual = etapaInicial;
      aplicarVisualDeConfig(prefs);
      document.body.classList.add('onboarding-locked');
      document.getElementById('tela-onboarding').classList.add('open');
      renderizarEtapaOnboarding();
    }

    function concluirOnboarding() {
      prefs.onboardingConcluido = true;
      rascunhoConfig = clonarPrefs(prefs);
      salvarPreferencias();
      document.getElementById('tela-onboarding').classList.remove('open');
      document.body.classList.remove('onboarding-locked');
      renderizarControlesConfiguracoes();
      mostrarToast('Pronto, Sabrina! Tudo no lugar pra você.');
    }

    function proximoPasso() {
      if (etapaAtual < TOTAL_ETAPAS - 1) {
        etapaAtual += 1;
        renderizarEtapaOnboarding();
      } else {
        concluirOnboarding();
      }
    }

    function passoAnterior() {
      if (etapaAtual > 0) {
        etapaAtual -= 1;
        renderizarEtapaOnboarding();
      } else {
        concluirOnboarding();
      }
    }

    function renderizarEtapaOnboarding() {
      const dotsEl = document.getElementById('onboarding-dots');
      const contentEl = document.getElementById('onboarding-step-content');
      const btnVoltar = document.getElementById('onboarding-btn-voltar');
      const btnAvancar = document.getElementById('onboarding-btn-avancar');

      dotsEl.innerHTML = Array.from({ length: TOTAL_ETAPAS }, (_, idx) =>
        `<div class="step-dot ${idx <= etapaAtual ? 'active' : ''}"></div>`
      ).join('');

      btnVoltar.textContent = etapaAtual === 0 ? 'Pular' : 'Voltar';
      btnAvancar.innerHTML = etapaAtual === TOTAL_ETAPAS - 1
        ? '<i data-lucide="heart" size="18"></i><span>Entrar no meu cantinho</span>'
        : '<span>Continuar</span><i data-lucide="arrow-right" size="18"></i>';

      if (etapaAtual === 0) {
        contentEl.innerHTML = `
          <div style="margin-bottom: 6px;">
            <div class="my-natura-logo">
              <svg viewBox="0 0 64 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M32 53C32 53 11 39.2 11 23.5C11 16.2 16.5 11 23.2 11C27.4 11 30.8 13.1 32 16.2C33.2 13.1 36.6 11 40.8 11C47.5 11 53 16.2 53 23.5C53 39.2 32 53 32 53Z" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
                <text x="32" y="36.5" text-anchor="middle" fill="currentColor" font-family="Inter, sans-serif" font-size="18.5" font-weight="800">S</text>
              </svg>
              <span class="my-natura-wordmark">
                <span class="word-my">My</span>
                <span class="word-natura">Natura</span>
              </span>
            </div>
          </div>
          <div class="step-badge"><i data-lucide="heart" size="13"></i><span>Oi, Sabrina! Fiz isso pensando em você</span></div>
          <h1 id="onboarding-title" class="onboarding-title">Seu cantinho pra cuidar das suas vendas, Sabrina</h1>
          <p class="onboarding-desc">
            Eu montei esse espaço bem levinho pra você não precisar ficar caçando anotação perdida. Aqui dá pra ver o que você tem em estoque, dar uma olhada rápida no site e acompanhar quem ainda vai te pagar — tudo do seu jeito.
          </p>
        `;
      } else if (etapaAtual === 1) {
        contentEl.innerHTML = `
          <div class="step-badge"><i data-lucide="palette" size="13"></i><span>Passo 1 de 2 • Sua cara</span></div>
          <h2 id="onboarding-title" class="onboarding-title">Qual cor você quer ver por aqui, Sabrina?</h2>
          <p class="onboarding-desc" style="margin-bottom: 10px;">
            Pode ir numa das opções prontas ou escolher as cores que você mais gosta pro fundo, pras letras, pros botões e pra logo.
          </p>
          ${gerarBlocoPaletaOnboardingHtml()}
        `;
      } else {
        contentEl.innerHTML = `
          <div class="step-badge"><i data-lucide="sun-moon" size="13"></i><span>Passo 2 de 2 • Clima da tela</span></div>
          <h2 id="onboarding-title" class="onboarding-title">Prefere a tela mais clarinha ou escurinha?</h2>
          <p class="onboarding-desc" style="margin-bottom: 12px;">
            Se deixar no padrão do sistema, ela já segue o jeito do seu celular sozinha. Depois você muda quando quiser!
          </p>
          <div class="segment-grid-3">
            ${TEMAS.map(t => `
              <button type="button" class="segment-btn ${prefs.theme === t.id ? 'active' : ''}" onclick="definirTemaOnboarding('${t.id}')">
                <i data-lucide="${t.icone}" size="15"></i>
                <span>${t.nome}</span>
              </button>
            `).join('')}
          </div>
        `;
      }

      lucide.createIcons({ root: document.getElementById('tela-onboarding') });
    }


    function mostrarToast(mensagem, tipo = 'sucesso') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      toast.className = 'toast';

      const icone = tipo === 'sucesso' ? 'check-circle-2' : (tipo === 'info' ? 'info' : 'trash-2');
      const corIcone = tipo === 'sucesso' ? '#4ADE80' : (tipo === 'info' ? '#FB923C' : '#F87171');

      toast.innerHTML = `
        <i data-lucide="${icone}" size="18" style="color: ${corIcone}; flex-shrink: 0;"></i>
        <span>${mensagem}</span>
      `;
      container.appendChild(toast);
      lucide.createIcons({ root: toast });

      setTimeout(() => {
        toast.classList.add('hiding');
        toast.addEventListener('animationend', () => toast.remove());
      }, 2800);
    }

    let acaoConfirmadaCallback = null;

    function abrirConfirmacao(titulo, mensagem, callback) {
      document.getElementById('confirm-titulo').textContent = titulo;
      document.getElementById('confirm-mensagem').textContent = mensagem;
      acaoConfirmadaCallback = callback;
      document.getElementById('modal-confirm').classList.add('open');
    }

    function fecharConfirmacao() {
      document.getElementById('modal-confirm').classList.remove('open');
      acaoConfirmadaCallback = null;
    }

    document.getElementById('confirm-btn-ok').addEventListener('click', () => {
      if (acaoConfirmadaCallback) acaoConfirmadaCallback();
      fecharConfirmacao();
    });

    function abrirModalIOS() {
      document.getElementById('modal-ios').classList.add('open');
    }

    function fecharModalIOS() {
      document.getElementById('modal-ios').classList.remove('open');
    }

    function fecharDetalhesVenda() {
      document.getElementById('modal-detalhes-venda').classList.remove('open');
    }


    const subtitulos = {
      'aba-estoque': 'Oi, Sabrina! Seu estoque & vendas',
      'aba-consulta': 'Espiando o site da Natura',
      'aba-vendas': 'Quem ainda vai te pagar',
      'aba-configuracoes': 'Deixando do seu jeito'
    };

    function toggleSidebar(abrir) {
      const drawer = document.getElementById('sidebar-drawer');
      const backdrop = document.getElementById('sidebar-backdrop');
      if (abrir) {
        drawer.classList.add('open');
        backdrop.classList.add('open');
      } else {
        drawer.classList.remove('open');
        backdrop.classList.remove('open');
      }
    }

    function navegarPara(idAba) {
      if (idAba === 'aba-configuracoes') {
        rascunhoConfig = clonarPrefs(prefs);
        renderizarControlesConfiguracoes();
      }
      document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
      document.getElementById(idAba).classList.add('active');

      document.querySelectorAll('.sidebar-link, .bottom-nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.target === idAba);
      });

      document.getElementById('header-subtitle').textContent = subtitulos[idAba] || '';
      toggleSidebar(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    let touchStartX = 0;
    document.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    document.addEventListener('touchend', e => {
      const touchEndX = e.changedTouches[0].screenX;
      const diffX = touchEndX - touchStartX;
      if (touchStartX < 35 && diffX > 70) toggleSidebar(true);
      if (diffX < -70) toggleSidebar(false);
    }, { passive: true });

 

    let estoque = JSON.parse(localStorage.getItem('estoqueNatura')) || [];
    let historico = JSON.parse(localStorage.getItem('historicoNatura')) || [];
    let listaVendas = JSON.parse(localStorage.getItem('fiadoNatura')) || [];

    function salvarDados() {
      localStorage.setItem('estoqueNatura', JSON.stringify(estoque));
      localStorage.setItem('historicoNatura', JSON.stringify(historico));
      localStorage.setItem('fiadoNatura', JSON.stringify(listaVendas));
    }

    function formatarMoeda(valor) {
      return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function formatarDataBR(dataISO) {
      if (!dataISO || !dataISO.includes('-')) return dataISO || '—';
      const [ano, mes, dia] = dataISO.split('-');
      return `${dia}/${mes}/${ano}`;
    }

    function gerarCronogramaParcelas(dataInicialISO, qtdParcelas, valorTotal) {
      const parcelas = [];
      const [ano, mes, dia] = dataInicialISO.split('-').map(Number);
      const valorParcela = valorTotal / qtdParcelas;

      for (let i = 0; i < qtdParcelas; i++) {
        const alvoMes = (mes - 1) + i;
        const anoCalc = ano + Math.floor(alvoMes / 12);
        const mesCalc = alvoMes % 12;
        const ultimoDiaMes = new Date(anoCalc, mesCalc + 1, 0).getDate();
        const diaCalc = Math.min(dia, ultimoDiaMes);
        const dataObj = new Date(anoCalc, mesCalc, diaCalc);
        const iso = `${anoCalc}-${String(mesCalc + 1).padStart(2, '0')}-${String(diaCalc).padStart(2, '0')}`;

        parcelas.push({
          numero: i + 1,
          dataISO: iso,
          dataBR: formatarDataBR(iso),
          dataObj,
          valor: valorParcela
        });
      }
      return parcelas;
    }

    
    const listaEstoqueEl = document.getElementById('lista-estoque');
    const inputBusca = document.getElementById('busca');

    function renderizarEstoque(filtro = '') {
      listaEstoqueEl.innerHTML = '';

      let totalUnidades = 0;
      let lucroGeral = 0;

      estoque.forEach(item => {
        const qtd = Number(item.quantidade) || 1;
        const custo = Number(item.precoPago) || 0;
        const venda = Number(item.precoVenda) || 0;
        totalUnidades += qtd;
        lucroGeral += (venda - custo) * qtd;
      });

      document.getElementById('kpi-total-itens').textContent = `${totalUnidades} un.`;
      document.getElementById('kpi-lucro-total').textContent = formatarMoeda(lucroGeral);

      const filtrados = estoque
        .map((item, originalIndex) => ({ ...item, originalIndex }))
        .filter(item => item.nome.toLowerCase().includes(filtro.toLowerCase()));

      if (filtrados.length === 0) {
        listaEstoqueEl.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon"><i data-lucide="package-open" size="24"></i></div>
            <h3>Nada por aqui ainda</h3>
            <p>${estoque.length === 0 ? 'Anote o primeiro produto ali em cima, Sabrina!' : 'Não achei nada com esse nome.'}</p>
          </div>
        `;
        lucide.createIcons({ root: listaEstoqueEl });
        return;
      }

      filtrados.forEach(item => {
        const qtd = Number(item.quantidade) || 1;
        const custo = Number(item.precoPago) || 0;
        const venda = Number(item.precoVenda) || 0;
        const lucroItem = (venda - custo) * qtd;
        const urlNatura = `https://www.natura.com.br/s/produtos?busca=${encodeURIComponent(item.nome)}`;

        const card = document.createElement('article');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div>
              <div class="item-title">${item.nome}</div>
              <div class="item-subtitle">
                <i data-lucide="package" size="13"></i>
                <span>${qtd} ${qtd === 1 ? 'unidade' : 'unidades'}</span>
              </div>
            </div>
            <a href="${urlNatura}" target="_blank" class="btn-chip btn-chip-orange">
              <i data-lucide="external-link" size="14"></i>
              <span>Ver no Site</span>
            </a>
          </div>

          <div class="item-metrics">
            <div class="metric-box">
              <span>Você pagou</span>
              <strong>${formatarMoeda(custo)}</strong>
            </div>
            <div class="metric-box">
              <span>Preço de venda</span>
              <strong>${formatarMoeda(venda)}</strong>
            </div>
            <div class="metric-box">
              <span>Vai sobrar</span>
              <strong class="profit">${formatarMoeda(lucroItem)}</strong>
            </div>
          </div>

          <div class="item-card-actions">
            <div class="qty-stepper">
              <button class="stepper-btn" onclick="alterarQtd(${item.originalIndex}, -1)" aria-label="Diminuir">
                <i data-lucide="minus" size="15"></i>
              </button>
              <span class="stepper-value">${qtd}</span>
              <button class="stepper-btn" onclick="alterarQtd(${item.originalIndex}, 1)" aria-label="Aumentar">
                <i data-lucide="plus" size="15"></i>
              </button>
            </div>

            <button class="btn-chip btn-chip-danger" onclick="solicitarRemocaoProduto(${item.originalIndex})" aria-label="Excluir">
              <i data-lucide="trash-2" size="16"></i>
            </button>
          </div>
        `;
        listaEstoqueEl.appendChild(card);
      });

      lucide.createIcons({ root: listaEstoqueEl });
    }

    document.getElementById('produto-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('nome').value.trim();
      const qtdRaw = document.getElementById('quantidade').value;
      const custoRaw = document.getElementById('precoPago').value;
      const vendaRaw = document.getElementById('precoVenda').value;

      estoque.unshift({
        nome,
        quantidade: qtdRaw !== '' ? Math.max(1, parseInt(qtdRaw, 10)) : 1,
        precoPago: custoRaw !== '' ? parseFloat(custoRaw) : 0,
        precoVenda: parseFloat(vendaRaw)
      });

      salvarDados();
      renderizarEstoque(inputBusca.value);
      e.target.reset();
      mostrarToast(`Anotado: ${nome} entrou no seu estoque!`);
    });

    function alterarQtd(index, delta) {
      const item = estoque[index];
      const atual = Number(item.quantidade) || 1;
      if (atual + delta <= 0) {
        solicitarRemocaoProduto(index);
        return;
      }
      item.quantidade = atual + delta;
      salvarDados();
      renderizarEstoque(inputBusca.value);
    }

    function solicitarRemocaoProduto(index) {
      const item = estoque[index];
      abrirConfirmacao(
        'Tirar do estoque',
        `Quer mesmo tirar "${item.nome}" do seu estoque, Sabrina?`,
        () => {
          estoque.splice(index, 1);
          salvarDados();
          renderizarEstoque(inputBusca.value);
          mostrarToast('Tirei o produto do seu estoque.', 'remocao');
        }
      );
    }

    inputBusca.addEventListener('input', (e) => renderizarEstoque(e.target.value));

  
    const listaHistoricoEl = document.getElementById('lista-historico');

    function renderizarHistorico() {
      listaHistoricoEl.innerHTML = '';

      if (historico.length === 0) {
        listaHistoricoEl.innerHTML = `
          <p style="font-size: 0.86rem; color: var(--text-muted); text-align: center; padding: 12px 0;">
            Ainda não tem nenhuma busca aqui.
          </p>
        `;
        return;
      }

      historico.forEach(termo => {
        const urlNatura = `https://www.natura.com.br/s/produtos?busca=${encodeURIComponent(termo)}`;
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
          <span class="history-term">${termo}</span>
          <div class="action-group">
            <a href="${urlNatura}" target="_blank" class="btn-chip btn-chip-orange" aria-label="Abrir no site">
              <i data-lucide="external-link" size="15"></i>
            </a>
            <button class="btn-chip btn-chip-success" onclick="enviarParaCadastro('${termo.replace(/'/g, "\\'")}')">
              <i data-lucide="plus" size="15"></i>
              <span>Puxar pro Estoque</span>
            </button>
          </div>
        `;
        listaHistoricoEl.appendChild(div);
      });

      lucide.createIcons({ root: listaHistoricoEl });
    }

    document.getElementById('consulta-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('termo-consulta');
      const termo = input.value.trim();
      if (!termo) return;

      historico = [termo, ...historico.filter(i => i.toLowerCase() !== termo.toLowerCase())].slice(0, 8);
      salvarDados();
      renderizarHistorico();

      window.open(`https://www.natura.com.br/s/produtos?busca=${encodeURIComponent(termo)}`, '_blank');
      input.value = '';
    });

    function enviarParaCadastro(termo) {
      navegarPara('aba-estoque');
      document.getElementById('nome').value = termo;
      document.getElementById('precoVenda').focus();
      mostrarToast('Já coloquei o nome lá pra você!', 'info');
    }

 
    const listaVendasEl = document.getElementById('lista-vendas-cards');

    function abrirDetalhesVenda(index) {
      const venda = listaVendas[index];
      if (!venda) return;

      const valorTotal = Number(venda.valor) || 0;
      const qtdParcelas = Math.min(4, Math.max(1, Number(venda.parcelas) || 1));
      const cronograma = gerarCronogramaParcelas(venda.dataPagamento, qtdParcelas, valorTotal);
      const produtoDesc = (venda.produto || 'Não informado').trim();
      const obs = (venda.observacao || '').trim();

      const parcelasHtml = cronograma.map(p => `
        <div class="installment-item">
          <span><strong>${p.numero}ª parcela</strong> • ${p.dataBR}</span>
          <strong>${formatarMoeda(p.valor)}</strong>
        </div>
      `).join('');

      const container = document.getElementById('detalhes-venda-conteudo');
      container.innerHTML = `
        <div class="detail-row">
          <span>Quem comprou</span>
          <strong>${venda.nome} (${venda.telefone})</strong>
        </div>
        <div class="detail-row">
          <span>O que levou</span>
          <strong>${produtoDesc}</strong>
        </div>
        <div class="form-row">
          <div class="detail-row">
            <span>Valor Total</span>
            <strong>${formatarMoeda(valorTotal)}</strong>
          </div>
          <div class="detail-row">
            <span>Parcelamento</span>
            <strong>${qtdParcelas === 1 ? '1x (À vista)' : `${qtdParcelas}x de ${formatarMoeda(valorTotal / qtdParcelas)}`}</strong>
          </div>
        </div>
        <div class="detail-row">
          <span>Datas Combinadas</span>
          <div class="installment-list">${parcelasHtml}</div>
        </div>
        <div class="detail-row">
          <span>Lembrete</span>
          <strong>${obs || 'Sem lembrete extra'}</strong>
        </div>
      `;

      document.getElementById('modal-detalhes-venda').classList.add('open');
      lucide.createIcons({ root: container });
    }

    function renderizarVendas() {
      listaVendasEl.innerHTML = '';
      let somaTotal = 0;

      listaVendas.sort((a, b) => new Date(a.dataPagamento) - new Date(b.dataPagamento));

      document.getElementById('kpi-clientes-vendas').textContent = listaVendas.length;

      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);

      if (listaVendas.length === 0) {
        document.getElementById('valor-total-vendas').textContent = formatarMoeda(0);
        listaVendasEl.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon"><i data-lucide="shopping-bag" size="24"></i></div>
            <h3>Nenhuma venda pendente</h3>
            <p>Quando fechar uma venda, anote aqui pra não esquecer de ninguém.</p>
          </div>
        `;
        lucide.createIcons({ root: listaVendasEl });
        return;
      }

      listaVendas.forEach((venda, index) => {
        const valorVenda = Number(venda.valor) || 0;
        const qtdParcelas = Math.min(4, Math.max(1, Number(venda.parcelas) || 1));
        const cronograma = gerarCronogramaParcelas(venda.dataPagamento, qtdParcelas, valorVenda);
        somaTotal += valorVenda;

        const [ano, mes, dia] = venda.dataPagamento.split('-').map(Number);
        const dataFormatada = formatarDataBR(venda.dataPagamento);
        const dataVencimento = new Date(ano, mes - 1, dia);
        const obs = (venda.observacao || '').trim();
        const produtoDesc = (venda.produto || '').trim();

        let badgeHtml = `<span class="badge badge-prazo"><i data-lucide="clock" size="12"></i> Tá no prazo</span>`;
        if (dataVencimento < hoje) {
          badgeHtml = `<span class="badge badge-atrasado"><i data-lucide="alert-triangle" size="12"></i> Passou da data</span>`;
        } else if (dataVencimento.getTime() === hoje.getTime()) {
          badgeHtml = `<span class="badge badge-hoje"><i data-lucide="bell-ring" size="12"></i> É hoje!</span>`;
        }

        const telLimpo = venda.telefone.replace(/\D/g, '');
        const listaDatasTexto = cronograma.map(p => `${p.numero}ª: ${p.dataBR}`).join(', ');
        const textoProduto = produtoDesc ? ` sobre ${produtoDesc}` : '';
        const textoObs = obs ? ` (${obs})` : '';
        const msgWhats = encodeURIComponent(
          `Oi ${venda.nome}, tudo bem? Aqui é a Sabrina! Passando só pra lembrar da sua compra Natura${textoProduto} no valor total de ${formatarMoeda(valorVenda)} em ${qtdParcelas}x (${listaDatasTexto})${textoObs}.`
        );
        const urlWhats = `https://wa.me/55${telLimpo}?text=${msgWhats}`;

        const card = document.createElement('article');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-top">
            <div>
              <div class="item-title">${venda.nome}</div>
              <div class="item-subtitle">
                <i data-lucide="shopping-bag" size="13"></i>
                <span>${produtoDesc || venda.telefone}</span>
              </div>
            </div>
            ${badgeHtml}
          </div>

          <div class="item-metrics-2x2">
            <div class="metric-box">
              <span>Valor Total</span>
              <strong>${formatarMoeda(valorVenda)}</strong>
            </div>
            <div class="metric-box">
              <span>Parcelas</span>
              <strong>${qtdParcelas}x de ${formatarMoeda(valorVenda / qtdParcelas)}</strong>
            </div>
            <div class="metric-box">
              <span>1ª Data</span>
              <strong>${dataFormatada}</strong>
            </div>
            <div class="metric-box">
              <span>Lembrete</span>
              <strong>${obs || '—'}</strong>
            </div>
          </div>

          <div class="item-card-actions">
            <button class="btn-chip btn-chip-neutral" onclick="abrirDetalhesVenda(${index})">
              <i data-lucide="eye" size="15"></i>
              <span>Ver Tudo</span>
            </button>

            <div class="action-group">
              <a href="${urlWhats}" target="_blank" class="btn-chip btn-chip-whats">
                <i data-lucide="message-circle" size="15"></i>
                <span>WhatsApp</span>
              </a>
              <button class="btn-chip btn-chip-success" onclick="solicitarQuitacaoVenda(${index})">
                <i data-lucide="check-circle" size="15"></i>
                <span>Já Pagou</span>
              </button>
            </div>
          </div>
        `;
        listaVendasEl.appendChild(card);
      });

      document.getElementById('valor-total-vendas').textContent = formatarMoeda(somaTotal);
      lucide.createIcons({ root: listaVendasEl });
    }

    document.getElementById('vendas-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = document.getElementById('cliente-nome').value.trim();
      listaVendas.push({
        nome,
        telefone: document.getElementById('cliente-telefone').value.trim(),
        produto: document.getElementById('cliente-produto').value.trim(),
        valor: parseFloat(document.getElementById('cliente-valor').value),
        parcelas: parseInt(document.getElementById('cliente-parcelas').value, 10) || 1,
        dataPagamento: document.getElementById('cliente-data').value,
        observacao: document.getElementById('cliente-obs').value.trim()
      });
      salvarDados();
      renderizarVendas();
      e.target.reset();
      document.getElementById('cliente-parcelas').value = '1';
      mostrarToast(`Anotei a venda pra ${nome}!`);
    });

    function solicitarQuitacaoVenda(index) {
      const venda = listaVendas[index];
      abrirConfirmacao(
        'Marcar como pago',
        `Confirmar que ${venda.nome} já pagou os ${formatarMoeda(venda.valor)}?`,
        () => {
          listaVendas.splice(index, 1);
          salvarDados();
          renderizarVendas();
          mostrarToast(`Boa! Venda de ${venda.nome} marcada como paga.`);
        }
      );
    }


    aplicarVisualDeConfig(prefs);
    renderizarControlesConfiguracoes();
    renderizarEstoque();
    renderizarHistorico();
    renderizarVendas();
    lucide.createIcons();

    if (!prefs.onboardingConcluido) {
      abrirOnboarding(0);
    }