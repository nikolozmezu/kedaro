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
  section.focus({preventScroll: true});
  section.scrollIntoView({behavior: 'smooth', block: 'start'});
});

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
function advanceWheel(now) {
  const elapsed = Math.max(0, now - lastFrameTime);
  lastFrameTime = now;
  const distance = wheelTarget - wheelPosition;
  const done = Math.abs(distance) < 1;
  wheelPosition = done ? wheelTarget : wheelTarget - distance * Math.exp(-elapsed / 50);
  window.scrollTo({top: wheelPosition, behavior: 'instant'});
  wheelFrame = done ? 0 : requestAnimationFrame(advanceWheel);
}
window.addEventListener('pointerdown', stopWheel, {passive: true});
window.addEventListener('keydown', stopWheel);
window.addEventListener('resize', stopWheel);
window.addEventListener('wheel', event => {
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
function bindControls(section, move) {
  section.querySelector('.prev').addEventListener('click', () => move(-1));
  section.querySelector('.next').addEventListener('click', () => move(1));
  section.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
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

// Native scroll snapping keeps swipes and trackpads usable between breakpoints.
document.querySelectorAll('.rail').forEach(rail => {
  const section = rail.closest('section');
  let target = 0;
  let settling;
  function move(direction) {
    const limit = rail.scrollWidth - rail.clientWidth;
    if (limit <= 1) return;
    const step = rail.children[1].offsetLeft - rail.firstElementChild.offsetLeft;
    const index = Math.round(target / step) + direction;
    if (direction > 0 && target >= limit - 2) target = 0;
    else if (direction < 0 && target < 2) target = limit;
    else target = Math.max(0, Math.min(limit, index * step));
    rail.scrollTo({left: target, behavior: 'smooth'});
  }
  bindControls(section, move);
  rail.addEventListener('scroll', () => {
    clearTimeout(settling);
    settling = setTimeout(() => { target = rail.scrollLeft; }, 100);
  }, {passive: true});
  window.addEventListener('resize', () => { target = rail.scrollLeft; });
});

if ('IntersectionObserver' in window) {
  const entrance = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrive');
      entrance.unobserve(entry.target);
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
