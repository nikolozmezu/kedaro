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
    const initial = url.searchParams.get('topic');
    const topic = topics.has(initial) ? initial : 'all';
    const grid = archive.querySelector('.news-grid');
    const controls = archive.querySelector('.topics');
    const picker = archive.querySelector('.topic-picker select');
    const sort = archive.querySelector('.sort-picker select');
    const mobile = matchMedia('(max-width: 760px)');
    const count = archive.querySelector('.result-count');
    const pagination = archive.querySelector('.pagination');
    const pageSize = 13;
    let topicMenu;
    let sortMenu;
    let page = 1;
    let pages = 1;
    const cards = stories.map(story => ({ story, card: makeCard(story) }));
    const readAction = document.querySelector('#read-action').content.firstElementChild.cloneNode(true);
    const cardSizes = 'auto, (max-width: 760px) 90vw, (max-width: 960px) 45vw, 32vw';

    if (topic !== 'all') {
      const heading = archive.querySelector('h1');
      const names = topics.get(topic);
      heading.dataset.topic = topic;
      label(heading, names);
      document.title = names[0] + ' — By Ekaterine';
      document.body.dataset.titleEn = names[1] + ' — By Ekaterine';
    }

    for (const [value, names] of topics) {
      const link = document.createElement('a');
      link.dataset.topic = value;
      if (value === topic) link.setAttribute('aria-current', 'page');
      label(link, names);
      controls.append(link);
      const option = document.createElement('option');
      option.value = value;
      label(option, value === 'all' ? ['ყველა თემა', 'All topics'] : names);
      picker.append(option);
    }
    picker.value = topic;

    function enhancePicker(select, name) {
      const menu = new Choices(select, {
        labelId: name + '-label ' + name + '-value',
        searchEnabled: false,
        shouldSort: false,
        itemSelectText: '',
        position: 'bottom'
      });
      // Expose one labelled combobox and its list, without a duplicate selected option.
      const { containerOuter, itemList, choiceList } = menu;
      itemList.element.id = name + '-value';
      itemList.element.setAttribute('aria-hidden', 'true');
      choiceList.element.id = name + '-options';
      choiceList.element.setAttribute('aria-labelledby', name + '-label');
      containerOuter.element.setAttribute('role', 'combobox');
      containerOuter.element.setAttribute('aria-haspopup', 'listbox');
      containerOuter.element.setAttribute('aria-controls', choiceList.element.id);
      return menu;
    }

    // Both native selects stay usable while the archive loads its dropdowns.
    function loadMenus() {
      const script = document.createElement('script');
      script.src = 'assets/vendor/choices-11.2.4/choices.search-prefix.min.js';
      script.onload = () => {
        topicMenu = enhancePicker(picker, 'topic');
        sortMenu = enhancePicker(sort, 'sort');
        mobile.addEventListener('change', () => {
          topicMenu.hideDropdown();
          sortMenu.hideDropdown();
        });
      };
      document.head.append(script);
    }

    // ISO dates sort chronologically. Move the existing cards so translations stay attached.
    function orderCards() {
      const direction = sort.value === 'oldest' ? 1 : -1;
      cards.sort((a, b) => direction * a.story.date.localeCompare(b.story.date));
      grid.append(...cards.map(item => item.card));
      cards[0]?.card.querySelector('.story-body').append(readAction);
    }

    function pageURL(number, category = topic) {
      const target = new URL(location.href);
      if (category === 'all') target.searchParams.delete('topic');
      else target.searchParams.set('topic', category);
      if (sort.value === 'oldest') target.searchParams.set('sort', 'oldest');
      else target.searchParams.delete('sort');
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
      const total = cards.filter(item => !item.card.hidden).length;
      count.textContent = document.documentElement.lang === 'en' ? total + ' articles' : total + ' სტატია';
      pagination.hidden = pages <= 1;
      pagination.replaceChildren();
      if (pagination.hidden) return;
      pagination.append(pageItem(page - 1, 'prev'));
      for (let i = 1; i <= pages; i++) pagination.append(pageItem(i));
      pagination.append(pageItem(page + 1, 'next'));
    }

    function showPage(requestedPage = 1) {
      orderCards();
      for (const link of controls.children) link.href = pageURL(1, link.dataset.topic).href;
      const matches = cards.filter(item => topic === 'all' || item.story.topic === topic);
      pages = Math.max(1, Math.ceil(matches.length / pageSize));
      page = Number.isInteger(requestedPage) ? Math.min(pages, Math.max(1, requestedPage)) : 1;
      const start = (page - 1) * pageSize;
      const visible = matches.slice(start, start + pageSize);
      for (const item of cards) {
        const { card } = item;
        const first = item === visible[0];
        const featured = first && topic === 'all' && page === 1;
        card.hidden = !visible.includes(item);
        card.classList.toggle('lead-story', featured);
        const image = card.querySelector('img');
        if (image.srcset) image.sizes = featured ? '(max-width: 760px) 90vw, 50vw' : cardSizes;
        image.loading = first ? 'eager' : 'lazy';
        image.fetchPriority = first ? 'high' : 'auto';
      }

      // Sorting updates the current page. A category change is a separate navigation.
      const current = pageURL(page);
      if (current.href !== location.href) {
        history.replaceState(history.state, '', current);
        if (grid.isConnected) grid.animate([{ opacity: .45, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
          duration: 360, easing: 'ease-out'
        });
      }
      updateLabels();
    }

    picker.addEventListener('change', () => location.assign(pageURL(1, picker.value).href));
    window.addEventListener('pageshow', event => {
      // Back/forward can restore the mobile selection made just before leaving.
      if (event.persisted) {
        picker.value = topic;
        topicMenu?.setChoiceByValue(topic);
      }
    });
    sort.addEventListener('change', () => showPage());
    document.addEventListener('site-language', () => {
      topicMenu?.refresh();
      sortMenu?.refresh();
      updateLabels();
    });
    sort.value = url.searchParams.get('sort') === 'oldest' ? 'oldest' : 'newest';
    showPage(Number(url.searchParams.get('page')));
    document.querySelector('#menu [data-go="news"]').setAttribute('aria-current', 'page');
    document.getElementById('home').append(archive);
    loadMenus();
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
