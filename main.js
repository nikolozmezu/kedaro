'use strict';

const header = document.querySelector('.masthead');
const menuButton = header.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
const desktop = matchMedia('(min-width: 1081px)');
const sectionLinks = Array.from(menu.querySelectorAll('[data-go]'));
const sections = Array.from(document.querySelectorAll('main section'));
const english = () => document.documentElement.lang === 'en';

function toggleMenu(open) {
  header.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
desktop.addEventListener('change', () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) toggleMenu(false);
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) toggleMenu(false);
  const link = event.target.closest('a[href="#"]');
  if (!link) return;
  event.preventDefault();
  const section = document.getElementById(link.dataset.go);
  if (!section) return; // The inner pages are intentionally placeholders.
  toggleMenu(false);
  section.setAttribute('tabindex', '-1');
  if (link.matches('.hero .scroll')) {
    scrollFromHero(section);
    return;
  }
  section.focus({preventScroll: true});
  section.scrollIntoView({behavior: 'smooth', block: 'start'});
});

// Native smooth scrolling can finish in one frame. Ease the hero arrow's
// short trip separately and land immediately below the sticky header.
let heroScrollFrame = 0;
function scrollFromHero(section) {
  stopPageScroll();
  const from = window.scrollY;
  const distance = section.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
  const started = performance.now();
  function advance(now) {
    const progress = Math.min(1, Math.max(0, (now - started) / 1100));
    const eased = (1 - Math.cos(Math.PI * progress)) / 2;
    window.scrollTo({top: from + distance * eased, behavior: 'instant'});
    if (progress < 1) {
      heroScrollFrame = requestAnimationFrame(advance);
    } else {
      heroScrollFrame = 0;
      section.focus({preventScroll: true});
    }
  }
  heroScrollFrame = requestAnimationFrame(advance);
}

let activeId;
function updateHeader() {
  header.classList.toggle('elevated', window.scrollY > 6);
  const cursor = header.offsetHeight + window.innerHeight * .25;
  const active = sections.filter(section => section.getBoundingClientRect().top <= cursor).pop();
  if (activeId === active?.id) return;
  activeId = active?.id;
  for (const link of sectionLinks) {
    const matches = link.dataset.go === activeId;
    link.classList.toggle('active', matches);
    if (matches) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
updateHeader();
window.addEventListener('scroll', updateHeader, {passive: true});
window.addEventListener('resize', updateHeader);

// Ease large mouse-wheel steps. Leave touch, precision scrolling and zoom native.
let wheelFrame = 0;
let wheelTarget = 0;
let wheelPosition = 0;
let lastFrameTime = 0;
function stopWheel() {
  cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
}
function stopPageScroll() {
  stopWheel();
  cancelAnimationFrame(heroScrollFrame);
  heroScrollFrame = 0;
}
function advanceWheel(now) {
  const elapsed = Math.max(0, now - lastFrameTime);
  lastFrameTime = now;
  const distance = wheelTarget - wheelPosition;
  const done = Math.abs(distance) < 1;
  wheelPosition = done ? wheelTarget : wheelTarget - distance * Math.exp(-elapsed / 50);
  window.scrollTo({top: wheelPosition, behavior: 'instant'});
  wheelFrame = done ? 0 : requestAnimationFrame(advanceWheel);
}
window.addEventListener('pointerdown', stopPageScroll, {passive: true});
window.addEventListener('keydown', stopPageScroll);
window.addEventListener('resize', stopWheel);
window.addEventListener('wheel', event => {
  if (heroScrollFrame) stopPageScroll();
  const delta = event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1);
  if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.deltaX || event.deltaMode === WheelEvent.DOM_DELTA_PAGE ||
      Math.abs(delta) < 45 || event.target.closest?.('textarea, input, .open #menu')) {
    stopWheel();
    return;
  }

  const from = window.scrollY;
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  const continuing = wheelFrame && (wheelTarget - from) * delta > 0;
  wheelTarget = Math.max(0, Math.min(limit, (continuing ? wheelTarget : from) + delta));
  if (wheelTarget === from) return stopWheel();
  event.preventDefault();
  if (!wheelFrame) {
    wheelPosition = from;
    lastFrameTime = performance.now();
    wheelFrame = requestAnimationFrame(advanceWheel);
  }
}, {passive: false});

const hero = document.querySelector('.hero');
const scenes = hero.querySelectorAll('.scenes img');
const counter = hero.querySelector('.counter');
let slide = 0;
let start;
let slideTimer;
let heroVisible = true;
function scheduleSlide() {
  clearTimeout(slideTimer);
  if (heroVisible && !document.hidden && !start && counter.getAttribute('aria-pressed') === 'true') {
    slideTimer = setTimeout(() => changeScene(1), 6000);
  }
}
counter.addEventListener('click', () => {
  counter.setAttribute('aria-pressed', String(counter.getAttribute('aria-pressed') !== 'true'));
  scheduleSlide();
});
document.addEventListener('visibilitychange', scheduleSlide);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    scheduleSlide();
  }).observe(hero);
} else {
  scheduleSlide();
}
function changeScene(direction) {
  scenes[slide].classList.remove('current');
  slide = (slide + direction + scenes.length) % scenes.length;
  scenes[slide].classList.add('current');
  counter.firstElementChild.textContent = String(slide + 1).padStart(2, '0');
  counter.style.setProperty('--offset', slide * 100 + '%');
  scheduleSlide();
}
function bindControls(section, move, options) {
  section.querySelector('.prev').addEventListener('click', () => move(-1), options);
  section.querySelector('.next').addEventListener('click', () => move(1), options);
  section.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }, options);
}
bindControls(hero, changeScene);
hero.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('a,button')) return;
  start = {x: event.clientX, y: event.clientY};
  clearTimeout(slideTimer);
  hero.setPointerCapture(event.pointerId);
});
hero.addEventListener('lostpointercapture', () => {
  if (!start) return;
  start = null;
  scheduleSlide();
});
hero.addEventListener('pointerup', event => {
  if (!start || !event.isPrimary) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  start = null;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) changeScene(dx < 0 ? 1 : -1);
  else scheduleSlide();
});

function initCardSlider(rail) {
  const section = rail.closest('section');
  const cards = [...rail.children];
  const controller = new AbortController();
  const {signal} = controller;
  const count = cards.length;
  let position = 0;
  let target = 0;
  let step, visibleCards, frame, timer, wheelEnd, drag;
  let visible = false;
  let hovering = false;

  // Work in card widths. Wrap each card while it is outside the viewport.
  function render(value) {
    position = value;
    cards.forEach((card, index) => {
      const slot = ((index - position + 1) % count + count) % count - 1;
      card.style.translate = (slot - index) * step + 'px';
    });
  }
  function updateFocus() {
    const first = Math.round(position);
    cards.forEach((card, index) => {
      const slot = ((index - first) % count + count) % count;
      card.tabIndex = slot < visibleCards ? 0 : -1;
    });
  }
  function measure() {
    const gap = parseFloat(getComputedStyle(rail).columnGap);
    step = cards[0].getBoundingClientRect().width + gap;
    visibleCards = Math.floor((rail.clientWidth + gap + 1) / step);
    render(position);
    updateFocus();
  }
  function schedule() {
    clearTimeout(timer);
    if (signal.aborted || !visible || document.hidden || hovering || drag || rail.matches(':focus-within')) return;
    timer = setTimeout(() => slideTo(target + 1, 1050), 4000);
  }
  function slideTo(next, duration) {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    target = next;
    const from = position;
    const startTime = performance.now();
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - startTime) / duration));
      const eased = t * t * (3 - 2 * t);
      render(from + (target - from) * eased);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        updateFocus();
        schedule();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  rail.classList.add('loop');
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(rail);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    if (visible) rail.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    schedule();
  }, {threshold: .25});
  visibility.observe(rail);
  document.addEventListener('visibilitychange', schedule, {signal});
  bindControls(section, direction => {
    clearTimeout(wheelEnd);
    const focused = cards.indexOf(document.activeElement);
    if (focused >= 0) cards[(focused + direction + count) % count].focus({preventScroll: true});
    slideTo(target + direction, 620);
  }, {signal});
  rail.addEventListener('focusin', schedule, {signal});
  rail.addEventListener('focusout', () => queueMicrotask(schedule), {signal});
  rail.addEventListener('pointerenter', event => {
    hovering = event.pointerType === 'mouse';
    schedule();
  }, {signal});
  rail.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  }, {signal});

  // Keep vertical page scrolling native and follow a horizontal gesture directly.
  rail.addEventListener('dragstart', event => event.preventDefault(), {signal});
  rail.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    clearTimeout(timer);
    clearTimeout(wheelEnd);
    cancelAnimationFrame(frame);
    drag = {id: event.pointerId, x: event.clientX, from: position};
    rail.setPointerCapture(event.pointerId);
  }, {signal});
  rail.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    render(drag.from + (drag.x - event.clientX) / step);
  }, {signal});
  rail.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== drag?.id) return;
    const shift = position - drag.from;
    drag = null;
    const next = Math.round(position + Math.sign(shift) * .32);
    slideTo(next, 420);
  }, {signal});
  rail.addEventListener('wheel', event => {
    if (drag || event.ctrlKey || event.metaKey) return;
    const dx = event.shiftKey ? event.deltaY : event.deltaX;
    if (!dx || (!event.shiftKey && Math.abs(dx) < Math.abs(event.deltaY))) return;
    event.preventDefault();
    clearTimeout(timer);
    clearTimeout(wheelEnd);
    cancelAnimationFrame(frame);
    render(position + dx / step);
    wheelEnd = setTimeout(() => slideTo(Math.round(position), 340), 120);
  }, {signal, passive: false});

  return () => {
    controller.abort();
    resize.disconnect();
    visibility.disconnect();
    clearTimeout(timer);
    clearTimeout(wheelEnd);
    cancelAnimationFrame(frame);
    rail.classList.remove('loop');
    cards.forEach(card => {
      card.style.removeProperty('translate');
      card.removeAttribute('tabindex');
    });
  };
}
initCardSlider(document.querySelector('.team-grid'));

// On larger screens all properties stay in their original, fully focusable grid.
const mobileProperties = matchMedia('(max-width: 560px)');
let destroyPropertySlider;
function updatePropertyLayout() {
  destroyPropertySlider?.();
  destroyPropertySlider = mobileProperties.matches
    ? initCardSlider(document.querySelector('.properties-grid'))
    : null;
}
mobileProperties.addEventListener('change', updatePropertyLayout);
updatePropertyLayout();

if ('IntersectionObserver' in window) {
  const entrance = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      // Reveal a sliding row together, so new cards don't fade in mid-swipe.
      const row = entry.target.parentElement;
      const items = row.matches('.rail.loop') ? row.children : [entry.target];
      for (const item of items) {
        item.classList.add('arrive');
        entrance.unobserve(item);
      }
    }
  }, {rootMargin: '0px 0px 30px 0px'});
  document.querySelectorAll('.reveal').forEach(el => entrance.observe(el));
}

// Demo only. The contact details stay in the visitor's browser.
const form = document.querySelector('form');
const statusLine = document.getElementById('status');
const fields = Array.from(form.querySelectorAll('input,textarea'));
const messages = {
  fullName: ['მიუთითეთ სახელი და გვარი.', 'Enter your full name.'],
  phone: ['მიუთითეთ ტელეფონის ნომერი.', 'Enter a valid phone number.'],
  email: ['მიუთითეთ სწორი ელფოსტა.', 'Enter a valid email address.'],
  message: ['დაწერეთ შეტყობინება.', 'Enter your message.'],
  demo: ['დემო ვერსიაა. შეტყობინება არ გაგზავნილა.', 'This is a demo. Your message has not been sent.']
};
function showMessage(name = '') {
  statusLine.dataset.message = name;
  statusLine.textContent = name ? messages[name][Number(english())] : '';
}
function validField(field) {
  const text = field.value.trim();
  if (!text || !field.validity.valid) return false;
  if (field.name !== 'phone') return true;
  return /^\+?[\d ()-]+$/.test(text) && /^\d{7,15}$/.test(text.replace(/\D/g, ''));
}
form.addEventListener('input', event => {
  event.target.removeAttribute('aria-invalid');
  showMessage('');
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const invalid = fields.find(field => !validField(field));
  if (invalid) {
    invalid.setAttribute('aria-invalid', 'true');
    invalid.focus();
  }
  showMessage(invalid ? invalid.name : 'demo');
});

const languageButtons = document.querySelectorAll('.languages button');
const copy = Array.from(document.querySelectorAll('[data-en]'), el => [el, el.textContent]);
const labels = Array.from(document.querySelectorAll('[data-label]'), el => [el, el.getAttribute('aria-label')]);
const initialTitle = document.title;
languageButtons.forEach(button => {
  button.addEventListener('click', () => {
    if (document.documentElement.lang === button.lang) return;
    document.documentElement.lang = button.lang;
    document.title = english() ? 'Selected Properties by Ekaterine' : initialTitle;
    for (const [el, original] of copy) el.textContent = english() ? el.dataset.en : original;
    for (const [el, original] of labels) el.setAttribute('aria-label', english() ? el.dataset.label : original);
    languageButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    showMessage(statusLine.dataset.message);
    updateHeader();
  });
});
