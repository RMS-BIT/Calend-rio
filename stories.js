/* =========================================================
   Stories interativos (estilo Instagram)

   - Barra de destaques com anel colorido (visto / não visto)
   - Visualizador em tela cheia com barras de progresso
   - Toque à esquerda/direita para navegar, segurar para pausar
   - Arrastar para baixo fecha, arrastar para o lado troca de perfil
   - Teclado: ← → navega, espaço pausa, Esc fecha
   - Curtida e resposta ("Enviar mensagem...")

   Estado (visto / curtido) persiste no localStorage.
   ========================================================= */

(function () {
  'use strict';

  const SEEN_KEY = 'calendarStoriesSeen';
  const LIKED_KEY = 'calendarStoriesLiked';

  const DEFAULT_DURATION = 5000; // ms por slide
  const HOLD_DELAY = 180; // ms para considerar "segurar" (pausa)
  const SWIPE_CLOSE = 90; // px de arrasto vertical para fechar
  const SWIPE_SIDE = 70; // px de arrasto horizontal para trocar de perfil

  const h = 3600e3;

  // ---------------------------------------------------------
  // Conteúdo dos stories
  // ---------------------------------------------------------
  const GROUPS = [
    {
      id: 'solver',
      user: 'solver',
      initials: 'S',
      avatarImage: 'assets/solver-marca.png',
      avatar: '#ffffff',
      postedAt: Date.now() - 30 * 60e3,
      items: [
        {
          // Foto principal + logo.
          id: 'solver-1',
          image: 'assets/foto-principal.jpg',
          logo: 'assets/solver-logo-branca.png',
          duration: 7000,
        },
        {
          // Informativo do equipamento: aparelho recortado do fundo branco.
          id: 'solver-2',
          background: 'linear-gradient(165deg, #0d4491 0%, #0a2c5e 55%, #061a38 100%)',
          product: 'assets/csi2130.png',
          logo: 'assets/solver-logo-branca.png',
          kicker: 'CSI 2130 — Emerson',
          title: 'Precisão que gera confiança.',
          badge: 'Analisador de Vibração',
          duration: 7000,
        },
      ],
    },
    {
      id: 'agenda',
      user: 'agenda.hoje',
      initials: 'AH',
      avatar: 'linear-gradient(135deg, #7c3aed, #2563eb)',
      postedAt: Date.now() - 45 * 60e3,
      items: [
        {
          id: 'agenda-1',
          background: 'linear-gradient(150deg, #4c1d95 0%, #1e1b4b 70%, #0b0b12 100%)',
          arc: 'br',
          kicker: '09:00',
          title: 'Breakfast Meeting com o time comercial.',
          badge: 'Sala 2 · 45 min',
        },
        {
          id: 'agenda-2',
          background: 'linear-gradient(150deg, #1d4ed8 0%, #0f172a 75%, #000 100%)',
          kicker: '14:00',
          title: 'Project Review — fechamento do trimestre.',
          badge: 'Leve os números atualizados.',
        },
      ],
    },
    {
      id: 'equipe',
      user: 'equipe.design',
      initials: 'ED',
      avatar: 'linear-gradient(135deg, #22d3ee, #7c3aed)',
      postedAt: Date.now() - 5 * h,
      items: [
        {
          id: 'equipe-1',
          background: 'linear-gradient(160deg, #0e7490 0%, #0f172a 70%, #000 100%)',
          arc: 'tl',
          kicker: 'Novo',
          title: 'Vista de semana repaginada, com rolagem horizontal.',
          badge: 'Feedback até sexta.',
        },
        {
          id: 'equipe-2',
          background: 'linear-gradient(200deg, #be123c 0%, #1f2937 65%, #000 100%)',
          kicker: 'Lembrete',
          title: 'Retrospectiva do sprint na quinta, às 10h.',
          badge: 'Traga um ponto de melhoria.',
          duration: 4000,
        },
      ],
    },
  ];

  // ---------------------------------------------------------
  // Utilidades
  // ---------------------------------------------------------

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (c) => {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function loadSet(key) {
    try {
      return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
    } catch (e) {
      return new Set();
    }
  }

  function saveSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify([...set]));
    } catch (e) {
      /* localStorage indisponível — segue sem persistir */
    }
  }

  function relativeTime(ts) {
    const minutes = Math.round((Date.now() - ts) / 60000);
    if (minutes < 1) return 'agora';
    if (minutes < 60) return minutes + ' min';
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + ' h';
    return Math.floor(hours / 24) + ' d';
  }

  const seen = loadSet(SEEN_KEY);
  const liked = loadSet(LIKED_KEY);

  const groupSeen = (group) => group.items.every((item) => seen.has(item.id));

  // ---------------------------------------------------------
  // Barra de destaques
  // ---------------------------------------------------------

  const bar = document.getElementById('storiesBar');

  function renderBar() {
    if (!bar) return;
    bar.className = 'stories-bar';
    bar.innerHTML = GROUPS.map(
      (group, index) => `
        <button class="story-bubble" type="button" data-index="${index}"
                data-seen="${groupSeen(group)}"
                aria-label="Ver stories de ${esc(group.user)}">
          <span class="story-bubble__ring">
            <span class="story-bubble__avatar${
              group.avatarImage ? ' is-image' : ''
            }" style="background:${esc(group.avatar)}">${
        group.avatarImage
          ? `<img src="${esc(group.avatarImage)}" alt="" />`
          : esc(group.initials)
      }</span>
          </span>
          <span class="story-bubble__label">${esc(group.user)}</span>
        </button>`
    ).join('');

    bar.querySelectorAll('.story-bubble').forEach((button) => {
      button.addEventListener('click', () => open(Number(button.dataset.index)));
    });
  }

  function refreshBar() {
    if (!bar) return;
    bar.querySelectorAll('.story-bubble').forEach((button) => {
      button.dataset.seen = String(groupSeen(GROUPS[Number(button.dataset.index)]));
    });
  }

  // ---------------------------------------------------------
  // Visualizador
  // ---------------------------------------------------------

  const viewer = document.createElement('div');
  viewer.className = 'stories-viewer';
  viewer.hidden = true;
  viewer.innerHTML = `
    <div class="story-card" role="dialog" aria-modal="true" aria-label="Stories">
      <div class="story-card__media" data-media></div>
      <div class="story-card__caption" data-caption></div>

      <div class="story-card__top">
        <div class="story-progress" data-progress></div>
        <div class="story-header">
          <span class="story-header__avatar" data-avatar></span>
          <span class="story-header__user" data-user></span>
          <span class="story-header__time" data-time></span>
          <span class="story-header__spacer"></span>
          <button class="story-icon-btn" type="button" data-action="menu" aria-label="Mais opções">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>
            </svg>
          </button>
          <button class="story-icon-btn" type="button" data-action="close" aria-label="Fechar stories">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="story-zones">
        <button class="story-zone story-zone--prev" type="button" data-nav="prev" aria-label="Story anterior"></button>
        <button class="story-zone story-zone--next" type="button" data-nav="next" aria-label="Próximo story"></button>
      </div>

      <form class="story-card__footer" data-reply-form>
        <input class="story-reply" type="text" placeholder="Enviar mensagem..."
               aria-label="Enviar mensagem" data-reply-input />
        <button class="story-icon-btn story-like" type="button" data-action="like" aria-label="Curtir story">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>
          </svg>
        </button>
        <button class="story-icon-btn" type="submit" aria-label="Enviar mensagem">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3.5 5.5h17l-8.5 15z"/>
          </svg>
        </button>
      </form>
    </div>`;
  document.body.appendChild(viewer);

  const card = viewer.querySelector('.story-card');
  const els = {
    media: viewer.querySelector('[data-media]'),
    caption: viewer.querySelector('[data-caption]'),
    progress: viewer.querySelector('[data-progress]'),
    avatar: viewer.querySelector('[data-avatar]'),
    user: viewer.querySelector('[data-user]'),
    time: viewer.querySelector('[data-time]'),
    like: viewer.querySelector('[data-action="like"]'),
    replyForm: viewer.querySelector('[data-reply-form]'),
    replyInput: viewer.querySelector('[data-reply-input]'),
  };

  const state = {
    open: false,
    groupIndex: 0,
    itemIndex: 0,
    paused: false,
    elapsed: 0,
    lastFrame: 0,
    raf: null,
    lastFocus: null,
  };

  const currentGroup = () => GROUPS[state.groupIndex];
  const currentItem = () => currentGroup().items[state.itemIndex];
  const currentDuration = () => currentItem().duration || DEFAULT_DURATION;

  // ---------- Renderização ----------

  function renderItem() {
    const group = currentGroup();
    const item = currentItem();

    els.media.style.background = item.image ? '#000' : item.background;
    if (item.image) {
      els.media.style.backgroundImage = 'url("' + encodeURI(item.image) + '")';
    }
    els.media.style.backgroundSize = 'cover';
    els.media.style.backgroundPosition = 'center';

    // Reinicia a animação de zoom da mídia.
    els.media.style.animation = 'none';
    void els.media.offsetWidth;
    els.media.style.animation = '';

    els.media.innerHTML =
      (item.arc ? `<span class="story-card__arc story-card__arc--${esc(item.arc)}"></span>` : '') +
      (item.product
        ? `<img class="story-card__product" src="${esc(item.product)}" alt="${esc(
            item.kicker || item.title || ''
          )}" />`
        : '');

    els.caption.innerHTML = [
      item.logo
        ? `<span class="story-card__logo"><img src="${esc(item.logo)}" alt="${esc(
            group.user
          )}" /></span>`
        : '',
      item.kicker ? `<span class="story-card__kicker">${esc(item.kicker)}</span>` : '',
      item.title ? `<h3 class="story-card__title">${esc(item.title)}</h3>` : '',
      item.badge ? `<span class="story-card__badge">${esc(item.badge)}</span>` : '',
    ].join('');

    els.avatar.innerHTML = group.avatarImage
      ? `<img src="${esc(group.avatarImage)}" alt="" />`
      : esc(group.initials);
    els.avatar.classList.toggle('is-image', Boolean(group.avatarImage));
    els.avatar.style.background = group.avatar;
    els.user.textContent = group.user;
    els.time.textContent = relativeTime(group.postedAt);

    els.progress.innerHTML = group.items
      .map(
        () =>
          '<span class="story-progress__bar"><span class="story-progress__fill"></span></span>'
      )
      .join('');
    group.items.forEach((_, index) => {
      if (index < state.itemIndex) setFill(index, 1);
    });

    els.like.classList.toggle('is-liked', liked.has(item.id));
    els.replyInput.value = '';

    seen.add(item.id);
    saveSet(SEEN_KEY, seen);
    refreshBar();
  }

  function setFill(index, ratio) {
    const fill = els.progress.children[index];
    if (fill) fill.firstElementChild.style.width = ratio * 100 + '%';
  }

  // ---------- Temporizador ----------

  function tick(timestamp) {
    if (!state.open) return;
    if (!state.paused) {
      const delta = state.lastFrame ? timestamp - state.lastFrame : 0;
      state.elapsed += delta;
      const ratio = Math.min(state.elapsed / currentDuration(), 1);
      setFill(state.itemIndex, ratio);
      if (ratio >= 1) {
        next();
        return;
      }
    }
    state.lastFrame = timestamp;
    state.raf = requestAnimationFrame(tick);
  }

  function restartTimer() {
    cancelAnimationFrame(state.raf);
    state.elapsed = 0;
    state.lastFrame = 0;
    state.raf = requestAnimationFrame(tick);
  }

  function pause() {
    if (state.paused) return;
    state.paused = true;
    card.classList.add('is-paused');
  }

  function resume() {
    if (!state.paused) return;
    state.paused = false;
    state.lastFrame = 0;
    card.classList.remove('is-paused');
  }

  // ---------- Navegação ----------

  function show(groupIndex, itemIndex) {
    state.groupIndex = groupIndex;
    state.itemIndex = itemIndex;
    renderItem();
    restartTimer();
  }

  function next() {
    const group = currentGroup();
    if (state.itemIndex < group.items.length - 1) {
      show(state.groupIndex, state.itemIndex + 1);
    } else if (state.groupIndex < GROUPS.length - 1) {
      show(state.groupIndex + 1, 0);
    } else {
      close();
    }
  }

  function prev() {
    if (state.itemIndex > 0) {
      show(state.groupIndex, state.itemIndex - 1);
    } else if (state.groupIndex > 0) {
      show(state.groupIndex - 1, 0);
    } else {
      show(state.groupIndex, 0);
    }
  }

  function nextGroup() {
    if (state.groupIndex < GROUPS.length - 1) show(state.groupIndex + 1, 0);
    else close();
  }

  function prevGroup() {
    if (state.groupIndex > 0) show(state.groupIndex - 1, 0);
    else show(state.groupIndex, 0);
  }

  function open(groupIndex, itemIndex) {
    state.lastFocus = document.activeElement;
    state.open = true;
    viewer.hidden = false;
    document.body.style.overflow = 'hidden';
    resume();
    // Retoma no primeiro item ainda não visto do perfil.
    const group = GROUPS[groupIndex];
    const resumeAt =
      typeof itemIndex === 'number'
        ? itemIndex
        : Math.max(
            0,
            group.items.findIndex((item) => !seen.has(item.id))
          );
    show(groupIndex, resumeAt);
    viewer.querySelector('[data-action="close"]').focus({ preventScroll: true });
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    cancelAnimationFrame(state.raf);
    viewer.hidden = true;
    document.body.style.overflow = '';
    refreshBar();
    if (state.lastFocus && state.lastFocus.isConnected) {
      state.lastFocus.focus({ preventScroll: true });
    }
  }

  // ---------- Toque, clique e arrasto ----------

  const drag = { active: false, id: null, x: 0, y: 0, dx: 0, dy: 0, holdTimer: null, held: false };

  viewer.querySelectorAll('.story-zone').forEach((zone) => {
    zone.addEventListener('pointerdown', (event) => {
      drag.active = true;
      drag.id = event.pointerId;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.dx = 0;
      drag.dy = 0;
      drag.held = false;
      zone.setPointerCapture(event.pointerId);
      drag.holdTimer = setTimeout(() => {
        drag.held = true;
        pause();
      }, HOLD_DELAY);
    });

    zone.addEventListener('pointermove', (event) => {
      if (!drag.active || event.pointerId !== drag.id) return;
      drag.dx = event.clientX - drag.x;
      drag.dy = event.clientY - drag.y;
      if (Math.abs(drag.dx) > 10 || Math.abs(drag.dy) > 10) {
        clearTimeout(drag.holdTimer);
      }
    });

    const finish = (event) => {
      if (!drag.active || event.pointerId !== drag.id) return;
      drag.active = false;
      clearTimeout(drag.holdTimer);
      if (zone.hasPointerCapture(event.pointerId)) zone.releasePointerCapture(event.pointerId);

      const wasHeld = drag.held;
      resume();

      if (drag.dy > SWIPE_CLOSE && Math.abs(drag.dy) > Math.abs(drag.dx)) {
        close();
        return;
      }
      if (Math.abs(drag.dx) > SWIPE_SIDE) {
        drag.dx < 0 ? nextGroup() : prevGroup();
        return;
      }
      if (wasHeld) return; // segurou para pausar: não navega
      zone.dataset.nav === 'prev' ? prev() : next();
    };

    zone.addEventListener('pointerup', finish);
    zone.addEventListener('pointercancel', (event) => {
      if (!drag.active || event.pointerId !== drag.id) return;
      drag.active = false;
      clearTimeout(drag.holdTimer);
      resume();
    });

    // Acessibilidade: Enter/Espaço no botão da zona navega.
    zone.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        zone.dataset.nav === 'prev' ? prev() : next();
      }
    });
  });

  // ---------- Cabeçalho, curtida e resposta ----------

  viewer.querySelector('[data-action="close"]').addEventListener('click', close);

  viewer.querySelector('[data-action="menu"]').addEventListener('click', () => {
    toast('Sem mais opções por aqui ainda.');
  });

  els.like.addEventListener('click', () => {
    const id = currentItem().id;
    if (liked.has(id)) {
      liked.delete(id);
    } else {
      liked.add(id);
      toast('Você curtiu este story.');
    }
    saveSet(LIKED_KEY, liked);
    els.like.classList.toggle('is-liked', liked.has(id));
  });

  els.replyInput.addEventListener('focus', pause);
  els.replyInput.addEventListener('blur', resume);

  els.replyForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = els.replyInput.value.trim();
    if (!message) return;
    els.replyInput.value = '';
    els.replyInput.blur();
    toast('Mensagem enviada para ' + currentGroup().user);
  });

  function toast(message) {
    const previous = card.querySelector('.story-toast');
    if (previous) previous.remove();
    const el = document.createElement('div');
    el.className = 'story-toast';
    el.setAttribute('role', 'status');
    el.textContent = message;
    card.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  // ---------- Teclado ----------

  document.addEventListener('keydown', (event) => {
    if (!state.open) return;
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'ArrowRight') {
      next();
    } else if (event.key === 'ArrowLeft') {
      prev();
    } else if (event.key === ' ' && event.target !== els.replyInput) {
      event.preventDefault();
      state.paused ? resume() : pause();
    }
  });

  // Pausa quando a aba perde o foco.
  document.addEventListener('visibilitychange', () => {
    if (!state.open) return;
    document.hidden ? pause() : resume();
  });

  renderBar();

  // API pública, caso outras partes do app queiram abrir um story.
  window.Stories = { open, close, groups: GROUPS };
})();
