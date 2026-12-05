(() => {
  'use strict';
  document.documentElement.dataset.design = 'ink';
  const filters = new Set(['systems', 'apps', 'ai', 'creative', 'live']);
  const projects = new Set(['patientflow', 'life-preference', 'gitlet', 'procmon', 'agent-skills', 'inkline', 'lingograph-agent']);
  const notes = Boolean(document.querySelector('.case-main'));
  const homeURL = new URL('index.html', location.href);
  const notesURL = new URL('project-notes.html', location.href);
  const links = [...document.querySelectorAll('a[href]')].filter(link => {
    const url = new URL(link.href);
    return url.origin === location.origin && url.pathname === (notes ? homeURL.pathname : notesURL.pathname);
  });

  function syncLinks() {
    const current = new URL(location.href);
    // Old bookmarks keep their filters and fragments in the single current design.
    if (current.searchParams.has('design')) {
      current.searchParams.delete('design');
      history.replaceState(history.state, '', current);
    }
    const params = current.searchParams;
    let project;
    try { project = decodeURIComponent(location.hash.slice(1)); } catch { /* Invalid fragments use the project list. */ }
    links.forEach(link => {
      const url = new URL(link.href);
      url.searchParams.delete('design');
      const filter = params.get('filter');
      if (filters.has(filter)) url.searchParams.set('filter', filter);
      else url.searchParams.delete('filter');
      const query = (params.get('q') || '').trim().slice(0, 100);
      if (query) url.searchParams.set('q', query);
      else url.searchParams.delete('q');
      if (notes) url.hash = projects.has(project) ? project : 'projects';
      link.href = `${url.pathname}${url.search}${url.hash}`;
    });
  }

  for (const event of ['portfolio:navigation', 'popstate', 'hashchange', 'pageshow']) window.addEventListener(event, syncLinks);
  // Keep native navigation, modifier-click, downloads, and browser history intact.
  // Refresh before activation as a safeguard when another script changes the URL.
  for (const event of ['click', 'auxclick', 'contextmenu']) document.addEventListener(event, syncLinks, {capture:true});
  syncLinks();

  // A decorative reading indicator follows content height, including disclosures.
  const header = document.querySelector('.site-header');
  if (header) {
    const progress = document.createElement('span');
    progress.className = 'reading-progress';
    progress.setAttribute('aria-hidden', 'true');
    header.append(progress);
    let frame = 0;
    function updateProgress() {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      progress.style.transform = `scaleX(${fraction})`;
    }
    function scheduleProgress() {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    }
    for (const event of ['scroll', 'resize', 'pageshow', 'portfolio:navigation']) {
      window.addEventListener(event, scheduleProgress, {passive:true});
    }
    document.addEventListener('toggle', scheduleProgress, true);
    if ('ResizeObserver' in window) new ResizeObserver(scheduleProgress).observe(document.body);
    scheduleProgress();
  }
})();
