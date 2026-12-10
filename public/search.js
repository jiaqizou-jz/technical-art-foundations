const page = document.querySelector('[data-wiki-search]');
const form = page.querySelector('form');
const field = page.querySelector('input[type="search"]');
const results = page.querySelector('.search-results');
const message = page.querySelector('[role="status"]');
const more = page.querySelector('[data-more-results]');
const { wikiSearch: base, searchBundle: bundle } = page.dataset;
const pageSize = 12;
let engine;
let hits = [];
let request = 0;
let timer;

function loadEngine() {
  engine ??= import(bundle).then(async (module) => {
    await module.options({ baseUrl: base });
    return module;
  }).catch((error) => {
    engine = undefined;
    throw error;
  });
  return engine;
}

function resultItem(match) {
  const item = document.createElement('li');
  const heading = document.createElement('h2');
  const link = document.createElement('a');
  link.href = match.url;
  link.textContent = match.meta.title;
  heading.append(link);
  item.append(heading);
  if (match.meta.kind) {
    const kind = document.createElement('span');
    kind.className = 'search-result-kind';
    kind.textContent = match.meta.kind;
    heading.append(' ', kind);
  }

  const excerpt = document.createElement('p');
  const snippet = new DOMParser().parseFromString(match.excerpt, 'text/html');
  for (const part of snippet.body.childNodes) {
    if (part.nodeName === 'MARK') {
      const highlight = document.createElement('mark');
      highlight.textContent = part.textContent;
      excerpt.append(highlight);
    } else {
      excerpt.append(part.textContent ?? '');
    }
  }
  item.append(excerpt);
  return item;
}

async function showMore(activeRequest, focusNewResults = false) {
  const start = results.children.length;
  more.disabled = true;
  try {
    const batch = await Promise.all(hits.slice(start, start + pageSize).map((hit) => hit.data()));
    if (activeRequest !== request) return;
    results.append(...batch.map(resultItem));
    more.hidden = results.children.length >= hits.length;
    if (focusNewResults) results.children[start]?.querySelector('a')?.focus();
  } catch (error) {
    console.warn('Could not load a search result', error);
    if (activeRequest === request) message.textContent = 'Some results could not load. Try searching again.';
  } finally {
    if (activeRequest === request) more.disabled = false;
  }
}

async function search() {
  const activeRequest = ++request;
  const query = field.value.trim();
  const url = new URL(location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  history.replaceState(history.state, '', url);
  results.replaceChildren();
  more.hidden = true;
  if (!query) {
    message.textContent = '';
    return;
  }
  message.textContent = 'Searching…';

  try {
    const found = (await (await loadEngine()).search(query))?.results ?? [];
    if (activeRequest !== request) return;
    hits = found;
    message.textContent = hits.length ? `${hits.length} ${hits.length === 1 ? 'result' : 'results'}` : 'No matches. Try a shorter or different term.';
    if (hits.length) await showMore(activeRequest);
  } catch (error) {
    console.warn('Could not search the course wiki', error);
    if (activeRequest === request) message.textContent = 'Search could not load. Try again in a moment.';
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  window.clearTimeout(timer);
  void search();
});
field.addEventListener('input', () => {
  window.clearTimeout(timer);
  timer = window.setTimeout(search, 180);
});
more.addEventListener('click', () => void showMore(request, true));

field.value = (new URLSearchParams(location.search).get('q') ?? '').slice(0, field.maxLength);
if (field.value.trim()) void search();
else field.focus();

export {};
