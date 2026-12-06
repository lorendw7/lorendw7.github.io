/* An optional first-visit introduction. The website works without it. */
(() => {
  'use strict';

  const seenKey = 'portfolio:welcome-seen';
  const homeTitle = document.querySelector('#hero-title');
  if (!homeTitle || !document.querySelector('#home')) return;
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  if (document.querySelector('#site-welcome')) return;

  let seenInMemory = false;
  let returnFocus = null;
  const dialog = document.createElement('dialog');
  dialog.id = 'site-welcome';
  dialog.className = 'welcome-dialog';
  dialog.setAttribute('aria-labelledby', 'welcome-title');
  dialog.setAttribute('aria-describedby', 'welcome-description');
  dialog.innerHTML = `
    <picture class="welcome-background">
      <source media="(max-aspect-ratio: 1/1)" srcset="assets/hero-seaside-portrait.jpg" width="941" height="1672">
      <img class="welcome-scene" src="assets/hero-seaside.jpg" width="1672" height="941"
        alt="A seaside study scene with a brass J.Y. nameplate." decoding="async">
    </picture>
    <div class="welcome-card">
      <button class="welcome-portrait" type="button" aria-label="Enter Shandong He's website" autofocus>
        <img src="assets/portrait-240.webp" width="96" height="96" alt="" decoding="async">
      </button>
      <h2 class="welcome-title" id="welcome-title">Shandong He</h2>
      <p class="welcome-description" id="welcome-description">Research, software, and things I’m learning.</p>
      <button class="welcome-enter" type="button"><span>Enter website</span><span aria-hidden="true">↗</span></button>
    </div>
    <button class="welcome-skip" type="button">Skip intro <span aria-hidden="true">→</span></button>
  `;
  document.body.append(dialog);
  document.querySelectorAll('[data-open-welcome]').forEach(trigger => { trigger.hidden = false; });

  function hasSeenIntro() {
    if (seenInMemory) return true;
    try { return sessionStorage.getItem(seenKey) === '1'; }
    catch { return false; }
  }

  function markSeen() {
    seenInMemory = true;
    try { sessionStorage.setItem(seenKey, '1'); }
    catch { /* Private browsing or blocked storage must not block entry. */ }
  }

  function closeIntro(reason) {
    if (!dialog.open) return;
    markSeen();
    dialog.close(reason);
  }

  function openIntro(trigger = null) {
    if (dialog.open) return;
    returnFocus = trigger instanceof HTMLElement ? trigger : homeTitle;
    dialog.returnValue = '';
    dialog.showModal();
    document.documentElement.classList.add('welcome-open');
    dialog.querySelector('.welcome-portrait').focus({preventScroll: true});
  }

  dialog.querySelector('.welcome-portrait').addEventListener('click', () => closeIntro('portrait'));
  dialog.querySelector('.welcome-enter').addEventListener('click', () => closeIntro('enter'));
  dialog.querySelector('.welcome-skip').addEventListener('click', () => closeIntro('skip'));
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeIntro('escape');
  });
  dialog.addEventListener('close', () => {
    markSeen();
    document.documentElement.classList.remove('welcome-open');
    const target = returnFocus?.isConnected ? returnFocus : homeTitle;
    if (!target.hasAttribute('tabindex') && !target.matches('a[href], button, input, select, textarea')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({preventScroll: true});
    returnFocus = null;
  });

  document.addEventListener('click', event => {
    const trigger = event.target instanceof Element ? event.target.closest('[data-open-welcome]') : null;
    if (!trigger) return;
    event.preventDefault();
    openIntro(trigger);
  });

  function followDestination() {
    if (location.hash) closeIntro('navigation');
  }
  window.addEventListener('hashchange', followDestination);
  window.addEventListener('popstate', followDestination);
  window.addEventListener('portfolio:navigation', followDestination);

  const url = new URL(location.href);
  const rootHome = url.pathname === '/' || url.pathname === '/index.html';
  if (rootHome && !url.hash && !url.searchParams.has('filter') && !url.searchParams.has('q') && !hasSeenIntro()) openIntro();
})();
