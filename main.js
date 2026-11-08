(() => {
  'use strict';
  const root = document.documentElement;
  root.dataset.design = 'ink';
  root.classList.add('js');
  const cards = [...document.querySelectorAll('[data-category]')];
  const moreProjects = document.querySelector('#more-projects');
  const archiveCards = [...moreProjects.querySelectorAll('[data-category]')];
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const filters = new Set(filterButtons.map(button => button.dataset.filter));
  const searchInput = document.querySelector('#project-search');
  const clearSearch = document.querySelector('#clear-project-search');
  const emptyProjects = document.querySelector('#project-empty');
  const searchableText = new Map(cards.map(card => [card, `${card.id} ${card.dataset.category} ${card.textContent}`.toLocaleLowerCase()]));
  const expandedByFilter = new Map([['all', moreProjects.open]]);
  let searchQuery = '';
  let activeFilter;
  function updateProjects() {
    const archiveCount = archiveCards.filter(card => !card.hidden).length;
    const count = cards.filter(card => !card.hidden && (!moreProjects.contains(card) || (!moreProjects.hidden && moreProjects.open))).length;
    document.querySelector('#project-count').textContent = `Showing ${count} of ${cards.length} projects${searchQuery ? ` for “${searchQuery}”` : ''}`;
    moreProjects.querySelector('summary span:first-child').textContent = `${moreProjects.open ? 'Hide' : 'Show'} additional projects (${archiveCount})`;
    emptyProjects.hidden = cards.some(card => !card.hidden);
    clearSearch.hidden = !searchQuery;
  }
  function renderProjects() {
    const terms = searchQuery.toLocaleLowerCase().split(/\s+/).filter(Boolean);
    cards.forEach(card => {
      const matchesCategory = activeFilter === 'live' ? card.hasAttribute('data-live') : activeFilter === 'all' || card.dataset.category === activeFilter;
      card.hidden = !matchesCategory || !terms.every(term => searchableText.get(card).includes(term));
    });
    moreProjects.hidden = !archiveCards.some(card => !card.hidden);
    updateProjects();
    scheduleScrollUpdate();
    window.dispatchEvent(new Event('portfolio:projects'));
  }
  function setSearch(value) {
    const next = (value || '').trim().slice(0, 100);
    if (!searchQuery && next && activeFilter) expandedByFilter.set(activeFilter, moreProjects.open);
    const wasSearching = Boolean(searchQuery);
    searchQuery = next;
    if (next) moreProjects.open = true;
    else if (wasSearching) moreProjects.open = expandedByFilter.get(activeFilter) ?? activeFilter !== 'all';
    renderProjects();
  }
  function targetFor(hash) {
    try { return hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; }
    catch { return null; }
  }
  function scrollTarget(target) {
    if (target.matches('.section')) return target.querySelector(':scope > .section-heading, :scope > .about-intro') || target;
    if (target.id === 'contact') return target.querySelector(':scope > .eyebrow') || target;
    return target;
  }
  function writeFilter(url) {
    url.searchParams.delete('design');
    if (activeFilter === 'all') url.searchParams.delete('filter');
    else url.searchParams.set('filter', activeFilter);
    if (searchQuery) url.searchParams.set('q', searchQuery);
    else url.searchParams.delete('q');
    return url;
  }
  function applyFilter(value, rememberExpansion = true) {
    const next = filters.has(value) ? value : 'all';
    if (next === activeFilter) return;
    if (rememberExpansion && activeFilter && !searchQuery) expandedByFilter.set(activeFilter, moreProjects.open);
    activeFilter = next;
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === next)));
    moreProjects.open = searchQuery ? true : expandedByFilter.has(next) ? expandedByFilter.get(next) : next !== 'all';
    renderProjects();
  }
  function revealTarget(target) {
    if (target.closest('.project-card')?.hidden) {
      searchInput.value = '';
      setSearch('');
      applyFilter('all');
    }
    if (moreProjects.contains(target)) {
      moreProjects.hidden = false;
      moreProjects.open = true;
      expandedByFilter.set(activeFilter, true);
      updateProjects();
    }
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function focusTarget(target) {
    const destination = target.matches('main') ? target : target.querySelector('h1, h2, h3') || target;
    if (!destination.hasAttribute('tabindex')) destination.setAttribute('tabindex', '-1');
    destination.focus({preventScroll:true});
  }
  const menu = document.querySelector('#menu');
  const nav = document.querySelector('#navigation');
  const header = document.querySelector('.site-header');
  function setMenu(open, returnFocus = false) {
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    menu.textContent = open ? 'Close' : 'Menu';
    if (returnFocus) menu.focus({preventScroll:true});
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    setMenu(open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('pointerdown', event => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false, true);
  });
  matchMedia('(min-width: 651px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
    scheduleScrollUpdate();
  });
  const navLinks = [...nav.querySelectorAll('a')];
  const sections = navLinks.map(link => targetFor(link.hash));
  let scrollFrame = 0;
  function updateScrollState() {
    scrollFrame = 0;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
    const threshold = header.getBoundingClientRect().bottom + 24;
    let current = sections.filter(section => section.getBoundingClientRect().top <= threshold).at(-1);
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
    navLinks.forEach(link => {
      if (current && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleScrollUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollState);
  }
  window.addEventListener('scroll', scheduleScrollUpdate, {passive:true});
  window.addEventListener('resize', scheduleScrollUpdate, {passive:true});
  filterButtons.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.filter === activeFilter) return;
    applyFilter(button.dataset.filter);
    const url = writeFilter(new URL(location.href));
    if (targetFor(url.hash)?.closest('.project-card')?.hidden) url.hash = 'projects';
    history.pushState(null, '', url);
    window.dispatchEvent(new Event('portfolio:navigation'));
  }));
  function updateSearchURL() {
    const url = writeFilter(new URL(location.href));
    if (targetFor(url.hash)?.closest('.project-card')?.hidden) url.hash = 'projects';
    history.replaceState(history.state, '', url);
    window.dispatchEvent(new Event('portfolio:navigation'));
  }
  searchInput.closest('.project-search').hidden = false;
  searchInput.addEventListener('input', () => {
    setSearch(searchInput.value);
    updateSearchURL();
  });
  function resetSearch(resetFilter = false) {
    searchInput.value = '';
    setSearch('');
    if (resetFilter) applyFilter('all');
    updateSearchURL();
    searchInput.focus({preventScroll:true});
  }
  clearSearch.addEventListener('click', () => resetSearch());
  document.querySelector('#reset-project-search').addEventListener('click', () => resetSearch(true));
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape' && searchInput.value) {
      event.preventDefault();
      resetSearch();
    }
  });
  moreProjects.addEventListener('toggle', () => {
    if (!searchQuery) expandedByFilter.set(activeFilter, moreProjects.open);
    updateProjects();
    scheduleScrollUpdate();
  });
  document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = targetFor(link.hash);
    if (!target) return;
    event.preventDefault();
    revealTarget(target);
    const url = writeFilter(new URL(location.href));
    url.hash = link.hash;
    if (url.href !== location.href) history.pushState(null, '', url);
    window.dispatchEvent(new Event('portfolio:navigation'));
    setMenu(false);
    // Long animated trips across the portfolio can be disorienting. Animate
    // only nearby destinations, and always honour the reduced-motion setting.
    const destination = scrollTarget(target);
    const distance = Math.abs(destination.getBoundingClientRect().top - header.getBoundingClientRect().bottom);
    const animate = !reducedMotion.matches && distance < window.innerHeight * .75;
    destination.scrollIntoView({block:'start', behavior:animate ? 'smooth' : 'instant'});
    focusTarget(target);
    scheduleScrollUpdate();
  }));
  function restoreNavigation() {
    const params = new URL(location.href).searchParams;
    // Restore the query before the category so archive expansion belongs to
    // the destination filter rather than the page we are leaving.
    searchQuery = (params.get('q') || '').trim().slice(0, 100);
    searchInput.value = searchQuery;
    applyFilter(params.get('filter'), false);
    moreProjects.open = searchQuery ? true : expandedByFilter.get(activeFilter) ?? activeFilter !== 'all';
    renderProjects();
    const target = targetFor(location.hash);
    if (target) {
      revealTarget(target);
      const url = writeFilter(new URL(location.href));
      if (url.href !== location.href) history.replaceState(null, '', url);
      requestAnimationFrame(() => {
        scrollTarget(target).scrollIntoView({block:'start', behavior:'instant'});
        focusTarget(target);
        scheduleScrollUpdate();
      });
    }
    setMenu(false);
    scheduleScrollUpdate();
    window.dispatchEvent(new Event('portfolio:navigation'));
  }
  window.addEventListener('popstate', restoreNavigation);
  window.addEventListener('hashchange', restoreNavigation);
  window.addEventListener('pageshow', scheduleScrollUpdate);
  restoreNavigation();
  document.querySelector('#year').textContent = String(new Date().getFullYear());
})();
