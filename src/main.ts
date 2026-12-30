import './styles.css';
import { svgBitmapText, svgPixelIcon } from './bitmap';
import { playPixelWipe } from './canvas';
import { PROFILE, TOKENS, UI_COPY, t } from './data';
import { esc } from './escape';
import {
  loadBadgeState,
  loadBankState,
  loadLang,
  loadMotionPref,
  loadSavedProjects,
  saveBadgeState,
  saveBankState,
  saveLang,
  saveMotionPref,
  saveSavedProjects,
} from './storage';
import type { BadgeState, BankState, Lang, ProjectFilterState, TrackId } from './types';
import { renderAchievements } from './views/achievements';
import { renderContact } from './views/contact';
import { renderHome } from './views/home';
import { renderLab } from './views/lab';
import { renderProjects } from './views/projects';
import { renderSkills } from './views/skills';

interface AppState {
  lang: Lang;
  motionOn: boolean;
  savedIds: string[];
  badgeState: BadgeState;
  bankState: BankState;
  labTab: 'bank' | 'badge';
  selectedSkillId: string;
  projectFilter: ProjectFilterState;
  routeCleanup: () => void;
}

const state: AppState = {
  lang: loadLang(),
  motionOn: loadMotionPref(),
  savedIds: loadSavedProjects(),
  badgeState: loadBadgeState(),
  bankState: loadBankState(),
  labTab: 'bank',
  selectedSkillId: 'java',
  projectFilter: {
    query: '',
    tracks: [],
    savedOnly: false,
    sortCol: 'code',
    sortDir: 'asc',
    openId: null,
  },
  routeCleanup: () => {},
};

const NAV_ROUTES = [
  { key: 'projects', hash: '#/projects', label: UI_COPY.nav.projects },
  { key: 'skills', hash: '#/skills', label: UI_COPY.nav.skills },
  { key: 'achievements', hash: '#/achievements', label: UI_COPY.nav.achievements },
  { key: 'lab', hash: '#/lab', label: UI_COPY.nav.lab },
  { key: 'contact', hash: '#/contact', label: UI_COPY.nav.contact },
] as const;

type RouteView = 'home' | 'projects' | 'skills' | 'achievements' | 'lab' | 'contact' | '404';

function parseRoute(hash: string): RouteView {
  const clean = (hash || '#/').replace(/^#/, '');
  if (clean === '' || clean === '/') return 'home';
  if (clean === '/projects') return 'projects';
  if (clean === '/skills') return 'skills';
  if (clean === '/achievements') return 'achievements';
  if (clean === '/lab') return 'lab';
  if (clean === '/contact') return 'contact';
  return '404';
}

function renderChrome(): void {
  const header = document.getElementById('site-header')!;
  const menuOverlay = document.getElementById('menu-overlay')!;
  const footer = document.getElementById('site-footer')!;
  const topBtn = document.getElementById('top-btn')!;
  const skip = document.getElementById('skip-link')!;
  const { lang } = state;

  document.documentElement.lang = lang;
  skip.textContent = t(UI_COPY.skipLink, lang);
  topBtn.textContent = t(UI_COPY.top, lang);

  const langSwitchMarkup = (prefix: string) => `
    <div class="lang-switch" role="group" aria-label="Language switcher">
      ${(['en', 'uz', 'ru'] as Lang[])
        .map(
          (code) =>
            `<button type="button" class="lang-btn" data-${prefix}-lang="${code}" aria-pressed="${
              lang === code ? 'true' : 'false'
            }">${code.toUpperCase()}</button>`
        )
        .join('')}
    </div>
  `;

  header.innerHTML = `
    <div class="header-inner">
      <a class="brand-wordmark" href="#/">${PROFILE.brand}</a>
      <nav class="main-nav" aria-label="Main navigation">
        ${NAV_ROUTES.map(
          (r) => `<a class="nav-link" data-nav="${r.key}" href="${r.hash}">${esc(t(r.label, lang))}</a>`
        ).join('')}
      </nav>
      <div class="header-right">
        ${langSwitchMarkup('header')}
      </div>
      <button type="button" class="menu-btn" id="menu-open-btn" aria-expanded="false" aria-controls="menu-overlay">
        ${esc(t(UI_COPY.menu, lang))}
      </button>
    </div>
  `;

  menuOverlay.innerHTML = `
    <div class="menu-overlay-top">
      <a class="brand-wordmark" href="#/">${PROFILE.brand}</a>
      <button type="button" class="menu-btn" id="menu-close-btn">
        ${esc(t(UI_COPY.close, lang))}
      </button>
    </div>
    <nav class="menu-overlay-links" aria-label="Mobile navigation">
      <a class="t-h2" data-nav="home" href="#/">${esc(t(UI_COPY.nav.home, lang))}</a>
      ${NAV_ROUTES.map(
        (r) => `<a class="t-h2" data-nav="${r.key}" href="${r.hash}">${esc(t(r.label, lang))}</a>`
      ).join('')}
    </nav>
    <div class="menu-overlay-footer">
      ${langSwitchMarkup('mobile')}
      <button type="button" class="chip-toggle" id="motion-toggle-btn" aria-pressed="${state.motionOn ? 'true' : 'false'}">
        ${esc(t(state.motionOn ? UI_COPY.motionOn : UI_COPY.motionOff, lang))}
      </button>
    </div>
  `;

  footer.innerHTML = `
    <div class="footer-inner">
      <a class="brand-wordmark" href="#/" style="color:var(--sodium);">${PROFILE.brand}</a>
      <p class="t-micro">${esc(t(UI_COPY.footer.copy, lang))}</p>
      <div class="footer-links">
        <a class="t-micro u-anim" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">
          GitHub ${svgPixelIcon('arrow-ne', 10)}
        </a>
        <a class="t-micro u-anim" href="${PROFILE.telegramUrl}" target="_blank" rel="noopener noreferrer">
          Telegram ${svgPixelIcon('arrow-ne', 10)}
        </a>
        <a class="t-micro u-anim" href="${PROFILE.portfolioUrl}" target="_blank" rel="noopener noreferrer">
          ${esc(t(UI_COPY.footer.original, lang))} ${svgPixelIcon('arrow-ne', 10)}
        </a>
      </div>
    </div>
  `;

  const setLang = (next: Lang) => {
    if (next === state.lang) return;
    state.lang = next;
    saveLang(next);
    renderChrome();
    mountCurrentRoute(true);
  };

  header.querySelectorAll<HTMLButtonElement>('[data-header-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.headerLang as Lang));
  });

  menuOverlay.querySelectorAll<HTMLButtonElement>('[data-mobile-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.mobileLang as Lang));
  });

  const openBtn = document.getElementById('menu-open-btn');
  const closeBtn = document.getElementById('menu-close-btn');

  const closeMenu = () => {
    menuOverlay.classList.remove('is-open');
    document.documentElement.classList.remove('menu-open');
    openBtn?.setAttribute('aria-expanded', 'false');
  };

  openBtn?.addEventListener('click', () => {
    menuOverlay.classList.add('is-open');
    document.documentElement.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
    closeBtn?.focus();
  });

  closeBtn?.addEventListener('click', closeMenu);
  menuOverlay.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.getElementById('motion-toggle-btn')?.addEventListener('click', () => {
    state.motionOn = !state.motionOn;
    saveMotionPref(state.motionOn);
    const btn = document.getElementById('motion-toggle-btn');
    if (btn) {
      btn.setAttribute('aria-pressed', state.motionOn ? 'true' : 'false');
      btn.textContent = t(state.motionOn ? UI_COPY.motionOn : UI_COPY.motionOff, state.lang);
    }
  });
}

function updateActiveNav(view: RouteView): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => {
    if (a.dataset.nav === view) {
      a.setAttribute('aria-current', 'page');
    } else {
      a.removeAttribute('aria-current');
    }
  });
}

function renderNotFound(main: HTMLElement): void {
  document.title = `404${UI_COPY.siteTitleSuffix}`;
  main.innerHTML = `
    <section class="sub-sec" data-surface="sodium">
      <div class="grid">
        <div class="col-full">
          ${svgBitmapText('404', 12, TOKENS.ink, { ariaHidden: true })}
          <h1 class="t-h1" style="margin-top:24px;" tabindex="-1">Nothing at this address.</h1>
          <div style="margin-top:24px;">
            <a class="btn-primary" href="#/"><span>Back home</span></a>
          </div>
        </div>
      </div>
    </section>
  `;
}

function navigateTo(hash: string): void {
  if (window.location.hash === hash) {
    mountCurrentRoute(false);
    return;
  }
  window.location.hash = hash;
}

function mountCurrentRoute(skipWipe: boolean): void {
  const main = document.getElementById('main')!;
  const wipeCanvas = document.getElementById('wipe-canvas') as HTMLCanvasElement;
  const view = parseRoute(window.location.hash);

  const doSwap = () => {
    try {
      state.routeCleanup();
    } catch {
      // Ignore cleanup errors
    }
    state.routeCleanup = () => {};

    if (view === 'home') {
      state.routeCleanup = renderHome(main, {
        lang: state.lang,
        isMotionOn: () => state.motionOn,
        onNavigate: navigateTo,
        onJumpToTrack: (track: TrackId) => {
          state.projectFilter.tracks = [track];
          navigateTo('#/projects');
        },
      });
    } else if (view === 'projects') {
      renderProjects(main, {
        lang: state.lang,
        filter: state.projectFilter,
        savedIds: state.savedIds,
        onSavedChange: (next) => {
          state.savedIds = next;
          saveSavedProjects(next);
        },
      });
    } else if (view === 'skills') {
      renderSkills(main, {
        lang: state.lang,
        selectedSkillId: state.selectedSkillId,
        onSelectSkill: (id) => {
          state.selectedSkillId = id;
        },
      });
    } else if (view === 'achievements') {
      renderAchievements(main, state.lang);
    } else if (view === 'lab') {
      state.routeCleanup = renderLab(main, {
        lang: state.lang,
        bankState: state.bankState,
        onBankChange: (next) => {
          state.bankState = next;
          saveBankState(next);
        },
        badgeState: state.badgeState,
        onBadgeChange: (next) => {
          state.badgeState = next;
          saveBadgeState(next);
        },
        activeTab: state.labTab,
        onTabChange: (tab) => {
          state.labTab = tab;
        },
      });
    } else if (view === 'contact') {
      renderContact(main, state.lang);
    } else {
      renderNotFound(main);
    }

    updateActiveNav(view);
    window.scrollTo(0, 0);
    if (!skipWipe) {
      const h1 = main.querySelector('h1');
      if (h1 instanceof HTMLElement) h1.focus({ preventScroll: true });
    }
  };

  if (skipWipe) doSwap();
  else playPixelWipe(wipeCanvas, state.motionOn, doSwap);
}

function init(): void {
  renderChrome();
  mountCurrentRoute(true);

  window.addEventListener('hashchange', () => {
    mountCurrentRoute(false);
  });

  const topBtn = document.getElementById('top-btn')!;
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: state.motionOn ? 'smooth' : 'auto' });
  });

  window.addEventListener('scroll', () => {
    topBtn.classList.toggle('is-visible', window.scrollY > 360);
  });
}

document.addEventListener('DOMContentLoaded', init);
