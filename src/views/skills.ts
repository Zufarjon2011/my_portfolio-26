import { svgPixelIcon } from '../bitmap';
import { PROJECTS, SKILLS, TOKENS, UI_COPY, t } from '../data';
import { esc } from '../escape';
import type { Lang } from '../types';

export interface SkillsContext {
  lang: Lang;
  selectedSkillId: string;
  onSelectSkill: (id: string) => void;
}

export function renderSkills(main: HTMLElement, ctx: SkillsContext): void {
  const { lang } = ctx;
  document.title = `${t(UI_COPY.skillsPage.title, lang)}${UI_COPY.siteTitleSuffix}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.skillsPage.kicker, lang))}</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">${esc(t(UI_COPY.skillsPage.title, lang))}</h1>
          <p class="t-body" style="margin-top:16px;">${esc(t(UI_COPY.skillsPage.lead, lang))}</p>
        </div>

        <div class="col-full grid skills-layout" style="padding-inline:0;">
          <figure class="col-1-8">
            <svg
              id="skills-schema-svg"
              class="schema-svg"
              viewBox="0 0 40 24"
              shape-rendering="crispEdges"
              role="img"
              aria-label="Interactive backend learning path diagram"
            ></svg>
            <figcaption class="t-micro" style="margin-top:8px;">
              ${esc(t(UI_COPY.skillsPage.figCaption, lang))}
            </figcaption>
          </figure>
          <div class="col-9-12">
            <div class="skill-detail-box" id="skill-detail-panel" aria-live="polite"></div>
          </div>
        </div>

        <div class="col-full skills-grid" id="skills-cards-grid">
          ${SKILLS.map(
            (sk) => `
            <button
              type="button"
              class="skill-card${sk.id === ctx.selectedSkillId ? ' is-selected' : ''}"
              data-skill-id="${sk.id}"
            >
              <div>
                <p class="t-micro">${esc(sk.node.code)} · ${esc(t(sk.levelLabel, lang))}</p>
                <h2 class="t-lead" style="margin-top:6px;">${esc(sk.name)}</h2>
                <p class="t-small" style="margin-top:10px;opacity:0.9;">${esc(t(sk.summary, lang))}</p>
              </div>
              <p class="t-micro">${esc(sk.topics.join(' · '))}</p>
            </button>
          `
          ).join('')}
        </div>
      </div>
    </section>
  `;

  const svgEl = document.getElementById('skills-schema-svg')!;
  const detailEl = document.getElementById('skill-detail-panel')!;
  const cardBtns = Array.from(main.querySelectorAll<HTMLButtonElement>('[data-skill-id]'));

  const updateSelection = (skillId: string) => {
    ctx.selectedSkillId = skillId;
    ctx.onSelectSkill(skillId);

    const nodesMarkup = SKILLS.map((sk) => {
      const selected = sk.id === skillId;
      const fill = selected ? sk.node.fill : TOKENS.paper;
      const fg = selected ? sk.node.text : TOKENS.ink;
      const isCompact = sk.node.h <= 6;
      const titleY = isCompact ? sk.node.y + 3.0 : sk.node.y + 4.1;
      const subY = isCompact ? sk.node.y + 4.35 : sk.node.y + 5.75;
      const titleSize = isCompact ? '1.12' : '1.42';
      const subSize = isCompact ? '0.72' : '0.88';
      return `
        <g class="schema-node" data-node-id="${sk.id}" tabindex="0" role="button" aria-label="${esc(sk.name)} — ${esc(t(sk.levelLabel, lang))}">
          <rect
            x="${sk.node.x}"
            y="${sk.node.y}"
            width="${sk.node.w}"
            height="${sk.node.h}"
            fill="${fill}"
            stroke="${TOKENS.ink}"
            stroke-width="${selected ? '0.45' : '0.25'}"
          />
          <text x="${sk.node.x + 1}" y="${sk.node.y + (isCompact ? 1.55 : 2.1)}" font-size="${isCompact ? '0.85' : '1.05'}" font-weight="600" fill="${fg}">${esc(sk.node.code)}</text>
          <text x="${sk.node.x + 1}" y="${titleY}" font-size="${titleSize}" font-weight="700" fill="${fg}">${esc(sk.name)}</text>
          <text x="${sk.node.x + 1}" y="${subY}" font-size="${subSize}" font-weight="500" fill="${fg}">${esc(t(sk.levelLabel, lang))}</text>
        </g>
      `;
    }).join('');

    svgEl.innerHTML = `<rect x="0" y="0" width="40" height="24" fill="${TOKENS.sodium}"/>${nodesMarkup}`;

    svgEl.querySelectorAll<SVGGElement>('.schema-node').forEach((g) => {
      const id = g.dataset.nodeId!;
      g.addEventListener('click', () => updateSelection(id));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          updateSelection(id);
        }
      });
    });

    cardBtns.forEach((b) => {
      b.classList.toggle('is-selected', b.dataset.skillId === skillId);
    });

    const sk = SKILLS.find((s) => s.id === skillId) ?? SKILLS[0];
    const linked = PROJECTS.filter((p) => sk.relatedProjectIds.includes(p.id));

    detailEl.innerHTML = `
      <p class="t-micro">${esc(sk.node.code)} · ${esc(t(sk.levelLabel, lang))}</p>
      <h2 class="t-h2" style="margin-top:6px;">${esc(sk.name)}</h2>
      <p class="t-body" style="margin-top:12px;">${esc(t(sk.summary, lang))}</p>
      <p class="t-micro" style="margin-top:20px;opacity:0.75;">${esc(t(UI_COPY.skillsPage.topicsLabel, lang))}</p>
      <p class="t-small fw-600" style="margin-top:6px;">${esc(sk.topics.join(' · '))}</p>
      <p class="t-micro" style="margin-top:20px;opacity:0.75;">${esc(t(UI_COPY.skillsPage.linkedLabel, lang))}</p>
      ${
        linked.length > 0
          ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;">
              ${linked
                .map(
                  (p) =>
                    `<a class="t-small fw-600 u-anim" href="${p.interactiveRoute ?? '#/projects'}">${esc(p.title)} ${svgPixelIcon('arrow-right', 11)}</a>`
                )
                .join('')}
            </div>`
          : `<p class="t-small" style="margin-top:6px;">${esc(t(UI_COPY.skillsPage.noLinked, lang))}</p>`
      }
    `;
  };

  cardBtns.forEach((btn) => {
    btn.addEventListener('click', () => updateSelection(btn.dataset.skillId!));
  });

  updateSelection(ctx.selectedSkillId || 'java');
}
