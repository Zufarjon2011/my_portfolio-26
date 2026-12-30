import { svgPixelIcon } from '../bitmap';
import { PROFILE, PROJECTS, TRACKS, UI_COPY, t } from '../data';
import { esc } from '../escape';
import { filterAndSortProjects, toggleSavedId } from '../filters';
import type { Lang, ProjectFilterState, SortCol, TrackId } from '../types';

export interface ProjectsContext {
  lang: Lang;
  filter: ProjectFilterState;
  savedIds: string[];
  onSavedChange: (nextIds: string[]) => void;
}

export function renderProjects(main: HTMLElement, ctx: ProjectsContext): void {
  const { lang, filter } = ctx;
  document.title = `${t(UI_COPY.projectsPage.title, lang)}${UI_COPY.siteTitleSuffix}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="paper">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.projectsPage.kicker, lang))}</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">${esc(t(UI_COPY.projectsPage.title, lang))}</h1>
          <p class="t-body" style="margin-top:16px;">${esc(t(UI_COPY.projectsPage.lead, lang))}</p>
        </div>

        <div class="col-full filter-bar">
          <div class="filter-controls">
            <label class="visually-hidden" for="project-search">${esc(t(UI_COPY.projectsPage.searchLabel, lang))}</label>
            <input
              id="project-search"
              class="search-input"
              type="search"
              placeholder="${esc(t(UI_COPY.projectsPage.searchPlaceholder, lang))}"
              value="${esc(filter.query)}"
            />
            ${TRACKS.filter((tr) => tr.id === 'java' || tr.id === 'bots')
              .map(
                (tr) => `
              <button
                type="button"
                class="chip-toggle"
                data-track="${tr.id}"
                aria-pressed="${filter.tracks.includes(tr.id) ? 'true' : 'false'}"
              >
                ${esc(t(tr.label, lang))}
              </button>
            `
              )
              .join('')}
            <button
              type="button"
              class="chip-toggle"
              id="saved-filter-btn"
              aria-pressed="${filter.savedOnly ? 'true' : 'false'}"
            >
              ${esc(t(UI_COPY.projectsPage.savedOnly, lang))} (<span id="saved-count">${ctx.savedIds.length}</span>)
            </button>
          </div>
          <p class="t-micro tnum" id="projects-count" aria-live="polite"></p>
        </div>

        <div class="col-full data-table-wrap" id="projects-table-wrap"></div>
      </div>
    </section>
  `;

  const searchInput = document.getElementById('project-search') as HTMLInputElement;
  const savedFilterBtn = document.getElementById('saved-filter-btn') as HTMLButtonElement;
  const savedCountEl = document.getElementById('saved-count') as HTMLElement;
  const countEl = document.getElementById('projects-count') as HTMLElement;
  const tableWrap = document.getElementById('projects-table-wrap') as HTMLElement;
  const trackBtns = Array.from(main.querySelectorAll<HTMLButtonElement>('[data-track]'));

  const drawTable = () => {
    const list = filterAndSortProjects(PROJECTS, filter, ctx.savedIds, lang);
    savedCountEl.textContent = String(ctx.savedIds.length);
    countEl.textContent = `${list.length} / ${PROJECTS.length}`;

    if (list.length === 0) {
      tableWrap.innerHTML = `
        <div style="padding:48px 0;border-bottom:1px solid var(--ink);">
          <p class="t-lead">${esc(t(UI_COPY.projectsPage.emptyTitle, lang))}</p>
          <button type="button" class="btn-secondary" id="clear-projects-btn" style="margin-top:16px;">
            ${esc(t(UI_COPY.projectsPage.clearBtn, lang))}
          </button>
        </div>
      `;
      document.getElementById('clear-projects-btn')?.addEventListener('click', () => {
        filter.query = '';
        filter.tracks = [];
        filter.savedOnly = false;
        searchInput.value = '';
        trackBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        savedFilterBtn.setAttribute('aria-pressed', 'false');
        drawTable();
      });
      return;
    }

    const sortIndicator = (col: SortCol) =>
      filter.sortCol === col ? (filter.sortDir === 'asc' ? '↑' : '↓') : '';

    tableWrap.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th><button type="button" class="sort-btn" data-sort="code">${esc(t(UI_COPY.projectsPage.cols.code, lang))} ${sortIndicator('code')}</button></th>
            <th><button type="button" class="sort-btn" data-sort="title">${esc(t(UI_COPY.projectsPage.cols.title, lang))} ${sortIndicator('title')}</button></th>
            <th>${esc(t(UI_COPY.projectsPage.cols.track, lang))}</th>
            <th>${esc(t(UI_COPY.projectsPage.cols.type, lang))}</th>
            <th><button type="button" class="sort-btn" data-sort="year">${esc(t(UI_COPY.projectsPage.cols.year, lang))} ${sortIndicator('year')}</button></th>
            <th>${esc(t(UI_COPY.projectsPage.cols.action, lang))}</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map((p) => {
              const isOpen = filter.openId === p.id;
              const isSaved = ctx.savedIds.includes(p.id);
              return `
              <tr>
                <td class="t-micro tnum">${esc(p.code)}</td>
                <td>
                  <button
                    type="button"
                    class="t-small fw-600 u-anim"
                    data-expand="${p.id}"
                    aria-expanded="${isOpen ? 'true' : 'false'}"
                  >
                    ${esc(p.title)}
                  </button>
                  <p class="t-micro" style="margin-top:4px;opacity:0.75;">${esc(p.tags.join(' · '))}</p>
                </td>
                <td><span class="track-chip track-chip-${p.track}">${esc(p.track.toUpperCase())}</span></td>
                <td class="t-small">${esc(t(p.typeLabel, lang))}</td>
                <td class="t-small tnum">${esc(p.year)}</td>
                <td>
                  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
                    <button
                      type="button"
                      class="chip-toggle"
                      data-save="${p.id}"
                      aria-pressed="${isSaved ? 'true' : 'false'}"
                    >
                      ${isSaved ? esc(t(UI_COPY.projectsPage.savedBtn, lang)) : esc(t(UI_COPY.projectsPage.saveBtn, lang))}
                    </button>
                    <a
                      class="t-micro fw-600 u-anim"
                      href="${esc(p.link)}"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      ${esc(t(p.linkLabel, lang))} ${svgPixelIcon('arrow-ne', 11)}
                    </a>
                  </div>
                </td>
              </tr>
              ${
                isOpen
                  ? `
                <tr class="expand-row">
                  <td colspan="6">
                    <div class="expand-grid">
                      <div>
                        <p class="t-micro" style="opacity:0.7;">Overview</p>
                        <p class="t-body" style="margin-top:6px;">${esc(t(p.summary, lang))}</p>
                        <p class="t-body" style="margin-top:12px;">${esc(t(p.architecture, lang))}</p>
                      </div>
                      <div>
                        <p class="t-micro" style="opacity:0.7;">Highlights</p>
                        <ul class="bullet-list t-small" style="margin-top:6px;">
                          ${p.highlights.map((h) => `<li>${esc(t(h, lang))}</li>`).join('')}
                        </ul>
                        ${
                          p.interactiveRoute
                            ? `<a class="btn-primary" href="${p.interactiveRoute}" style="margin-top:18px;height:40px;padding:0 16px;"><span>${esc(t(UI_COPY.projectsPage.trySim, lang))}</span>${svgPixelIcon('arrow-right', 12)}</a>`
                            : ''
                        }
                      </div>
                    </div>
                  </td>
                </tr>
              `
                  : ''
              }
            `;
            })
            .join('')}
        </tbody>
      </table>
      <p class="t-micro" style="margin-top:20px;opacity:0.75;">
        Source profile: <a class="u-anim" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">github.com/${PROFILE.githubHandle}</a>
      </p>
    `;

    tableWrap.querySelectorAll<HTMLButtonElement>('[data-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const col = btn.dataset.sort as SortCol;
        if (filter.sortCol === col) {
          filter.sortDir = filter.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          filter.sortCol = col;
          filter.sortDir = 'asc';
        }
        drawTable();
      });
    });

    tableWrap.querySelectorAll<HTMLButtonElement>('[data-expand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.expand!;
        filter.openId = filter.openId === id ? null : id;
        drawTable();
      });
    });

    tableWrap.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.save!;
        ctx.savedIds = toggleSavedId(ctx.savedIds, id);
        ctx.onSavedChange(ctx.savedIds);
        drawTable();
      });
    });
  };

  searchInput.addEventListener('input', () => {
    filter.query = searchInput.value;
    drawTable();
  });

  trackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tr = btn.dataset.track as TrackId;
      const idx = filter.tracks.indexOf(tr);
      if (idx === -1) filter.tracks.push(tr);
      else filter.tracks.splice(idx, 1);
      btn.setAttribute('aria-pressed', idx === -1 ? 'true' : 'false');
      drawTable();
    });
  });

  savedFilterBtn.addEventListener('click', () => {
    filter.savedOnly = !filter.savedOnly;
    savedFilterBtn.setAttribute('aria-pressed', filter.savedOnly ? 'true' : 'false');
    drawTable();
  });

  drawTable();
}
