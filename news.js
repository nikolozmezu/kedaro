'use strict';

(() => {
  const params = new URLSearchParams(location.search);
  const buttons = [...document.querySelectorAll('.topics button')];
  const topics = new Map(buttons.map(button => [button.value, [button.textContent, button.dataset.en]]));
  const selected = topics.has(params.get('topic')) ? params.get('topic') : 'all';
  const archive = document.querySelector('.archive');
  const cardTemplate = document.querySelector('#story-card');

  // Prepare the same text pairs used by the site's KA / EN switch.
  function label(element, [ka, en]) {
    element.textContent = ka;
    element.dataset.en = en;
  }

  function metadata(container, story) {
    label(container.querySelector('.meta span'), topics.get(story.topic));
    const date = container.querySelector('time');
    date.dateTime = story.date;
    date.textContent = story.date.split('-').reverse().join('.');
  }

  function makeCard(story, featured = false) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.href = 'news.html?article=' + story.slug;
    card.dataset.topic = story.topic;
    const img = card.querySelector('img');
    const full = 'assets/' + story.image + '.webp';
    if (story.preview && !featured) {
      const [name, width, fullWidth] = story.preview;
      img.sizes = '(max-width: 600px) 90vw, (max-width: 960px) 44vw, 32vw';
      img.srcset = 'assets/img/' + name + '.webp ' + width + 'w, ' + full + ' ' + fullWidth + 'w';
    }
    img.src = full;
    if (featured) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
      card.querySelector('.button').setAttribute('aria-hidden', 'true');
    } else {
      card.querySelector('.button').remove();
    }
    metadata(card, story);
    label(card.querySelector('h2'), story.title);
    label(card.querySelector('p'), story.summary);
    return card;
  }

  function showArchive() {
    const grid = archive.querySelector('.news-grid');
    const picker = archive.querySelector('select');
    const count = archive.querySelector('.result-count');
    const cards = stories.map((story, index) => makeCard(story, index === 0));
    grid.append(...cards);
    for (const [value, names] of topics) {
      const option = document.createElement('option');
      option.value = value;
      label(option, value === 'all' ? ['ყველა თემა', 'All topics'] : names);
      picker.append(option);
    }

    function updatePicker() {
      archive.querySelector('.topic-picker span').textContent = picker.selectedOptions[0].textContent;
    }
    function filter(topic, update = true) {
      const all = topic === 'all';
      picker.value = topic;
      updatePicker();
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.value === topic)));
      cards[0].classList.toggle('lead-story', all);
      for (const card of cards) {
        card.hidden = !all && card.dataset.topic !== topic;
        // Preserve the selection when the reader follows an article and comes back.
        const url = new URL(card.href);
        if (all) url.searchParams.delete('topic');
        else url.searchParams.set('topic', topic);
        card.href = url.href;
      }
      const total = cards.filter(card => !card.hidden).length;
      grid.classList.toggle('pair', total === 2);
      if (!update) return;
      count.textContent = document.documentElement.lang === 'en' ? total + ' articles' : total + ' სტატია';
      const url = new URL(location.href);
      if (all) url.searchParams.delete('topic');
      else url.searchParams.set('topic', topic);
      history.replaceState(history.state, '', url);
    }

    buttons.forEach(button => button.addEventListener('click', () => filter(button.value)));
    picker.addEventListener('change', () => filter(picker.value));
    document.addEventListener('site-language', updatePicker);
    window.addEventListener('pageshow', () => {
      picker.value = buttons.find(button => button.getAttribute('aria-pressed') === 'true').value;
      updatePicker();
    });
    filter(selected, false);
  }

  function setupCopy(button) {
    const [action, done] = button.querySelectorAll('span');
    let timer;
    button.addEventListener('click', async () => {
      const url = new URL(location.href);
      url.searchParams.delete('topic');
      url.searchParams.delete('v');
      try {
        await navigator.clipboard.writeText(url.href);
      } catch {
        // If clipboard access is unavailable, make the URL selectable in place.
        const input = document.createElement('input');
        input.type = 'text';
        input.readOnly = true;
        input.className = 'article-url';
        input.value = url.href;
        input.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Article link' : 'სტატიის ბმული');
        input.addEventListener('blur', () => input.replaceWith(button), {once: true});
        button.replaceWith(input);
        input.select();
        return;
      }
      action.hidden = true;
      done.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        done.hidden = true;
        action.hidden = false;
      }, 2200);
    });
  }

  function showArticle(story) {
    const reader = document.querySelector('#reader').content.cloneNode(true);
    label(reader.querySelector('h1'), story.title);
    metadata(reader, story);
    reader.querySelector('.reading-cover img').src = 'assets/' + story.image + '.webp';
    const text = reader.querySelector('.prose');
    function write(tag, pair) {
      const el = document.createElement(tag);
      label(el, pair);
      text.append(el);
    }
    write('p', story.intro);
    for (const [heading, paragraph] of story.sections) {
      write('h2', heading);
      write('p', paragraph);
    }
    if (selected !== 'all') {
      for (const back of reader.querySelectorAll('.back-link')) {
        back.href = 'news.html?topic=' + selected;
        label(back.querySelector('span'), ['უკან დაბრუნება', 'Back to news']);
      }
    }
    setupCopy(reader.querySelector('.copy-link'));
    const more = stories.filter(item => item !== story)
      .sort((a, b) => Number(b.topic === story.topic) - Number(a.topic === story.topic))
      .slice(0, 3);
    reader.querySelector('.news-grid').append(...more.map(item => makeCard(item)));
    document.title = story.title[0] + ' — By Ekaterine';
    document.body.dataset.titleEn = story.title[1] + ' — By Ekaterine';
    const description = document.querySelector('meta[name="description"]');
    description.content = story.summary[0];
    document.addEventListener('site-language', () => {
      description.content = story.summary[document.documentElement.lang === 'en' ? 1 : 0];
    });
    document.querySelector('#menu .active').setAttribute('aria-current', 'true');
    archive.replaceWith(reader);
  }

  const opened = stories.find(story => story.slug === params.get('article'));
  if (opened) showArticle(opened);
  else showArchive();
})();
