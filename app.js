'use strict';
(() => {
  const config = window.EARTHSTAR_CONFIG || {};
  // One navigation tree: desktop overlay flyouts, mobile modal accordion drawer.
  const menuButton = document.querySelector('.menu-toggle');
  const header = document.querySelector('.site-header');
  const drawer = document.querySelector('#navigation-drawer');
  const navigation = document.querySelector('#main-nav');
  const backdrop = document.querySelector('.nav-backdrop');
  const drawerClose = document.querySelector('.drawer-close');
  const desktopQuery = window.matchMedia('(min-width: 1101px)');
  const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
  const groups = [...navigation.querySelectorAll('.nav-group')];
  const background = [...document.body.children].filter(node =>
    node !== header && node !== backdrop && !['SCRIPT', 'STYLE'].includes(node.tagName));
  background.push(header.querySelector('.brand'), menuButton);
  const previousInert = new Map();
  let activeGroup = null;
  let drawerOpen = false;
  let hoverTimer;
  let restoringGroupFocus = false;

  const closeGroup = (restoreFocus = false) => {
    window.clearTimeout(hoverTimer);
    if (!activeGroup) return;
    const trigger = activeGroup.querySelector('.nav-group-toggle');
    trigger.setAttribute('aria-expanded', 'false');
    activeGroup.querySelector('.nav-submenu').hidden = true;
    activeGroup = null;
    if (restoreFocus) {
      restoringGroupFocus = true;
      trigger.focus();
      restoringGroupFocus = false;
    }
  };
  const openGroup = group => {
    window.clearTimeout(hoverTimer);
    if (activeGroup === group) return;
    closeGroup();
    activeGroup = group;
    group.querySelector('.nav-group-toggle').setAttribute('aria-expanded', 'true');
    group.querySelector('.nav-submenu').hidden = false;
  };
  const setBackgroundInert = inert => {
    if (inert) background.forEach(node => {
      previousInert.set(node, node.inert);
      node.inert = true;
    });
    else {
      previousInert.forEach((value, node) => { node.inert = value; });
      previousInert.clear();
    }
  };
  const closeDrawer = (restoreFocus = true) => {
    drawerOpen = false;
    closeGroup();
    drawer.classList.remove('is-open');
    document.body.classList.remove('nav-drawer-open');
    backdrop.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', '메뉴 열기');
    setBackgroundInert(false);
    drawer.hidden = !desktopQuery.matches;
    drawer.inert = !desktopQuery.matches;
    if (desktopQuery.matches) drawer.removeAttribute('aria-hidden');
    else drawer.setAttribute('aria-hidden', 'true');
    if (restoreFocus && !desktopQuery.matches) menuButton.focus();
  };
  const openDrawer = () => {
    if (desktopQuery.matches || drawerOpen) return;
    drawerOpen = true;
    drawer.hidden = false;
    drawer.inert = false;
    drawer.removeAttribute('aria-hidden');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.classList.add('is-open');
    document.body.classList.add('nav-drawer-open');
    backdrop.hidden = false;
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', '메뉴 닫기');
    drawerClose.focus();
    setBackgroundInert(true);
  };
  const updateMode = () => {
    const hadDrawerFocus = drawer.contains(document.activeElement);
    closeDrawer(false);
    if (desktopQuery.matches) {
      drawer.removeAttribute('role');
      drawer.removeAttribute('aria-modal');
      if (hadDrawerFocus) groups[0].querySelector('button').focus();
    } else {
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      if (hadDrawerFocus) menuButton.focus();
    }
  };
  groups.forEach(group => {
    const trigger = group.querySelector('.nav-group-toggle');
    trigger.addEventListener('click', () => {
      if (desktopQuery.matches) openGroup(group);
      else if (activeGroup === group) closeGroup();
      else openGroup(group);
    });
    group.addEventListener('pointerenter', () => {
      if (desktopQuery.matches && hoverQuery.matches) openGroup(group);
    });
    group.addEventListener('pointerleave', () => {
      if (!desktopQuery.matches || !hoverQuery.matches) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => {
        if (activeGroup === group && !group.contains(document.activeElement)) closeGroup();
      }, 180);
    });
    group.addEventListener('focusin', () => {
      if (desktopQuery.matches && !restoringGroupFocus) openGroup(group);
    });
  });
  navigation.addEventListener('focusout', () => {
    window.setTimeout(() => {
      if (desktopQuery.matches && !navigation.contains(document.activeElement)) closeGroup();
    }, 0);
  });
  menuButton.addEventListener('click', () => drawerOpen ? closeDrawer() : openDrawer());
  drawerClose.addEventListener('click', () => closeDrawer());
  backdrop.addEventListener('click', () => closeDrawer());
  drawer.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      const target = document.getElementById(link.hash.slice(1));
      const hadMenuFocus = drawer.contains(document.activeElement);
      closeDrawer(false);
      // Move focus out of the hidden panel without suppressing native anchor scrolling.
      if (target && hadMenuFocus) {
        const previousTabindex = target.getAttribute('tabindex');
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        target.addEventListener('blur', () => {
          if (previousTabindex === null) target.removeAttribute('tabindex');
          else target.setAttribute('tabindex', previousTabindex);
        }, { once: true });
      }
    });
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) {
      if (drawerOpen) closeDrawer();
      else closeGroup();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (drawerOpen) { event.preventDefault(); closeDrawer(); }
      else if (activeGroup) { event.preventDefault(); closeGroup(true); }
    }
    if (event.key === 'Tab' && drawerOpen) {
      const focusable = [...drawer.querySelectorAll('button, a[href], [tabindex="0"]')]
        .filter(node => !node.disabled && node.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === drawer)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });
  desktopQuery.addEventListener('change', updateMode);
  updateMode();
  document.title = '지구별 동물병원 | EARTH STAR';

  const one = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const text = value => typeof value === 'string' ? value.trim() : '';
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  const photoUrl = value => /^\/api\/cms\?image=[a-f0-9]{32}\.webp$/.test(text(value)) ? text(value) : '';
  const node = (tag, value) => {
    const el = document.createElement(tag);
    el.textContent = value;
    return el;
  };
  const copy = (selector, value) => {
    const el = one(selector);
    if (text(value)) {
      el.textContent = text(value);
      el.classList.add('managed-copy');
    }
  };
  const photos = Object.create(null);
  const labels = { exterior:'병원 외관', interior:'병원 내부', dog:'강아지', cat:'고양이', rabbit:'토끼', parrot:'조류', tortoise:'파충류' };
  const aiCaption = one('.companion-image-caption').textContent;
  const aboutImage = one('.about-art img');
  const defaultInterior = {src:aboutImage.getAttribute('src'), alt:aboutImage.alt};
  const illustration = one('#image-disclaimer').textContent;
  const defaultCredit = one('.space-credit').cloneNode(true);
  let view = 'exterior';
  let species = 'rabbit';

  // Restore the static asset and its own credit if an uploaded file is unavailable.
  function showPhoto(img, key, fallback) {
    const url = photos[key];
    img.onerror = url ? () => {
      if (img.getAttribute('src') !== url || photos[key] !== url) return;
      delete photos[key];
      refreshPhotos();
    } : null;
    if (url || !fallback.srcset) img.removeAttribute('srcset');
    else img.srcset = fallback.srcset;
    if (fallback.sizes) img.sizes = fallback.sizes;
    img.alt = url ? labels[key] + ' 사진' : fallback.alt;
    img.src = url || fallback.src;
  }
  function setView(key) {
    const entry = config.images?.[key];
    if (!entry) return;
    view = key;
    showPhoto(one('#hero-image'), key, entry);
    const outside = key === 'exterior';
    one('#image-disclaimer').textContent = photos[key] || entry.isIllustration === false
      ? '지구별 동물병원 · ' + (outside ? '외관' : '공간') : illustration;
    one('#visual-caption').textContent = outside ? '조금 더 편안한 만남을 생각합니다.' : '가족을 기다리는 따뜻한 공간.';
    one('#visual-number').textContent = outside ? '01 / 02' : '02 / 02';
    all('[data-view]').forEach(button => {
      const active = button.dataset.view === key;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function setExotic(key) {
    const entry = config.exoticImages?.[key];
    if (!entry) return;
    species = key;
    const img = one('#exotic-photo');
    img.width = entry.width;
    img.height = entry.height;
    img.style.objectPosition = photos[key] ? 'center' : entry.objectPosition;
    img.style.objectFit = photos[key] ? 'contain' : entry.objectFit || 'cover';
    showPhoto(img, key, entry);
    one('.exotic-banner figcaption').textContent = photos[key] ? labels[key] + ' · 동물종 안내 사진' : aiCaption;
    one('#exotic-category').textContent = entry.label;
    one('#exotic-description').textContent = entry.description;
    all('[data-exotic]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.exotic === key)));
  }
  function refreshPhotos() {
    setView(view);
    setExotic(species);
    showPhoto(aboutImage, 'interior', defaultInterior);
    one('.about-art .image-disclaimer').textContent = photos.interior ? '지구별 동물병원 · 공간' : illustration;
    const credit = one('.space-credit');
    if (!photos.interior && !photos.exterior) credit.replaceWith(defaultCredit.cloneNode(true));
    else if (photos.interior && photos.exterior) credit.replaceChildren();
    else credit.replaceChildren(document.createElement('br'), (photos.interior ? '외관' : '실내') + ' 이미지는 공간 콘셉트 일러스트입니다.');
    all('[data-companion]').forEach(img => {
      const key = img.dataset.companion;
      const entry = config.companionImages?.[key];
      if (entry) showPhoto(img, key, entry);
    });
    const defaults = ['dog','cat'].filter(key => !photos[key]);
    one('.companion-image-caption').textContent = defaults.length === 2 ? aiCaption :
      defaults.length ? labels[defaults[0]] + ' 이미지: ' + aiCaption : '강아지 · 고양이 안내 사진';
  }
  all('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  all('[data-exotic]').forEach(button => button.addEventListener('click', () => setExotic(button.dataset.exotic)));
  refreshPhotos();
  one('#year').textContent = String(new Date().getFullYear());

  function renderLinks(data) {
    const validHttps = value => { try { const url = new URL(value); return url.protocol === 'https:' && !!url.hostname ? url.href : null; } catch { return null; } };
    const contact = { ...config.contact };
    for (const key of ['phone', 'kakaoUrl', 'naverUrl', 'mapUrl']) {
      if (text(data[key])) contact[key] = text(data[key]);
    }
    const phone = typeof contact.phone === 'string' ? contact.phone.trim() : '';
    const phoneDigits = phone.replace(/[\s().-]/g, '');
    const phoneHref = /^\+?[0-9]{8,15}$/.test(phoneDigits) && phone.length <= 24 ? 'tel:' + phoneDigits : null;
    if (phoneHref) document.querySelectorAll('[data-phone-label]').forEach(el => { el.textContent = phone; });
    const destinations = { phone: phoneHref, kakao: validHttps(contact.kakaoUrl), naver: validHttps(contact.naverUrl), map: validHttps(contact.mapUrl) };
    document.querySelectorAll('[data-contact]').forEach(link => {
      const type = link.dataset.contact; const href = destinations[type];
      if (!href) { link.removeAttribute('href'); link.setAttribute('aria-disabled', 'true'); return; }
      link.href = href; link.setAttribute('aria-disabled', 'false');
      if (type !== 'phone') { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      const status = link.querySelector('.availability'); if (status) status.textContent = '바로 연결';
      if (type === 'phone' && !link.querySelector('[data-phone-label]')) link.textContent = phone;
      if (type === 'map') link.textContent = '지도에서 위치 보기 ↗';
    });
    if (contact.address) document.querySelector('[data-address]').textContent = contact.address;
    if (contact.directions) document.querySelector('[data-directions]').textContent = contact.directions;
    document.querySelectorAll('[data-social]').forEach(link => { const href = validHttps(text(data[link.dataset.social + 'Url']) || (config.social || {})[link.dataset.social + 'Url']); if (!href) return; link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-disabled', 'false'); link.querySelector('.social-state').textContent = 'VISIT ↗'; });
    const channels = [phoneHref && '전화 상담', destinations.kakao && '카카오톡 상담', destinations.naver && '네이버 예약'].filter(Boolean);
    if (channels.length || text(data.hours)) {
      one('.reservation-note').textContent = '365일 대표원장 근무 안내는 24시간 진료를 의미하지 않습니다.';
      one('[data-faq=hours]').textContent = '아닙니다. 365일 대표원장 근무와 진료시간은 다릅니다. 내원 전 진료시간과 예약 가능 여부를 확인해 주세요.';
    }
    if (channels.length) {
      one('[data-faq=contact]').textContent = '상담·예약 안내에서 ' + channels.join(' 또는 ') + ' 채널을 이용해 주세요. 방문 전 예약 가능 여부를 확인해 주세요.';
    }
    if (channels.length || text(data.dog) || text(data.cat)) {
      one('.companion-pending').textContent = '아이에게 필요한 진료 항목과 예약 가능 여부는 내원 전 병원에 확인해 주세요.';
    }
    if (destinations.map) {
      one('.map-placeholder').setAttribute('aria-label', '위치 안내용 그림입니다. 실제 위치는 지도에서 위치 보기 링크를 이용해 주세요.');
      one('.map-center strong').textContent = '지구별 동물병원';
      one('.map-center p').textContent = '정확한 위치는 지도 링크에서 확인해 주세요.';
    }
    if (destinations.map || text(data.address) || text(data.hours) || text(data.directions)) {
      one('.visit-subtitle').textContent = '출발 전 위치와 진료시간을 확인해 주세요.';
    }
  }

  function renderPosts(posts) {
    if (!Array.isArray(posts)) return;
    const list = document.createElement('div');
    list.className = 'care-posts';
    for (const post of posts) {
      if (!record(post) || !text(post.title)) continue;
      const item = document.createElement('details');
      const summary = document.createElement('summary');
      const category = ['병원소식','건강가이드','진료사례'].includes(post.category) ? post.category : '케어노트';
      const title = node('strong', text(post.title));
      const date = text(post.date);
      const time = document.createElement('time');
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        time.dateTime = date;
        time.textContent = date.replaceAll('-', '.');
      }
      const icon = node('span', '+');
      icon.setAttribute('aria-hidden','true');
      summary.append(node('small', category), title, time, icon);
      item.append(summary);
      const content = document.createElement('div');
      if (text(post.body)) content.append(node('p', text(post.body)));
      const url = photoUrl(post.image);
      if (url) {
        const img = document.createElement('img');
        img.alt = text(post.title) + ' 관련 사진';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        item.addEventListener('toggle', () => { if (item.open && !img.hasAttribute('src')) img.src = url; });
        content.append(img);
      }
      item.append(content);
      list.append(item);
    }
    if (list.childElementCount) one('.notes-empty').replaceWith(list);
  }

  function render(data) {
    if (!record(data)) return;
    renderLinks(data);
    all('[data-copy]').forEach(el => copy('[data-copy=' + el.dataset.copy + ']', data[el.dataset.copy]));
    copy('.hero-intro', data.heroIntro);
    copy('#hours dd', data.hours);
    copy('[data-address]', data.address);
    copy('[data-directions]', data.directions);
    if (text(data.notice)) {
      copy('.clinic-notice p', data.notice);
      one('.clinic-notice').hidden = false;
    }
    if (text(data.doctor) || text(data.bio)) {
      copy('.director strong', text(data.doctor) || '대표원장');
      if (text(data.bio)) copy('.director p', data.bio);
      else one('.director p').hidden = true;
    }
    if (text(data.doctor2) || text(data.bio2)) {
      const first = one('.director');
      const second = first.cloneNode(true);
      second.querySelector('img').src = 'icon-parrot.svg';
      second.querySelector('span').remove();
      const name = second.querySelector('strong'), about = second.querySelector('p');
      name.textContent = text(data.doctor2) || '대표원장';
      about.textContent = text(data.bio2);
      about.hidden = !about.textContent;
      name.classList.add('managed-copy'); about.classList.add('managed-copy');
      first.after(second);
    }
    if (text(data.exotic)) {
      copy('#friends .section-fineprint', data.exotic);
      one('[data-faq=exotic]').textContent = '특수동물 진료 안내를 참고해 주세요. 방문 전 정확한 동물종을 알려 주시고 진료 가능 여부를 확인해 주세요.';
    }
    if (text(data.dog) || text(data.cat) || text(data.exotic)) {
      one('.services > div:first-child p').textContent = '아이의 상태에 따라 필요한 진료와 검사 항목이 달라질 수 있습니다.';
    }
    if (record(data.photos)) {
      for (const key of Object.keys(labels)) {
        const url = photoUrl(data.photos[key]);
        if (url) photos[key] = url;
      }
      if (Object.keys(photos).length) refreshPhotos();
    }
    renderPosts(data.posts);
  }

  async function loadPublicContent() {
    if (location.hash === '#admin-preview') {
      let preview;
      try {
        preview = JSON.parse(sessionStorage.getItem('earthstar-preview'));
      } catch { /* Invalid or disabled storage: use public data. */ }
      finally { try { sessionStorage.removeItem('earthstar-preview'); } catch {} }
      if (record(preview)) {
        const badge = node('span', '게시 전 미리보기');
        badge.className = 'preview-label';
        one('#home').prepend(badge);
        render(preview);
        return;
      }
    }
    if (!['http:', 'https:'].includes(location.protocol)) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('/api/cms', {cache:'no-store', signal:controller.signal});
      if (response.ok) render((await response.json()).data);
    } finally { clearTimeout(timeout); }
  }
  renderLinks({});
  loadPublicContent().catch(() => { /* Keep static page usable offline. */ });
})();

// Press feedback: a small squeeze and a few faint specks that scatter and vanish.
(() => {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!Element.prototype.animate) return;
  const target = event => {
    const el = event.target.closest?.('a[href],button,summary');
    return el && !el.disabled && el.getAttribute('aria-disabled') !== 'true' ? el : null;
  };
  let held = null;
  let trace = null;
  let pointer = '';
  const release = () => {
    if (!held) return;
    const { el, scale, press } = held;
    held = null;
    el.animate([{ scale }, { scale: 1 + (1 - scale) * .35, offset: .55 }, { scale: 1 }], { duration: 130, easing: 'ease-out' });
    press.cancel();
  };
  const scatter = (x, y) => {
    trace?.remove();
    const make = tag => document.createElementNS('http://www.w3.org/2000/svg', tag);
    const svg = trace = make('svg');
    svg.setAttribute('class', 'star-trace');
    svg.setAttribute('viewBox', '-42 -42 84 84');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.left = x + 'px';
    svg.style.top = y + 'px';
    document.body.append(svg);
    const start = Math.random() * 360;
    // Tiny specks drift outward from the pointer and fade on the way.
    for (let i = 0; i < 7; i++) {
      const star = make('circle');
      star.setAttribute('r', i % 2 ? 1.1 : 1.7);
      svg.append(star);
      const angle = (start + i * 360 / 7 + Math.random() * 26) * Math.PI / 180;
      const reach = 27 + Math.random() * 15;
      const at = part => (Math.cos(angle) * reach * part).toFixed(1) + 'px ' + (Math.sin(angle) * reach * part).toFixed(1) + 'px';
      star.animate([{ translate: at(.15), opacity: .7 }, { translate: at(.8), opacity: .7, offset: .5 }, { translate: at(1), opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
    }
    setTimeout(() => svg.remove(), 320);
  };
  document.addEventListener('pointerdown', event => {
    release();
    pointer = event.pointerType;
    const el = target(event);
    if (!el || event.button || calm.matches) return;
    // About 10px narrower at any size, so wide cards do not lurch.
    const scale = Math.max(.92, 1 - 10 / Math.max(el.offsetWidth, 1));
    held = { el, scale, press: el.animate([{ scale: 1 }, { scale }], { duration: 60, easing: 'ease-out', fill: 'forwards' }) };
    if (event.pointerType === 'mouse') scatter(event.clientX, event.clientY);
  }, { passive: true });
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, release, { passive: true });
  window.addEventListener('blur', release);
  // On touch, wait for a real tap so scrolling never draws stars.
  document.addEventListener('click', event => {
    if (event.detail && pointer !== 'mouse' && !calm.matches && target(event)) scatter(event.clientX, event.clientY);
  }, { capture: true });
})();
