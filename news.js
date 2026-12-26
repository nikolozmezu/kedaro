'use strict';

(() => {
  const url = new URL(location.href);
  const requested = url.searchParams.get('article');
  const sample = stories.find(story => story.slug === 'home-value');
  if (!stories.some(story => story.slug === requested)) {
    location.replace(url.searchParams.get('lang') === 'en' ? 'index.html?lang=en#news' : 'index.html#news');
    return;
  }
  // Keep previously shared article links working during the single-post demo.
  if (requested !== sample.slug) {
    url.searchParams.set('article', sample.slug);
    history.replaceState(history.state, '', url);
  }

  const topics = new Map([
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

  showArticle(sample);
})();
