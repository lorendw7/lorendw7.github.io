(() => {
  'use strict';
  document.documentElement.classList.add('js');
  document.querySelector('#year').textContent = String(new Date().getFullYear());
  const navigation = document.querySelector('#case-navigation');
  const list = navigation.querySelector('.case-reading-links');
  const links = [...navigation.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let currentSection;
  let frame = 0;

  function updateReadingPosition() {
    frame = 0;
    const threshold = navigation.getBoundingClientRect().bottom + 24;
    let current = sections.filter(section => section.getBoundingClientRect().top <= threshold).at(-1) || sections[0];
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
    if (current === currentSection) return;
    currentSection = current;
    links.forEach(link => {
      if (link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const selected = links.find(link => link.hash === `#${current.id}`);
    const bounds = selected.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    // Move only the horizontal chapter strip; never move the reader's page.
    if (bounds.left < viewport.left) list.scrollLeft += bounds.left - viewport.left - 8;
    else if (bounds.right > viewport.right) list.scrollLeft += bounds.right - viewport.right + 8;
  }
  function scheduleReadingPosition() {
    if (!frame) frame = requestAnimationFrame(updateReadingPosition);
  }
  function measureNavigation() {
    document.documentElement.style.setProperty('--case-nav-height', `${navigation.offsetHeight}px`);
    currentSection = null;
    scheduleReadingPosition();
  }
  function focusSection() {
    let target;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
    if (!target) return;
    const heading = target.querySelector('h1, h2') || target;
    heading.setAttribute('tabindex', '-1');
    heading.focus({preventScroll:true});
  }
  window.addEventListener('hashchange', () => {
    focusSection();
    scheduleReadingPosition();
  });
  navigation.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('a[href^="#"]')) requestAnimationFrame(focusSection);
  });
  for (const event of ['scroll', 'resize', 'pageshow']) window.addEventListener(event, scheduleReadingPosition, {passive:true});
  if ('ResizeObserver' in window) {
    new ResizeObserver(measureNavigation).observe(navigation);
    new ResizeObserver(scheduleReadingPosition).observe(document.body);
  }
  window.addEventListener('resize', measureNavigation, {passive:true});
  measureNavigation();

  sections.forEach(section => {
    const heading = section.querySelector('.case-heading');
    const title = heading.querySelector('h2').textContent;
    const actions = document.createElement('div');
    actions.className = 'case-heading-actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-section-link';
    button.textContent = 'Copy link';
    button.setAttribute('aria-label', `Copy link to ${title}`);
    const status = document.createElement('span');
    status.className = 'copy-link-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    actions.append(button, status);
    heading.append(actions);
    let fallback;
    let timer;
    let copying = false;
    button.addEventListener('click', async () => {
      if (copying) return;
      copying = true;
      clearTimeout(timer);
      status.textContent = '';
      const url = new URL(location.pathname, location.origin);
      url.hash = section.id;
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(url.href);
        if (fallback) {
          if (document.activeElement === fallback) button.focus({preventScroll:true});
          fallback.hidden = true;
        }
        status.textContent = 'Link copied';
        timer = setTimeout(() => { status.textContent = ''; }, 3500);
      } catch {
        if (!fallback) {
          fallback = document.createElement('input');
          fallback.className = 'section-link-fallback';
          fallback.type = 'url';
          fallback.readOnly = true;
          fallback.setAttribute('aria-label', `Link to ${title}`);
          heading.append(fallback);
        }
        fallback.value = url.href;
        fallback.hidden = false;
        status.textContent = 'Select and copy the link below.';
        if (document.activeElement === button) {
          fallback.focus({preventScroll:true});
          fallback.select();
        }
      } finally {
        copying = false;
      }
    });
  });
  // Initial fragment navigation runs after deferred scripts; focus once it settles.
  window.addEventListener('pageshow', () => requestAnimationFrame(() => {
    focusSection();
    scheduleReadingPosition();
  }));
})();
