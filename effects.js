/* Optional interaction details. The page remains complete without this file. */
(() => {
  'use strict';

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const surfaces = [...document.querySelectorAll('.project-card, .now-card, .publication, .case-study, .hero-image, .learning-log, .contact-section')];
  const headings = [...document.querySelectorAll('.section-heading, .case-heading, .project-card, .now-card, .publication, .case-facts')];
  const visitedHeadings = new WeakSet();
  const headingTimers = new Map();
  let observer = null;

  function decoration(className) {
    const node = document.createElement('span');
    node.className = className;
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  const aura = document.querySelector('.pointer-aura') || decoration('pointer-aura');
  const light = aura.querySelector('.pointer-aura__light') || decoration('pointer-aura__light');
  aura.setAttribute('aria-hidden', 'true');
  light.setAttribute('aria-hidden', 'true');
  if (!light.parentNode) aura.append(light);
  if (!aura.parentNode) document.body.append(aura);

  surfaces.forEach(surface => {
    surface.classList.add('has-surface-light');
    if (!surface.querySelector(':scope > .surface-light')) surface.prepend(decoration('surface-light'));
  });

  document.querySelectorAll('.hero-image-link').forEach(link => {
    link.classList.add('has-image-sheen');
    if (!link.querySelector(':scope > .image-sheen')) link.append(decoration('image-sheen'));
  });

  let frame = 0;
  let previousTime = 0;
  let pointerPresent = false;
  let pointerX = 0;
  let pointerY = 0;
  let lightX = 0;
  let lightY = 0;
  let activeSurface = null;
  let surfaceNeedsPaint = false;
  // A small reusable pool keeps a moving pointer from building an endless trail.
  const ripples = Array.from({length:5}, () => ({node:decoration('water-ripple'), animation:null}));
  let nextRipple = 0;
  let lastRippleX = null;
  let lastRippleY = null;
  let lastRippleTime = 0;
  let rippleTravel = 0;

  function enabled() {
    return finePointer.matches && !reducedMotion.matches && !document.hidden
      && !document.documentElement.matches('.welcome-open, .image-viewer-open');
  }

  function clearRipples() {
    ripples.forEach(ripple => {
      ripple.animation?.cancel();
      ripple.animation = null;
      ripple.node.remove();
    });
    lastRippleX = lastRippleY = null;
    lastRippleTime = rippleTravel = 0;
  }

  function rippleFromMotion(time) {
    if (typeof Element.prototype.animate !== 'function') return;
    if (lastRippleX === null) {
      lastRippleX = pointerX;
      lastRippleY = pointerY;
      lastRippleTime = time;
      return;
    }
    const dx = pointerX - lastRippleX;
    const dy = pointerY - lastRippleY;
    lastRippleX = pointerX;
    lastRippleY = pointerY;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return;
    rippleTravel = Math.min(140, rippleTravel + distance);
    if (time - lastRippleTime < 280 || rippleTravel < 56) return;
    lastRippleTime = time;
    rippleTravel = 0;

    const localLight = activeSurface?.querySelector(':scope > .surface-light');
    const host = localLight || aura;
    const bounds = localLight ? activeSurface.getBoundingClientRect() : {left:0, top:0};
    const ripple = ripples[nextRipple];
    nextRipple = (nextRipple + 1) % ripples.length;
    ripple.animation?.cancel();
    ripple.node.style.left = `${pointerX - bounds.left}px`;
    ripple.node.style.top = `${pointerY - bounds.top}px`;
    host.append(ripple.node);
    const tilt = Math.max(-10, Math.min(10, dy / Math.max(1, Math.abs(dx)) * 8));
    const transform = scale => `translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg) scale(${scale})`;
    const animation = ripple.node.animate([
      {transform:transform(.4), opacity:0},
      {transform:transform(.64), opacity:.34, offset:.18},
      {transform:transform(1.2), opacity:.16, offset:.6},
      {transform:transform(1.75), opacity:0}
    ], {duration:1300, easing:'cubic-bezier(.22,.61,.36,1)'});
    ripple.animation = animation;
    animation.onfinish = () => {
      if (ripple.animation !== animation) return;
      ripple.node.remove();
      ripple.animation = null;
    };
  }

  function setSurface(surface) {
    if (surface === activeSurface) return;
    activeSurface?.classList.remove('is-pointer-lit');
    activeSurface = surface;
    surfaceNeedsPaint = Boolean(surface);
  }

  function stopLighting() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    pointerPresent = false;
    surfaceNeedsPaint = false;
    setSurface(null);
    clearRipples();
    aura.classList.remove('is-visible');
  }

  function paint(time) {
    frame = 0;
    if (!enabled() || !pointerPresent) {
      stopLighting();
      return;
    }

    // Use elapsed time, so high-refresh displays have the same soft response.
    const elapsed = previousTime ? Math.min(time - previousTime, 48) : 16;
    const blend = 1 - Math.exp(-elapsed / 58);
    lightX += (pointerX - lightX) * blend;
    lightY += (pointerY - lightY) * blend;
    const settled = Math.hypot(pointerX - lightX, pointerY - lightY) < 0.25;
    if (settled) {
      lightX = pointerX;
      lightY = pointerY;
    }
    light.style.transform = `translate3d(${lightX.toFixed(2)}px, ${lightY.toFixed(2)}px, 0)`;
    aura.classList.add('is-visible');

    if (activeSurface && surfaceNeedsPaint) {
      const bounds = activeSurface.getBoundingClientRect();
      activeSurface.style.setProperty('--surface-light-x', `${(pointerX - bounds.left).toFixed(1)}px`);
      activeSurface.style.setProperty('--surface-light-y', `${(pointerY - bounds.top).toFixed(1)}px`);
      activeSurface.classList.add('is-pointer-lit');
      surfaceNeedsPaint = false;
    }

    previousTime = settled ? 0 : time;
    // No permanent animation loop: a stationary pointer settles and stops.
    if (!settled) frame = requestAnimationFrame(paint);
  }

  function schedulePaint() {
    if (!frame && enabled() && pointerPresent) frame = requestAnimationFrame(paint);
  }

  document.addEventListener('pointermove', event => {
    if (!enabled() || event.pointerType !== 'mouse') {
      stopLighting();
      return;
    }
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!pointerPresent) {
      lightX = pointerX;
      lightY = pointerY;
    }
    pointerPresent = true;
    setSurface(event.target instanceof Element ? event.target.closest('.has-surface-light') : null);
    surfaceNeedsPaint = Boolean(activeSurface);
    rippleFromMotion(event.timeStamp);
    schedulePaint();
  }, {passive: true});

  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) stopLighting();
  }, {passive: true});
  document.addEventListener('pointercancel', stopLighting, {passive: true});
  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') stopLighting();
  }, {passive: true});
  window.addEventListener('blur', stopLighting);
  window.addEventListener('resize', stopLighting, {passive: true});

  // Scrolling clears the local highlight rather than illuminating a card
  // that has moved away from the pointer. The viewport light stays in place.
  window.addEventListener('scroll', () => {
    setSurface(null);
    clearRipples();
  }, {passive: true});
  document.addEventListener('toggle', event => {
    if (event.target instanceof Element && event.target.matches('dialog[open]')) stopLighting();
  }, true);
  document.addEventListener('keydown', () => {
    stopLighting();
  });

  function settleHeading(heading) {
    visitedHeadings.add(heading);
    observer?.unobserve(heading);
    heading.classList.remove('is-heading-entering');
    if (headingTimers.has(heading)) clearTimeout(headingTimers.get(heading));
    headingTimers.delete(heading);
  }

  function settleRelatedHeadings(target) {
    if (!(target instanceof Element)) return;
    const region = target.closest('section, article, main') || target;
    headings.forEach(heading => {
      if (heading.contains(target) || region.contains(heading)) settleHeading(heading);
    });
  }

  function settleDestination() {
    if (!location.hash) return;
    try {
      settleRelatedHeadings(document.getElementById(decodeURIComponent(location.hash.slice(1))));
    } catch { /* A malformed URL fragment does not affect content or effects. */ }
  }

  function observeHeadings() {
    observer?.disconnect();
    observer = null;
    headings.forEach(heading => {
      heading.classList.remove('is-heading-entering');
      if (headingTimers.has(heading)) clearTimeout(headingTimers.get(heading));
    });
    headingTimers.clear();
    if (reducedMotion.matches || document.hidden || !('IntersectionObserver' in window)) return;

    settleDestination();
    observer = new IntersectionObserver((entries, headingObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || visitedHeadings.has(entry.target)) return;
        const heading = entry.target;
        headingObserver.unobserve(heading);
        visitedHeadings.add(heading);
        if (heading.contains(document.activeElement)) return;
        // Headings are never hidden beforehand. This optional animation begins
        // from a readable opacity, so links, no-JS pages and deep links work.
        heading.classList.add('is-heading-entering');
        headingTimers.set(heading, setTimeout(() => settleHeading(heading), 700));
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -28px 0px'});

    headings.forEach(heading => {
      if (visitedHeadings.has(heading)) return;
      const bounds = heading.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) visitedHeadings.add(heading);
      else observer.observe(heading);
    });
  }

  document.addEventListener('focusin', event => settleRelatedHeadings(event.target));
  for (const event of ['hashchange', 'popstate', 'portfolio:navigation']) {
    window.addEventListener(event, () => {
      stopLighting();
      settleDestination();
    });
  }

  function syncPreferences() {
    stopLighting();
    observeHeadings();
  }

  reducedMotion.addEventListener('change', syncPreferences);
  finePointer.addEventListener('change', syncPreferences);
  document.addEventListener('visibilitychange', syncPreferences);
  window.addEventListener('pagehide', stopLighting);
  window.addEventListener('pageshow', syncPreferences);
  observeHeadings();

  window.addEventListener('portfolio:projects', () => {
    if (reducedMotion.matches || document.hidden) return;
    surfaces.filter(surface => surface.matches('.project-card')).forEach(surface => {
      const bounds = surface.getBoundingClientRect();
      if (surface.hidden || !bounds.height || bounds.top >= innerHeight || bounds.bottom <= 0 || surface.contains(document.activeElement)) return;
      settleHeading(surface);
      surface.classList.add('is-heading-entering');
      headingTimers.set(surface, setTimeout(() => settleHeading(surface), 700));
    });
  });

  // Keep the original image link as the no-JS and modifier-click fallback.
  const imageLink = document.querySelector('.hero-image-link');
  if (imageLink && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const source = imageLink.querySelector('img');
    const viewer = document.createElement('dialog');
    viewer.className = 'image-viewer';
    viewer.id = 'illustration-viewer';
    viewer.setAttribute('aria-labelledby', 'illustration-title');
    viewer.innerHTML = '<div class="image-viewer-toolbar"><p id="illustration-title">A study by the sea</p><button type="button" class="image-viewer-close" aria-label="Close illustration">Close <span aria-hidden="true">×</span></button></div><figure><img><figcaption><span>Read, build, keep learning.</span><a target="_blank" rel="noopener noreferrer">Open original <span aria-hidden="true">↗</span></a></figcaption></figure>';
    const image = viewer.querySelector('img');
    image.alt = source.alt;
    image.width = Number(source.getAttribute('width')) || source.naturalWidth;
    image.height = Number(source.getAttribute('height')) || source.naturalHeight;
    viewer.querySelector('a').href = imageLink.href;
    document.body.append(viewer);
    imageLink.setAttribute('aria-haspopup', 'dialog');
    imageLink.setAttribute('aria-controls', viewer.id);
    imageLink.setAttribute('aria-label', 'Enlarge the seaside illustration');
    imageLink.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.src = imageLink.href;
      stopLighting();
      document.documentElement.classList.add('image-viewer-open');
      viewer.showModal();
      viewer.querySelector('button').focus({preventScroll:true});
    });
    viewer.querySelector('button').addEventListener('click', () => viewer.close());
    viewer.addEventListener('keydown', event => {
      if (event.key !== 'Tab' || event.ctrlKey || event.altKey || event.metaKey) return;
      const first = viewer.querySelector('button');
      const last = viewer.querySelector('a');
      if ((!event.shiftKey && document.activeElement === last) || (event.shiftKey && document.activeElement === first)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({preventScroll:true});
      }
    });
    viewer.addEventListener('click', event => {
      if (event.target !== viewer) return;
      const bounds = viewer.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
    });
    viewer.addEventListener('close', () => {
      document.documentElement.classList.remove('image-viewer-open');
      imageLink.focus({preventScroll:true});
    });
  }

  const topButton = document.createElement('button');
  topButton.type = 'button';
  topButton.className = 'back-to-top';
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.innerHTML = '<span class="back-to-top-icon" aria-hidden="true">↑</span><span>Top</span>';
  topButton.hidden = true;
  document.body.append(topButton);
  let topFrame = 0;
  function updateTopButton() {
    topFrame = 0;
    const range = document.documentElement.scrollHeight - innerHeight;
    topButton.hidden = scrollY < innerHeight * .65;
    topButton.style.setProperty('--page-progress', String(range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0));
  }
  function scheduleTopButton() {
    if (!topFrame) topFrame = requestAnimationFrame(updateTopButton);
  }
  topButton.addEventListener('click', () => {
    const heading = document.querySelector('main h1');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({preventScroll:true});
    }
    window.scrollTo({top:0, behavior:!reducedMotion.matches && scrollY < innerHeight * 2 ? 'smooth' : 'instant'});
  });
  for (const event of ['scroll', 'resize', 'pageshow', 'portfolio:navigation']) window.addEventListener(event, scheduleTopButton, {passive:true});
  document.addEventListener('toggle', scheduleTopButton, true);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleTopButton).observe(document.body);
  scheduleTopButton();
})();
