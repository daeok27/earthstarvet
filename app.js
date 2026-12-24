'use strict';
(() => {
  const config = window.JIGU_CONFIG || {};
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#main-nav');
  const closeMenu = () => { menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', '메뉴 열기'); navigation.classList.remove('is-open'); };
  menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); navigation.classList.toggle('is-open', open); });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); } });
  window.addEventListener('resize', () => { if (window.innerWidth > 850) closeMenu(); });
  if (config.title) { document.title = config.title + ' | 모두 소중한 가족'; }
  const validHttps = value => { try { const url = new URL(value); return url.protocol === 'https:' && !!url.hostname ? url.href : null; } catch { return null; } };
  const contact = config.contact || {};
  const phone = typeof contact.phone === 'string' ? contact.phone.trim() : '';
  const phoneDigits = phone.replace(/[\s().-]/g, '');
  const phoneHref = /^\+?[0-9]{8,15}$/.test(phoneDigits) ? 'tel:' + phoneDigits : null;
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
  document.querySelectorAll('[data-social]').forEach(link => { const href = validHttps((config.social || {})[link.dataset.social + 'Url']); if (!href) return; link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-disabled', 'false'); link.querySelector('.social-state').textContent = 'VISIT ↗'; });
  const image = document.querySelector('#hero-image');
  const imageCaption = document.querySelector('#visual-caption');
  const disclaimer = document.querySelector('#image-disclaimer');
  const imageNumber = document.querySelector('#visual-number');
  const setView = view => { const entry = (config.images || {})[view]; if (!entry || !entry.src) return; image.src = entry.src; image.alt = entry.alt || (view === 'exterior' ? '병원 외관' : '병원 공간'); disclaimer.textContent = entry.isIllustration !== false ? '공간 콘셉트 일러스트 · 실제 사진 준비 중' : '지구별 동물병원 · ' + (view === 'exterior' ? '외관' : '공간'); imageCaption.textContent = view === 'exterior' ? '조금 더 편안한 만남을 생각합니다.' : '가족을 기다리는 따뜻한 공간.'; imageNumber.textContent = view === 'exterior' ? '01 / 02' : '02 / 02'; document.querySelectorAll('[data-view]').forEach(button => { const active = button.dataset.view === view; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); }); };
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  setView('exterior');
  // Static species cards stay visible; this only applies the parent-provided image assets.
  document.querySelectorAll('[data-companion]').forEach(photo => {
    const entry = (config.companionImages || {})[photo.dataset.companion];
    if (!entry || !entry.src) return;
    photo.width = entry.width || 1586;
    photo.height = entry.height || 992;
    if (entry.sizes) photo.sizes = entry.sizes;
    photo.srcset = entry.srcset || '';
    photo.src = entry.src;
    photo.alt = entry.alt || 'AI 생성 동물 브랜드 이미지 · 실제 환자 사진이 아닙니다';
  });
  const exoticPhoto = document.querySelector('#exotic-photo');
  const exoticCategory = document.querySelector('#exotic-category');
  const exoticDescription = document.querySelector('#exotic-description');
  const exoticButtons = document.querySelectorAll('[data-exotic]');
  // Manual selection only: no autoplay, transition, preload loop or extra image layers.
  const setExotic = species => {
    const entry = (config.exoticImages || {})[species];
    if (!entry || !entry.src || !exoticPhoto) return;
    exoticPhoto.width = entry.width || 1752;
    exoticPhoto.height = entry.height || 897;
    exoticPhoto.style.objectPosition = entry.objectPosition || '50% center';
    exoticPhoto.style.objectFit = entry.objectFit || 'cover';
    exoticPhoto.srcset = entry.srcset || '';
    exoticPhoto.src = entry.src;
    exoticPhoto.alt = entry.alt || 'AI 생성 동물 브랜드 이미지 · 실제 환자 사진이 아닙니다';
    exoticCategory.textContent = entry.label || '';
    exoticDescription.textContent = entry.description || '';
    exoticButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.exotic === species)));
  };
  exoticButtons.forEach(button => button.addEventListener('click', () => setExotic(button.dataset.exotic)));
  setExotic('rabbit');
  document.querySelector('#year').textContent = String(new Date().getFullYear());
})();
