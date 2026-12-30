import { svgBitmapText, svgPixelIcon, svgTrackArtwork } from '../bitmap';
import { mountHeroWordmark } from '../canvas';
import { ACHIEVEMENTS, PROFILE, PROJECTS, TOKENS, TRACKS, UI_COPY, t } from '../data';
import { esc } from '../escape';
import type { Lang, TrackId } from '../types';

export interface HomeContext {
  lang: Lang;
  isMotionOn: () => boolean;
  onNavigate: (hash: string) => void;
  onJumpToTrack: (track: TrackId) => void;
}

export function renderHome(main: HTMLElement, ctx: HomeContext): () => void {
  const { lang } = ctx;
  document.title = `${PROFILE.fullName} — Developer Portfolio`;

  main.innerHTML = `
    <section class="hero-sec" data-surface="sodium">
      <div>
        <div class="hero-top-meta">
          <p class="t-micro">${esc(t(UI_COPY.hero.eyebrow, lang))}</p>
          <a class="t-micro u-anim" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">
            github.com/${PROFILE.githubHandle} ${svgPixelIcon('arrow-ne', 11)}
          </a>
        </div>

        <div class="hero-display-wrap">
          <canvas
            class="hero-canvas"
            id="hero-wordmark-canvas"
            role="img"
            aria-label="${PROFILE.displayWordmark} — interactive pixel wordmark for ${PROFILE.fullName}"
          ></canvas>
        </div>

        <div class="hero-sub-row">
          <p class="t-micro">${esc(t(UI_COPY.hero.caption, lang))}</p>
          <p class="t-micro">${esc(t(UI_COPY.hero.hours, lang))}</p>
        </div>
      </div>

      <div class="grid hero-bottom">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.hero.introLabel, lang))}</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">${esc(t(UI_COPY.hero.headline, lang))}</h1>
          <p class="t-body" style="margin-top:16px;">${esc(t(UI_COPY.hero.lead, lang))}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="#/lab">
              <span>${esc(t(UI_COPY.hero.ctaLab, lang))}</span>
              ${svgPixelIcon('arrow-right', 13)}
            </a>
            <a class="btn-secondary" href="#/projects">
              <span>${esc(t(UI_COPY.hero.ctaProjects, lang))}</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="sec" data-surface="paper">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.about.kicker, lang))}</p>
        <div class="col-5-12">
          <h2 class="t-h2">${esc(t(UI_COPY.about.title, lang))}</h2>
          <div class="grid about-paras" style="padding-inline:0;">
            <p class="col-1-6 t-body">${esc(t(UI_COPY.about.para1, lang))}</p>
            <p class="col-7-12 t-body">${esc(t(UI_COPY.about.para2, lang))}</p>
          </div>

          <div class="stats-strip">
            ${UI_COPY.about.stats
              .map(
                (s) => `
              <div>
                ${svgBitmapText(s.value, 6, TOKENS.ink, { className: 'stat-bitmap', ariaHidden: true })}
                <p class="stat-label t-small">${esc(t(s.label, lang))}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="sec" data-surface="ink">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.tracks.kicker, lang))}</p>
        <div class="col-5-12">
          <h2 class="t-h2">${esc(t(UI_COPY.tracks.title, lang))}</h2>
          <p class="t-body" style="margin-top:12px;">${esc(t(UI_COPY.tracks.lead, lang))}</p>
        </div>

        <div class="col-full grid tracks-grid" style="padding-inline:0;">
          ${TRACKS.map(
            (tr) => `
            <div class="track-card">
              <button
                type="button"
                class="track-panel-btn"
                data-track-jump="${tr.id}"
                style="--track-bg:${tr.color};--track-fg:${tr.textColor};"
              >
                ${svgTrackArtwork(tr.id, tr.color, tr.textColor === TOKENS.paper ? TOKENS.ink : TOKENS.ink)}
                <div class="track-card-body">
                  <div>
                    <p class="t-micro tnum">${tr.code} / ${tr.shortLabel}</p>
                    <h3 class="track-card-title" style="margin-top:8px;">${esc(t(tr.label, lang))}</h3>
                    <p class="track-card-desc">${esc(t(tr.description, lang))}</p>
                  </div>
                  <div class="track-card-foot">
                    <span class="t-micro">${esc(tr.tools.join(' · '))}</span>
                    ${svgPixelIcon('arrow-ne', 14)}
                  </div>
                </div>
              </button>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <section class="sec" data-surface="paper">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.featured.kicker, lang))}</p>
        <div class="col-5-12">
          <h2 class="t-h2">${esc(t(UI_COPY.featured.title, lang))}</h2>
        </div>

        <div class="col-full featured-list">
          ${PROJECTS.map(
            (p) => `
            <article class="featured-row">
              <p class="t-micro tnum">${esc(p.code)}</p>
              <div>
                <h3 class="t-lead">${esc(p.title)}</h3>
                <div class="featured-meta">
                  <span class="track-chip track-chip-${p.track}">${esc(p.track.toUpperCase())}</span>
                  <span class="t-micro">${esc(t(p.typeLabel, lang))}</span>
                </div>
              </div>
              <p class="t-body">${esc(t(p.summary, lang))}</p>
              <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;">
                ${
                  p.interactiveRoute
                    ? `<a class="t-small fw-600 u-anim" href="${p.interactiveRoute}">${esc(t(UI_COPY.projectsPage.trySim, lang))} ${svgPixelIcon('arrow-right', 12)}</a>`
                    : ''
                }
                <a class="t-small fw-600 u-anim" href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">
                  ${esc(t(p.linkLabel, lang))} ${svgPixelIcon('arrow-ne', 12)}
                </a>
              </div>
            </article>
          `
          ).join('')}
        </div>

        <div class="col-full" style="margin-top:32px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;">
          <a class="t-lead u-anim" href="#/projects">
            ${esc(t(UI_COPY.featured.viewAll, lang))} ${svgPixelIcon('arrow-right', 16)}
          </a>
          <a class="t-small fw-600 u-anim" href="#/achievements">
            ${esc(t(UI_COPY.achievementsPage.title, lang))} (${ACHIEVEMENTS.length}) ${svgPixelIcon('arrow-right', 12)}
          </a>
        </div>
      </div>
    </section>

    <section class="sec" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.labTeaser.kicker, lang))}</p>
        <div class="col-5-12">
          <h2 class="t-h2">${esc(t(UI_COPY.labTeaser.title, lang))}</h2>
          <p class="t-body" style="margin-top:16px;">${esc(t(UI_COPY.labTeaser.body, lang))}</p>
          <div class="hero-actions">
            <a class="btn-primary" href="#/lab">
              <span>${esc(t(UI_COPY.labTeaser.cta, lang))}</span>
              ${svgPixelIcon('arrow-right', 13)}
            </a>
            <a class="btn-secondary" href="#/contact">
              <span>${esc(t(UI_COPY.nav.contact, lang))}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  `;

  const canvas = document.getElementById('hero-wordmark-canvas') as HTMLCanvasElement | null;
  const cleanupCanvas = canvas
    ? mountHeroWordmark(canvas, PROFILE.displayWordmark, ctx.isMotionOn)
    : () => {};

  main.querySelectorAll<HTMLButtonElement>('[data-track-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tr = btn.dataset.trackJump as TrackId;
      if (tr === 'java' || tr === 'bots') {
        ctx.onJumpToTrack(tr);
      } else {
        ctx.onNavigate('#/skills');
      }
    });
  });

  return () => {
    cleanupCanvas();
  };
}
