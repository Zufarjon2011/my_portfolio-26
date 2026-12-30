import { ACHIEVEMENTS, UI_COPY, t } from '../data';
import { esc } from '../escape';
import type { Lang } from '../types';

export function renderAchievements(main: HTMLElement, lang: Lang): void {
  document.title = `${t(UI_COPY.achievementsPage.title, lang)}${UI_COPY.siteTitleSuffix}`;
  let selectedId = ACHIEVEMENTS[0].id;

  main.innerHTML = `
    <section class="sub-sec" data-surface="paper">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.achievementsPage.kicker, lang))}</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">${esc(t(UI_COPY.achievementsPage.title, lang))}</h1>
          <p class="t-body" style="margin-top:16px;">${esc(t(UI_COPY.achievementsPage.lead, lang))}</p>
        </div>

        <div class="col-full poster-grid" id="poster-grid">
          ${ACHIEVEMENTS.map(
            (a) => `
            <button
              type="button"
              class="poster-btn"
              data-ach-id="${a.id}"
              aria-pressed="${a.id === selectedId ? 'true' : 'false'}"
              style="background-color:${a.color};color:${a.textColor};"
            >
              <div style="display:flex;justify-content:space-between;align-items:baseline;width:100%;">
                <span class="t-micro tnum">${esc(a.num)}</span>
                <span class="t-micro">${esc(t(a.issuer, lang))}</span>
              </div>
              <div style="margin-top:32px;">
                <p class="poster-metric">${esc(a.metric)}</p>
                <h2 class="t-lead" style="margin-top:12px;">${esc(t(a.title, lang))}</h2>
              </div>
            </button>
          `
          ).join('')}
        </div>

        <div class="col-full poster-inspector" id="poster-inspector" aria-live="polite"></div>
        <p class="col-full t-micro" style="margin-top:16px;opacity:0.7;">
          ${esc(t(UI_COPY.achievementsPage.inspectHint, lang))}
        </p>
      </div>
    </section>
  `;

  const btns = Array.from(main.querySelectorAll<HTMLButtonElement>('[data-ach-id]'));
  const inspector = document.getElementById('poster-inspector')!;

  const updateInspector = (id: string) => {
    selectedId = id;
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.achId === id ? 'true' : 'false'));
    const ach = ACHIEVEMENTS.find((a) => a.id === id) ?? ACHIEVEMENTS[0];
    inspector.innerHTML = `
      <p class="t-micro tnum">${esc(ach.num)} · ${esc(t(ach.issuer, lang))}</p>
      <h3 class="t-h2" style="margin-top:8px;">${esc(t(ach.title, lang))}</h3>
      <p class="t-body" style="margin-top:12px;">${esc(t(ach.summary, lang))}</p>
    `;
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => updateInspector(b.dataset.achId!));
  });

  updateInspector(selectedId);
}
