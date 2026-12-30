/* PCM Pro — instalação como app (PWA) e atualização offline */
(function () {
  'use strict';

  const DISMISS_KEY = 'pcm_pro_instalar_dispensado_em';
  const DISMISS_DAYS = 30;
  let deferredPrompt = null;

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const isIOS = () =>
    /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);

  function dismissedRecently() {
    try {
      const when = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return when && (Date.now() - when) < DISMISS_DAYS * 24 * 60 * 60 * 1000;
    } catch (e) {
      return false;
    }
  }

  function rememberDismissal() {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) { /* sem armazenamento */ }
  }

  function removeBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (banner) banner.remove();
  }

  function showBanner(html, onAction, force) {
    if (!force && (isStandalone() || dismissedRecently())) return;
    removeBanner();
    const banner = document.createElement('div');
    banner.id = 'pwa-install-banner';
    banner.className = 'pwa-install-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Instalar o PCM Pro');
    banner.innerHTML = html;
    document.body.appendChild(banner);

    const action = banner.querySelector('[data-pwa-action]');
    if (action && onAction) action.addEventListener('click', onAction);
    const close = banner.querySelector('[data-pwa-close]');
    if (close) close.addEventListener('click', () => { rememberDismissal(); removeBanner(); });
  }

  function showInstallButton() {
    showBanner(
      '<img src="icon-192.png" alt="" class="pwa-install-icon">' +
      '<div class="pwa-install-text"><strong>Instalar o PCM Pro</strong>' +
      '<span>Ícone na tela inicial, tela cheia e uso offline.</span></div>' +
      '<button type="button" class="pwa-install-btn" data-pwa-action>Instalar</button>' +
      '<button type="button" class="pwa-install-close" data-pwa-close aria-label="Agora não">&times;</button>',
      async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice.catch(() => null);
        deferredPrompt = null;
        removeBanner();
        if (!choice || choice.outcome !== 'accepted') rememberDismissal();
      }
    );
  }

  function showIOSInstructions() {
    showBanner(
      '<img src="icon-192.png" alt="" class="pwa-install-icon">' +
      '<div class="pwa-install-text"><strong>Instalar o PCM Pro</strong>' +
      '<span>Toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.</span></div>' +
      '<button type="button" class="pwa-install-close" data-pwa-close aria-label="Agora não">&times;</button>',
      null
    );
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    showInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    removeBanner();
  });

  document.addEventListener('DOMContentLoaded', () => {
    if (isIOS() && !isStandalone()) {
      // Pequena espera para não cobrir a tela de login logo na abertura.
      setTimeout(showIOSInstructions, 1200);
    }
  });


  // ---- Botão permanente "Baixar / Instalar app" ----
  // No iPhone não existe prompt automático: só Safari > Compartilhar >
  // Adicionar à Tela de Início. No Android/PC, usa o prompt do Chrome
  // quando ele existe; senão, mostra o caminho do menu do navegador.
  // Este botão ignora o "agora não" do banner: quem tocou quer instalar.
  const isIOSSafari = () => isIOS() && /safari/i.test(navigator.userAgent) &&
    !/crios|fxios|edgios|opios/i.test(navigator.userAgent);

  function instrucoesInstalacao() {
    if (isIOS()) {
      return isIOSSafari()
        ? 'No iPhone: toque em <b>Compartilhar</b> (quadrado com seta, embaixo) e depois em <b>Adicionar à Tela de Início</b> &gt; <b>Adicionar</b>.'
        : 'No iPhone, abra este endereço no <b>Safari</b> (não dentro de outro app), toque em <b>Compartilhar</b> e depois em <b>Adicionar à Tela de Início</b>.';
    }
    if (/android/i.test(navigator.userAgent)) {
      return 'No Android: toque no menu <b>⋮</b> do Chrome e em <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>).';
    }
    return 'No computador: clique no ícone de <b>instalar</b> na barra de endereço do Chrome/Edge, ou no menu <b>⋮</b> &gt; <b>Instalar PCM Pro</b>.';
  }

  async function instalarApp() {
    if (isStandalone()) { alert('O PCM Pro já está instalado neste aparelho.'); return; }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => null);
      deferredPrompt = null;
      removeBanner();
      if (choice && choice.outcome === 'accepted') return;
    }
    showBanner(
      '<img src="icon-192.png" alt="" class="pwa-install-icon">' +
      '<div class="pwa-install-text"><strong>Baixar / Instalar o PCM Pro</strong>' +
      '<span>' + instrucoesInstalacao() + '</span></div>' +
      '<button type="button" class="pwa-install-close" data-pwa-close aria-label="Fechar">&times;</button>',
      null, true
    );
  }
  window.instalarAppPCM = instalarApp;

  function wireInstallButtons() {
    document.querySelectorAll('[data-instalar-app]').forEach((btn) => {
      if (btn.dataset.instalarLigado) return;
      btn.dataset.instalarLigado = '1';
      btn.addEventListener('click', instalarApp);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireInstallButtons);
  } else { wireInstallButtons(); }

  // ---- Botão "Atualizar app" (login e Configurações) ----
  // Força a busca da versão mais recente quando o aviso automático não
  // aparece. Nunca apaga localStorage/dados do usuário: só mexe no
  // service worker e nos caches do app (pcm-pro-*).
  const UPDATE_MSG_KEY = 'pcm_pro_atualizacao_msg';
  // O aviso de nova versão é por VERSÃO do service worker: fechar ou
  // atualizar guarda a identidade daquela versão e ela não reaparece
  // ao recarregar/trocar de tela. Só uma versão diferente avisa de novo.
  const UPDATE_DISMISSED_KEY = 'pcm_pro_update_banner_dispensado_versao';
  const UPDATE_HANDLED_KEY = 'pcm_pro_update_banner_atualizado_versao';
  const UPDATE_RELOAD_KEY = 'pcm_pro_update_reload_versao';
  let updatingApp = false;
  let swRegistration = null;
  let reloadAgendado = false;
  let ativandoAtualizacao = false;
  let identificandoBanner = false;

  function recarregarUmaVez() {
    if (reloadAgendado) return;
    reloadAgendado = true;
    window.location.reload();
  }

  function lerVersaoGuardada(chave) {
    try { return localStorage.getItem(chave) || ''; } catch (e) { return ''; }
  }

  function guardarVersao(chave, versao) {
    try { if (versao) localStorage.setItem(chave, versao); } catch (e) { /* sem armazenamento */ }
  }

  // Pergunta a versão ao service worker (ele responde o nome do cache).
  // Worker antigo, sem essa resposta, cai na identidade "desconhecida":
  // fechar o aviso dele também não faz o aviso voltar no reload, e a
  // próxima versão (que já responde) volta a avisar normalmente.
  function versaoWorker(worker) {
    return new Promise((resolve) => {
      if (!worker || typeof MessageChannel === 'undefined') { resolve(''); return; }
      let pronto = false;
      const canal = new MessageChannel();
      const timer = setTimeout(() => { if (!pronto) { pronto = true; resolve(''); } }, 800);
      canal.port1.onmessage = (event) => {
        if (pronto) return;
        pronto = true;
        clearTimeout(timer);
        resolve(event.data && event.data.version ? String(event.data.version) : '');
      };
      try {
        worker.postMessage({ type: 'GET_VERSION' }, [canal.port2]);
      } catch (e) {
        clearTimeout(timer);
        resolve('');
      }
    });
  }

  async function identificarAtualizacao(worker) {
    const controller = ('serviceWorker' in navigator) ? navigator.serviceWorker.controller : null;
    const versoes = await Promise.all([versaoWorker(worker), versaoWorker(controller)]);
    return {
      identidade: versoes[0] || ('desconhecida:' + ((worker && worker.scriptURL) || 'sw.js')),
      versaoWaiting: versoes[0],
      versaoController: versoes[1]
    };
  }

  function bannerAtualizacaoSuprimido(identidade) {
    return Boolean(identidade) &&
      (identidade === lerVersaoGuardada(UPDATE_DISMISSED_KEY) ||
       identidade === lerVersaoGuardada(UPDATE_HANDLED_KEY));
  }

  function removeUpdateBanner() {
    const banner = document.getElementById('pwa-update-banner');
    if (banner) banner.remove();
  }

  // Ativa a versão nova e recarrega UMA vez: pelo controllerchange,
  // quando o worker novo assume, ou pelo prazo de segurança se esse
  // evento não vier. A identidade fica guardada antes, então mesmo
  // se algo travar o aviso daquela versão não volta em loop; o botão
  // Atualizar app continua podendo tentar de novo, a pedido do usuário.
  function ativarWorkerERecarregar(worker, identidade, mensagem) {
    if (ativandoAtualizacao) return;
    ativandoAtualizacao = true;
    guardarVersao(UPDATE_HANDLED_KEY, identidade);
    try { sessionStorage.setItem(UPDATE_RELOAD_KEY, identidade || ''); } catch (e) { /* sem armazenamento */ }
    removeUpdateBanner();
    if (mensagem) {
      rememberUpdateMessage(mensagem);
      setUpdateStatus(mensagem);
    }
    setTimeout(recarregarUmaVez, 1800);
    try { worker.postMessage({ type: 'SKIP_WAITING' }); } catch (e) { /* recarrega pelo prazo */ }
  }

  function updateButtons() {
    return Array.prototype.slice.call(document.querySelectorAll('[data-atualizar-app]'));
  }

  function setUpdateStatus(message) {
    document.querySelectorAll('[data-atualizar-status]').forEach((el) => {
      el.textContent = message || '';
    });
  }

  function setUpdatingUI(updating) {
    updateButtons().forEach((btn) => {
      if (!btn.dataset.rotuloOriginal) btn.dataset.rotuloOriginal = btn.innerHTML;
      btn.disabled = updating;
      btn.innerHTML = updating
        ? '<i class="fas fa-sync-alt fa-spin"></i> Atualizando...'
        : btn.dataset.rotuloOriginal;
    });
  }

  function rememberUpdateMessage(message) {
    try { sessionStorage.setItem(UPDATE_MSG_KEY, message); } catch (e) { /* sem armazenamento */ }
  }

  function showPendingUpdateMessage() {
    let message = '';
    try {
      message = sessionStorage.getItem(UPDATE_MSG_KEY) || '';
      if (message) sessionStorage.removeItem(UPDATE_MSG_KEY);
    } catch (e) { /* sem armazenamento */ }
    if (message) setUpdateStatus(message);
  }

  function waitWorkerInstalled(worker) {
    return new Promise((resolve) => {
      if (!worker || worker.state === 'installed' || worker.state === 'activated') {
        resolve(worker);
        return;
      }
      const timer = setTimeout(() => resolve(worker), 15000);
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') {
          clearTimeout(timer);
          resolve(worker.state === 'redundant' ? null : worker);
        }
      });
    });
  }

  async function clearAppCaches() {
    if (!('caches' in window)) return;
    const keys = await window.caches.keys();
    await Promise.all(
      keys.filter((key) => key.indexOf('pcm-pro-') === 0).map((key) => window.caches.delete(key))
    );
  }

  function reloadAfterUpdate(message) {
    rememberUpdateMessage(message);
    setUpdateStatus(message);
    // Pequena espera para a mensagem aparecer; o controllerchange também
    // pode recarregar antes, quando o service worker novo assume.
    setTimeout(recarregarUmaVez, 700);
  }

  async function atualizarApp() {
    if (updatingApp) return;
    updatingApp = true;
    setUpdatingUI(true);
    setUpdateStatus('Atualizando... buscando a versão mais recente do PCM Pro.');
    try {
      if (!('serviceWorker' in navigator)) {
        await clearAppCaches();
        reloadAfterUpdate('Cache antigo limpo. Recarregando o PCM Pro...');
        return;
      }
      const registration = swRegistration ||
        (await navigator.serviceWorker.getRegistration()) ||
        (await navigator.serviceWorker.register('./sw.js'));
      swRegistration = registration;

      // Busca a versão mais recente no servidor (precisa de internet).
      await registration.update();

      let newWorker = registration.waiting || null;
      if (!newWorker && registration.installing) {
        newWorker = await waitWorkerInstalled(registration.installing);
        newWorker = registration.waiting || newWorker;
      }

      if (newWorker) {
        // Ativa a versão nova; ao ativar, ela mesma apaga os caches
        // antigos. Recarrega uma vez só, sem o aviso voltar depois.
        const info = await identificarAtualizacao(newWorker);
        ativarWorkerERecarregar(newWorker, info.identidade, 'Nova versão encontrada. Atualizando o PCM Pro...');
        return;
      }

      // Sem versão nova esperando: limpa o cache do app e recarrega para
      // garantir que nada velho ficou preso neste aparelho/computador.
      await clearAppCaches();
      reloadAfterUpdate('Você já está na versão mais recente do PCM Pro. Cache limpo e página recarregada; seus dados foram mantidos.');
    } catch (error) {
      updatingApp = false;
      setUpdatingUI(false);
      setUpdateStatus('Não foi possível verificar a atualização. Confira a internet e tente de novo. Seus dados não foram apagados.');
    }
  }

  window.atualizarAppPCM = atualizarApp;

  function wireUpdateButtons() {
    updateButtons().forEach((btn) => {
      if (btn.dataset.atualizarLigado) return;
      btn.dataset.atualizarLigado = '1';
      btn.addEventListener('click', atualizarApp);
    });
    showPendingUpdateMessage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireUpdateButtons);
  } else {
    wireUpdateButtons();
  }

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((registration) => {
        swRegistration = registration;
        if (registration.waiting && navigator.serviceWorker.controller) {
          showUpdateBanner(registration.waiting);
        }
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(worker);
            }
          });
        });
      }).catch(() => { /* o site continua funcionando sem o modo offline */ });

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        // Na primeira instalação não recarrega: só troca de versão recarrega,
        // e uma vez só (recarregarUmaVez trava qualquer repetição).
        if (!hadController) return;
        recarregarUmaVez();
      });
    });
  }

  async function showUpdateBanner(worker) {
    if (!worker || identificandoBanner || document.getElementById('pwa-update-banner')) return;
    identificandoBanner = true;
    try {
      const info = await identificarAtualizacao(worker);
      // Worker esperando com a MESMA versão da que já está rodando não
      // é atualização: não avisa. Fechado/atualizado antes, idem.
      if (info.versaoWaiting && info.versaoController &&
          info.versaoWaiting === info.versaoController) return;
      if (bannerAtualizacaoSuprimido(info.identidade)) return;
      if (worker.state === 'redundant' || document.getElementById('pwa-update-banner')) return;
      const banner = document.createElement('div');
      banner.id = 'pwa-update-banner';
      banner.className = 'pwa-install-banner pwa-update-banner';
      banner.innerHTML =
        '<div class="pwa-install-text"><strong>Nova versão do PCM Pro</strong>' +
        '<span>Atualize para usar a versão mais recente.</span></div>' +
        '<button type="button" class="pwa-install-btn">Atualizar</button>' +
        '<button type="button" class="pwa-install-close" aria-label="Depois">&times;</button>';
      document.body.appendChild(banner);
      banner.querySelector('.pwa-install-btn').addEventListener('click', () => {
        ativarWorkerERecarregar(worker, info.identidade, 'Nova versão encontrada. Atualizando o PCM Pro...');
      });
      banner.querySelector('.pwa-install-close').addEventListener('click', () => {
        guardarVersao(UPDATE_DISMISSED_KEY, info.identidade);
        banner.remove();
      });
    } finally {
      identificandoBanner = false;
    }
  }
})();
