'use strict';

(() => {
  const url = new URL(location.href);
  const requested = url.searchParams.get('article');
  const sample = stories.find(story => story.slug === 'home-value');
  const topics = new Map([
    ['all', ['ყველა', 'All']],
    ['property', ['უძრავი ქონება', 'Real estate']],
    ['investment', ['საინვესტიციო ბაზარი', 'Investment market']],
    ['business', ['ბიზნესი', 'Business']]
  ]);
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

  function makeCard(story) {
    const card = cardTemplate.content.firstElementChild.cloneNode(true);
    card.href = 'news.html?article=' + sample.slug;
    const img = card.querySelector('img');
    const full = 'assets/' + story.image + '.webp';
    if (story.preview) {
      const [name, width, fullWidth] = story.preview;
      img.sizes = '(max-width: 600px) 90vw, (max-width: 960px) 44vw, 32vw';
      img.srcset = 'assets/img/' + name + '.webp ' + width + 'w, ' + full + ' ' + fullWidth + 'w';
    }
    img.src = full;
    metadata(card, story);
    label(card.querySelector('h2'), story.title);
    label(card.querySelector('p'), story.summary);
    return card;
  }

  function showArchive() {
    const archive = document.querySelector('#archive').content.cloneNode(true);
    const grid = archive.querySelector('.news-grid');
    const controls = archive.querySelector('.topics');
    const picker = archive.querySelector('select');
    const mobile = matchMedia('(max-width: 760px)');
    const count = archive.querySelector('.result-count');
    const pagination = archive.querySelector('.pagination');
    const pageSize = 13;
    let topicMenu;
    let page = 1;
    let pages = 1;
    const cards = stories.map(makeCard);
    const lead = cards[0];
    const leadImage = lead.querySelector('img');
    lead.querySelector('.story-body').append(document.querySelector('#read-action').content.cloneNode(true));
    grid.append(...cards);
    const cardSizes = 'auto, (max-width: 760px) 90vw, (max-width: 960px) 45vw, 32vw';
    for (const image of grid.querySelectorAll('img[srcset]')) image.sizes = cardSizes;

    for (const [value, names] of topics) {
      const button = document.createElement('button');
      button.type = 'button';
      button.value = value;
      label(button, names);
      button.addEventListener('click', () => filter(value));
      controls.append(button);
      const option = document.createElement('option');
      option.value = value;
      label(option, value === 'all' ? ['ყველა თემა', 'All topics'] : names);
      picker.append(option);
    }

    // Keep the native select usable while the phone-only dropdown loads.
    function enhancePicker() {
      const script = document.createElement('script');
      script.src = 'assets/vendor/choices-11.2.4/choices.search-prefix.min.js';
      script.onload = () => {
        topicMenu = new Choices(picker, {
          labelId: 'topic-label topic-value',
          searchEnabled: false,
          shouldSort: false,
          itemSelectText: '',
          position: 'bottom'
        });
        // Expose one labelled combobox and its list, without a duplicate selected option.
        const { containerOuter, itemList, choiceList } = topicMenu;
        itemList.element.id = 'topic-value';
        itemList.element.setAttribute('aria-hidden', 'true');
        choiceList.element.id = 'topic-options';
        choiceList.element.setAttribute('aria-labelledby', 'topic-label');
        containerOuter.element.setAttribute('role', 'combobox');
        containerOuter.element.setAttribute('aria-haspopup', 'listbox');
        containerOuter.element.setAttribute('aria-controls', choiceList.element.id);
        mobile.addEventListener('change', () => topicMenu.hideDropdown());
      };
      document.head.append(script);
    }

    function pageURL(number) {
      const target = new URL(location.href);
      if (number === 1) target.searchParams.delete('page');
      else target.searchParams.set('page', number);
      return target;
    }

    function pageItem(number, direction) {
      const en = document.documentElement.lang === 'en';
      const current = number === page;
      const disabled = number < 1 || number > pages;
      const item = document.createElement(current || disabled ? 'span' : 'a');
      if (current) item.setAttribute('aria-current', 'page');
      else if (disabled) item.setAttribute('aria-disabled', 'true');
      else {
        const target = pageURL(number);
        if (en) target.searchParams.set('lang', 'en');
        else target.searchParams.delete('lang');
        item.href = target.href;
      }
      if (direction) {
        const previous = direction === 'prev';
        item.className = 'circle ' + direction;
        if (!disabled) item.rel = direction;
        item.setAttribute('aria-label', previous
          ? (en ? 'Previous page' : 'წინა გვერდი')
          : (en ? 'Next page' : 'შემდეგი გვერდი'));
        item.append(document.querySelector('#page-arrow').content.cloneNode(true));
      } else {
        item.className = 'page-number';
        item.textContent = number;
        item.setAttribute('aria-label', (en ? 'Page ' : 'გვერდი ') + number);
      }
      return item;
    }

    function updateLabels() {
      const total = cards.filter(card => !card.hidden).length;
      count.textContent = document.documentElement.lang === 'en' ? total + ' articles' : total + ' სტატია';
      pagination.hidden = pages <= 1;
      pagination.replaceChildren();
      if (pagination.hidden) return;
      pagination.append(pageItem(page - 1, 'prev'));
      for (let i = 1; i <= pages; i++) pagination.append(pageItem(i));
      pagination.append(pageItem(page + 1, 'next'));
    }

    function filter(topic, requestedPage = 1) {
      if (topicMenu) topicMenu.setChoiceByValue(topic);
      else picker.value = topic;
      for (const button of controls.children) {
        button.setAttribute('aria-pressed', String(button.value === topic));
      }
      const matches = cards.filter((card, index) => topic === 'all' || stories[index].topic === topic);
      pages = Math.max(1, Math.ceil(matches.length / pageSize));
      page = Number.isInteger(requestedPage) ? Math.min(pages, Math.max(1, requestedPage)) : 1;
      const start = (page - 1) * pageSize;
      const visible = matches.slice(start, start + pageSize);
      for (const card of cards) card.hidden = !visible.includes(card);
      const showLead = topic === 'all' && page === 1;
      lead.classList.toggle('lead-story', showLead);
      leadImage.sizes = showLead ? '(max-width: 760px) 90vw, 50vw' : cardSizes;
      leadImage.loading = lead.hidden ? 'lazy' : 'eager';
      leadImage.fetchPriority = lead.hidden ? 'auto' : 'high';

      // Keep the archive selection on back/reload, without changing the demo article link.
      const current = pageURL(page);
      if (topic === 'all') current.searchParams.delete('topic');
      else current.searchParams.set('topic', topic);
      if (current.href !== location.href) {
        history.replaceState(history.state, '', current);
        if (grid.isConnected) grid.animate([{ opacity: .45, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
          duration: 360, easing: 'ease-out'
        });
      }
      updateLabels();
    }

    picker.addEventListener('change', () => filter(picker.value));
    document.addEventListener('site-language', () => {
      topicMenu?.refresh();
      updateLabels();
    });
    const initial = url.searchParams.get('topic');
    filter(topics.has(initial) ? initial : 'all', Number(url.searchParams.get('page')));
    document.querySelector('#menu [data-go="news"]').setAttribute('aria-current', 'page');
    document.getElementById('home').append(archive);
    if (mobile.matches) enhancePicker();
    else mobile.addEventListener('change', enhancePicker, { once: true });
  }

  function showArticle(story) {
    const reader = document.querySelector('#reader').content.cloneNode(true);
    label(reader.querySelector('h1'), story.title);
    metadata(reader, story);
    reader.querySelector('.reading-cover img').src = 'assets/' + story.image + '.webp';
    const content = document.getElementById('article-' + story.slug);
    reader.querySelector('.prose').append(content.content.cloneNode(true));
    const photos = Array.from(reader.querySelectorAll('[data-alt-en]'), img => [img, img.alt]);
    const more = stories.filter(item => item !== story)
      .sort((a, b) => Number(b.topic === story.topic) - Number(a.topic === story.topic))
      .slice(0, 3);
    reader.querySelector('.news-grid').append(...more.map(makeCard));
    document.title = story.title[0] + ' — By Ekaterine';
    document.body.dataset.titleEn = story.title[1] + ' — By Ekaterine';
    const description = document.querySelector('meta[name="description"]');
    const sharing = reader.querySelector('.article-share');
    function localizeArticle() {
      const lang = document.documentElement.lang === 'en' ? 1 : 0;
      description.content = story.summary[lang];
      for (const [image, original] of photos) image.alt = lang ? image.dataset.altEn : original;
      // Share the article in the reader's language, without version tags.
      const base = location.protocol === 'file:' ? 'https://nikolozmezu.github.io/kedaro/' : location.href;
      const article = new URL('news.html', base);
      article.searchParams.set('article', story.slug);
      if (lang) article.searchParams.set('lang', 'en');
      const url = encodeURIComponent(article.href);
      const message = encodeURIComponent(story.title[lang] + '\n' + article.href);
      sharing.querySelector('[data-share="facebook"]').href = 'https://www.facebook.com/sharer/sharer.php?u=' + url;
      sharing.querySelector('[data-share="whatsapp"]').href = 'https://wa.me/?text=' + message;
      sharing.querySelector('[data-share="linkedin"]').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + url;
    }
    localizeArticle();
    document.addEventListener('site-language', localizeArticle);
    document.getElementById('home').append(reader);
  }

  if (stories.some(story => story.slug === requested)) {
    // Keep previously shared article links working during the single-post demo.
    if (requested !== sample.slug) {
      url.searchParams.set('article', sample.slug);
      history.replaceState(history.state, '', url);
    }
    showArticle(sample);
  } else {
    showArchive();
  }
})();
