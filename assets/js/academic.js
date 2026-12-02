(() => {
  // Keep the readable abbreviation if a local logo is missing or cannot load.
  document.querySelectorAll('img[data-organization-logo]').forEach((image) => {
    const fallback = image.parentElement.querySelector('.organization-logo-fallback');
    function updateLogo() {
      const loaded = image.complete && image.naturalWidth > 0;
      image.hidden = !loaded;
      if (fallback) fallback.hidden = loaded;
    }
    image.addEventListener('load', updateLogo);
    image.addEventListener('error', updateLogo);
    updateLogo();
  });

  const header = document.querySelector('.academic-header');
  const button = document.querySelector('.academic-nav-toggle');
  const links = document.getElementById('academic-navigation');
  if (!header || !button || !links) return;

  const desktop = window.matchMedia('(min-width: 56rem)');

  function closeMenu(restoreFocus = false) {
    button.setAttribute('aria-expanded', 'false');
    links.hidden = !desktop.matches;
    if (restoreFocus && !desktop.matches) button.focus();
  }

  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    links.hidden = expanded;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      closeMenu(true);
    }
  });

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target) && button.getAttribute('aria-expanded') === 'true') {
      closeMenu(links.contains(document.activeElement));
    }
  });

  header.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  desktop.addEventListener('change', () => {
    const focusWasInMenu = links.contains(document.activeElement);
    closeMenu(focusWasInMenu);
    if (desktop.matches && document.activeElement === button) {
      links.querySelector('a').focus();
    }
  });

  closeMenu();
  button.hidden = false;
  header.classList.add('nav-enhanced');

  // Indicate the current homepage section without changing the archive's page state.
  const sectionLinks = Array.from(links.querySelectorAll('a')).map((link) => {
    const url = new URL(link.href, window.location.href);
    const section = url.pathname === window.location.pathname && url.hash
      ? document.getElementById(url.hash.slice(1)) : null;
    return { link, section };
  }).filter(({ section }) => section);

  if (sectionLinks.length) {
    let queued = false;
    function updateCurrentSection() {
      const offset = parseFloat(getComputedStyle(sectionLinks[0].section).scrollMarginTop) || 96;
      const threshold = Math.max(header.getBoundingClientRect().bottom + 16, offset) + 1;
      let current = sectionLinks[0];
      for (const entry of sectionLinks) {
        if (entry.section.getBoundingClientRect().top <= threshold) current = entry;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = sectionLinks[sectionLinks.length - 1];
        // Short final sections cannot always scroll to the header; honor a visible anchor.
        const requested = sectionLinks.find(({ section }) => `#${section.id}` === window.location.hash);
        if (requested) {
          const top = requested.section.getBoundingClientRect().top;
          if (top >= threshold - 1 && top < window.innerHeight) current = requested;
        }
      }
      for (const entry of sectionLinks) {
        if (entry === current) entry.link.setAttribute('aria-current', 'location');
        else entry.link.removeAttribute('aria-current');
      }
    }
    function scheduleCurrentSection() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        queued = false;
        updateCurrentSection();
      });
    }
    window.addEventListener('scroll', scheduleCurrentSection, { passive: true });
    window.addEventListener('resize', scheduleCurrentSection);
    window.addEventListener('hashchange', scheduleCurrentSection);
    updateCurrentSection();
  }
})();
