const heading = document.querySelector('.animated-heading');

if (heading) {
  const text = heading.dataset.text || '';
  const charDelay = 30;
  const initialDelay = 200;
  const lines = text.split('\n');

  heading.innerHTML = '';

  lines.forEach((line, lineIndex) => {
    const lineElement = document.createElement('span');
    lineElement.className = 'line';

    let characterCount = 0;
    line.split(' ').forEach((word, wordIndex, words) => {
      const wordElement = document.createElement('span');
      wordElement.className = 'word';

      [...word].forEach((character) => {
        const characterElement = document.createElement('span');
        characterElement.className = 'char';
        characterElement.textContent = character;
        characterElement.style.transitionDelay = `${initialDelay + lineIndex * line.length * charDelay + characterCount * charDelay}ms`;
        wordElement.appendChild(characterElement);
        characterCount += 1;
      });

      lineElement.appendChild(wordElement);
      if (wordIndex < words.length - 1) {
        lineElement.appendChild(document.createTextNode(' '));
        characterCount += 1;
      }
    });

    heading.appendChild(lineElement);
  });

  requestAnimationFrame(() => {
    heading.classList.add('ready');
  });
}

document.querySelectorAll('.fade-in').forEach((element) => {
  const delayClass = [...element.classList].find((className) => className.startsWith('delay-'));
  const delay = delayClass ? Number(delayClass.replace('delay-', '')) : 0;

  window.setTimeout(() => {
    element.classList.add('visible');
  }, delay);
});

document.querySelector('.contact-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
});

if (window.lucide) {
  window.lucide.createIcons({ 'stroke-width': 1.7 });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const topbar = document.querySelector('.topbar');
const navWrap = document.querySelector('.nav-wrap');
const sideDock = document.querySelector('.side-dock');
const sideDockTopBtn = document.querySelector('.side-dock-top');
const sideDockCollapseBtn = document.querySelector('.side-dock-collapse');
const sideDockStatus = document.querySelector('.side-dock-meta span');
const sideDockLinksWrap = document.querySelector('.side-dock-links');
const sideDockIndicator = document.querySelector('.side-dock-indicator');
const sideDockLinks = [...document.querySelectorAll('.side-dock-link')];

let isDocked = false;
let scrollTicking = false;

const sectionLabels = [
  { selector: '#home', label: '00 · Home' },
  { selector: '#about', label: '01 · About' },
  { selector: '#services', label: '02 · Services' },
  { selector: '.noc-section', label: '03 · Clearances' },
  { selector: '#projects', label: '04 · Projects' },
  { selector: '.process-section', label: '05 · Process' },
  { selector: '.testimonials-section', label: '06 · Stories' },
  { selector: '#contact', label: '07 · Contact' },
];

const trackedSections = sectionLabels
  .map((item) => ({ ...item, element: document.querySelector(item.selector) }))
  .filter((item) => item.element);

const syncIndicatorTo = (targetLink) => {
  if (!sideDockLinksWrap || !sideDockIndicator) return;
  if (!targetLink) {
    sideDockLinksWrap.classList.remove('has-indicator');
    return;
  }
  sideDockLinksWrap.classList.add('has-indicator');
  sideDockIndicator.style.transform = `translate3d(0, ${targetLink.offsetTop}px, 0)`;
  sideDockIndicator.style.height = `${targetLink.offsetHeight}px`;
};

const getActiveSideLink = () =>
  sideDockLinks.find((link) => link.getAttribute('aria-current') === 'page' || link.classList.contains('active')) ||
  sideDockLinks[0] ||
  null;

const updateNavigation = () => {
  const y = window.scrollY || window.pageYOffset || 0;
  navWrap?.classList.toggle('scrolled', y > 24);

  const nextDocked = isDocked ? y >= 48 : y > 96;
  if (nextDocked !== isDocked) {
    isDocked = nextDocked;
    document.body.classList.toggle('nav-docked', isDocked);
    if (topbar) topbar.inert = isDocked;
    if (navWrap) navWrap.inert = isDocked;
    if (isDocked) {
      requestAnimationFrame(() => syncIndicatorTo(getActiveSideLink()));
    }
  }

  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progressPct = Math.min(100, Math.max(0, Math.round((y / maxScroll) * 100)));
  if (sideDock) {
    sideDock.style.setProperty('--scroll-pct', String(progressPct));
  }

  if (sideDockStatus) {
    if (trackedSections.length > 1) {
      const probeY = y + window.innerHeight * 0.35;
      let currentLabel = trackedSections[0].label;
      for (const item of trackedSections) {
        if (item.element.offsetTop <= probeY) {
          currentLabel = item.label;
        }
      }
      sideDockStatus.textContent = currentLabel;
    } else {
      sideDockStatus.textContent = `Scroll · ${progressPct}%`;
    }
  }
};

const onScroll = () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(() => {
    updateNavigation();
    scrollTicking = false;
  });
};

updateNavigation();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  updateNavigation();
  syncIndicatorTo(getActiveSideLink());
}, { passive: true });

if (sideDock) {
  const savedCollapsed = sessionStorage.getItem('ma_side_dock_collapsed') === 'true';
  if (savedCollapsed) {
    sideDock.classList.add('is-collapsed');
    sideDockCollapseBtn?.setAttribute('aria-expanded', 'false');
    sideDockCollapseBtn?.setAttribute('aria-label', 'Expand side navigation');
  }

  sideDock.addEventListener('pointermove', (event) => {
    const rect = sideDock.getBoundingClientRect();
    sideDock.style.setProperty('--dock-mx', `${event.clientX - rect.left}px`);
    sideDock.style.setProperty('--dock-my', `${event.clientY - rect.top}px`);
  });

  sideDockLinks.forEach((link, index) => {
    link.style.setProperty('--item-index', String(index));
    link.addEventListener('pointerenter', () => syncIndicatorTo(link));
    link.addEventListener('focus', () => syncIndicatorTo(link));
  });

  sideDockLinksWrap?.addEventListener('pointerleave', () => {
    syncIndicatorTo(getActiveSideLink());
  });

  sideDockLinksWrap?.addEventListener('focusout', (event) => {
    if (!sideDockLinksWrap.contains(event.relatedTarget)) {
      syncIndicatorTo(getActiveSideLink());
    }
  });

  sideDockTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  sideDockCollapseBtn?.addEventListener('click', () => {
    const collapsed = sideDock.classList.toggle('is-collapsed');
    sideDockCollapseBtn.setAttribute('aria-expanded', String(!collapsed));
    sideDockCollapseBtn.setAttribute(
      'aria-label',
      collapsed ? 'Expand side navigation' : 'Collapse side navigation'
    );
    sessionStorage.setItem('ma_side_dock_collapsed', String(collapsed));
    requestAnimationFrame(() => syncIndicatorTo(getActiveSideLink()));
  });

  syncIndicatorTo(getActiveSideLink());
}

/* Mobile & Tablet Slide-in Left Navigation Drawer */
const drawer = document.querySelector('.side-drawer');
const drawerBackdrop = document.querySelector('.side-drawer-backdrop');
const drawerCloseBtn = document.querySelector('.side-drawer-close');
const drawerTriggers = [...document.querySelectorAll('[data-drawer-open]')];
let lastDrawerTrigger = null;

const setDrawerState = (open) => {
  if (!drawer || !drawerBackdrop) return;
  drawer.classList.toggle('is-open', open);
  drawerBackdrop.classList.toggle('is-open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  drawerTriggers.forEach((trigger) => trigger.setAttribute('aria-expanded', String(open)));
  document.body.style.overflow = open ? 'hidden' : '';

  if (open) {
    drawerCloseBtn?.focus({ preventScroll: true });
  } else if (lastDrawerTrigger) {
    lastDrawerTrigger.focus({ preventScroll: true });
    lastDrawerTrigger = null;
  }
};

drawerTriggers.forEach((trigger) => {
  trigger.addEventListener('click', () => {
    lastDrawerTrigger = trigger;
    setDrawerState(true);
  });
});

drawerCloseBtn?.addEventListener('click', () => setDrawerState(false));
drawerBackdrop?.addEventListener('click', () => setDrawerState(false));
drawer?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setDrawerState(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && drawer?.classList.contains('is-open')) {
    setDrawerState(false);
  }
});

if (drawer) {
  let touchStartX = 0;
  drawer.addEventListener('touchstart', (event) => {
    touchStartX = event.touches[0].clientX;
  }, { passive: true });
  drawer.addEventListener('touchend', (event) => {
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    if (deltaX < -55) setDrawerState(false);
  }, { passive: true });
}

document.querySelectorAll('.floating-actions').forEach((dock) => {
  const actions = [...dock.querySelectorAll('a')];

  const openOnly = (activeAction) => {
    actions.forEach((action) => {
      action.classList.toggle('is-open', action === activeAction);
    });
  };

  actions.forEach((action) => {
    action.addEventListener('pointerenter', () => openOnly(action));
    action.addEventListener('focus', () => openOnly(action));
    action.addEventListener('click', () => openOnly(action));
  });

  dock.addEventListener('pointerleave', () => {
    actions.forEach((action) => action.classList.remove('is-open'));
  });
});
