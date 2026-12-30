import { layoutGlyphLines, svgPixelIcon } from '../bitmap';
import { BADGE_PALETTE, PROFILE, TOKENS, TRAIL_COLORS, UI_COPY, t } from '../data';
import { esc } from '../escape';
import { createInitialBankState, executeBankCommand } from '../minibank';
import { makeDefaultBadgeGrid } from '../storage';
import type { BadgeState, BankState, ConsoleEntry, Lang } from '../types';

export interface LabContext {
  lang: Lang;
  bankState: BankState;
  onBankChange: (next: BankState) => void;
  badgeState: BadgeState;
  onBadgeChange: (next: BadgeState) => void;
  activeTab: 'bank' | 'badge';
  onTabChange: (tab: 'bank' | 'badge') => void;
}

export function renderLab(main: HTMLElement, ctx: LabContext): () => void {
  const { lang } = ctx;
  document.title = `${t(UI_COPY.labPage.title, lang)}${UI_COPY.siteTitleSuffix}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="ink">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.labPage.kicker, lang))}</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">${esc(t(UI_COPY.labPage.title, lang))}</h1>
          <p class="t-body" style="margin-top:16px;">${esc(t(UI_COPY.labPage.lead, lang))}</p>
          <div class="lab-tabs" role="tablist" aria-label="Code Lab tools">
            <button
              type="button"
              role="tab"
              class="lab-tab"
              id="tab-bank"
              aria-selected="${ctx.activeTab === 'bank' ? 'true' : 'false'}"
            >
              ${esc(t(UI_COPY.labPage.tabBank, lang))}
            </button>
            <button
              type="button"
              role="tab"
              class="lab-tab"
              id="tab-badge"
              aria-selected="${ctx.activeTab === 'badge' ? 'true' : 'false'}"
            >
              ${esc(t(UI_COPY.labPage.tabBadge, lang))}
            </button>
          </div>
        </div>

        <div class="col-full" id="lab-panel-host"></div>
      </div>
    </section>
  `;

  const host = document.getElementById('lab-panel-host')!;
  const tabBank = document.getElementById('tab-bank')!;
  const tabBadge = document.getElementById('tab-badge')!;
  let cleanupPanel = () => {};

  const mountTab = (tab: 'bank' | 'badge') => {
    cleanupPanel();
    ctx.activeTab = tab;
    ctx.onTabChange(tab);
    tabBank.setAttribute('aria-selected', tab === 'bank' ? 'true' : 'false');
    tabBadge.setAttribute('aria-selected', tab === 'badge' ? 'true' : 'false');

    if (tab === 'bank') {
      cleanupPanel = mountBankConsole(host, ctx);
    } else {
      cleanupPanel = mountBadgeStudio(host, ctx);
    }
  };

  tabBank.addEventListener('click', () => mountTab('bank'));
  tabBadge.addEventListener('click', () => mountTab('badge'));

  mountTab(ctx.activeTab);

  return () => {
    cleanupPanel();
  };
}

function mountBankConsole(host: HTMLElement, ctx: LabContext): () => void {
  const { lang } = ctx;
  let nextEntryId = 1;
  let entries: ConsoleEntry[] = [
    {
      id: nextEntryId++,
      kind: 'info',
      text: 'MiniBank-PP- Interactive Console (demo accounts: zufar / 2026, ali / 1111)',
    },
    {
      id: nextEntryId++,
      kind: 'output',
      text: ctx.bankState.currentUser
        ? `Signed in as "${ctx.bankState.currentUser}". Type "help" for commands.`
        : 'Not signed in. Type "login zufar 2026" or "register <user> <4-digit-pin>".',
    },
  ];
  let currentJava = `// MiniBank-PP- Command Dispatcher
switch (cmd.toLowerCase()) {
  case "register" -> authService.register(user, pin);
  case "login"    -> authService.login(user, pin);
  case "deposit"  -> bankService.deposit(current, amount);
  case "withdraw" -> bankService.withdraw(current, amount);
  case "transfer" -> bankService.transfer(current, target, amount);
  case "history"  -> ledger.printHistory(current);
  case "balance"  -> System.out.println(current.getBalance());
}`;

  host.innerHTML = `
    <p class="t-small" style="margin-top:20px;opacity:0.9;">
      ${esc(t(UI_COPY.labPage.bankSubtitle, lang))}
      <a class="u-anim fw-600" style="margin-left:8px;" href="https://github.com/Zufarjon2011/MiniBank-PP-" target="_blank" rel="noopener noreferrer">
        GitHub Repo ${svgPixelIcon('arrow-ne', 11)}
      </a>
    </p>
    <div class="bank-grid">
      <div>
        <div class="terminal-frame">
          <div class="terminal-bar">
            <span class="t-mono">MiniBank-PP-</span>
            <div style="display:flex;align-items:center;gap:12px;">
              <span class="t-mono tnum" id="bank-status-text"></span>
              <button type="button" class="t-micro u-anim" id="bank-reset-btn" style="color:var(--sodium);">Reset demo</button>
            </div>
          </div>
          <div class="terminal-log" id="terminal-log" role="log" aria-live="polite"></div>
          <form class="terminal-form" id="terminal-form" autocomplete="off">
            <span class="terminal-prompt" aria-hidden="true">&gt;</span>
            <label class="visually-hidden" for="terminal-cmd-input">Console command</label>
            <input
              id="terminal-cmd-input"
              class="terminal-input"
              type="text"
              placeholder="${esc(t(UI_COPY.labPage.cmdPlaceholder, lang))}"
            />
            <button type="submit" class="terminal-submit">${esc(t(UI_COPY.labPage.runBtn, lang))}</button>
          </form>
        </div>

        <div class="quick-cmds">
          <button type="button" class="chip-toggle t-mono" data-quick="help">help</button>
          <button type="button" class="chip-toggle t-mono" data-quick="balance">balance</button>
          <button type="button" class="chip-toggle t-mono" data-quick="deposit 250">deposit 250</button>
          <button type="button" class="chip-toggle t-mono" data-quick="withdraw 100">withdraw 100</button>
          <button type="button" class="chip-toggle t-mono" data-quick="transfer ali 50">transfer ali 50</button>
          <button type="button" class="chip-toggle t-mono" data-quick="history">history</button>
          <button type="button" class="chip-toggle t-mono" data-quick="accounts">accounts</button>
        </div>
      </div>

      <div class="java-pane">
        <p class="t-micro" style="color:var(--sodium);">${esc(t(UI_COPY.labPage.javaPaneLabel, lang))}</p>
        <pre class="java-code" id="java-snippet-view"></pre>
      </div>
    </div>
  `;

  const logEl = document.getElementById('terminal-log')!;
  const statusEl = document.getElementById('bank-status-text')!;
  const javaEl = document.getElementById('java-snippet-view')!;
  const form = document.getElementById('terminal-form') as HTMLFormElement;
  const input = document.getElementById('terminal-cmd-input') as HTMLInputElement;

  const paint = () => {
    const activeAcc = ctx.bankState.currentUser
      ? ctx.bankState.accounts[ctx.bankState.currentUser]
      : null;
    statusEl.textContent = activeAcc
      ? `user: ${activeAcc.username} | bal: $${activeAcc.balance.toFixed(2)}`
      : 'signed out';

    logEl.innerHTML = entries
      .map(
        (e) =>
          `<div class="term-line term-${e.kind}">${e.kind === 'input' ? '&gt; ' : ''}${esc(e.text)}</div>`
      )
      .join('');
    logEl.scrollTop = logEl.scrollHeight;
    javaEl.textContent = currentJava;
  };

  const runCmd = (raw: string) => {
    entries.push({ id: nextEntryId++, kind: 'input', text: raw });
    const result = executeBankCommand(ctx.bankState, raw);
    ctx.bankState = result.nextState;
    ctx.onBankChange(result.nextState);
    currentJava = result.javaSnippet;
    if (result.clear) {
      entries = [{ id: nextEntryId++, kind: 'info', text: result.message }];
    } else {
      entries.push({ id: nextEntryId++, kind: result.kind, text: result.message });
    }
    paint();
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = input.value;
    input.value = '';
    runCmd(raw);
    input.focus();
  });

  host.querySelectorAll<HTMLButtonElement>('[data-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runCmd(btn.dataset.quick!);
    });
  });

  document.getElementById('bank-reset-btn')?.addEventListener('click', () => {
    const fresh = createInitialBankState();
    ctx.bankState = fresh;
    ctx.onBankChange(fresh);
    entries = [
      { id: nextEntryId++, kind: 'info', text: 'Demo bank reset to initial state.' },
      { id: nextEntryId++, kind: 'output', text: 'Signed in as "zufar" ($1250.00).' },
    ];
    paint();
  });

  paint();
  return () => {};
}

function mountBadgeStudio(host: HTMLElement, ctx: LabContext): () => void {
  const { lang } = ctx;

  host.innerHTML = `
    <h2 class="t-lead" style="margin-top:24px;">${esc(t(UI_COPY.labPage.badgeTitle, lang))}</h2>
    <div class="badge-layout">
      <div>
        <canvas
          id="badge-canvas"
          class="badge-editor-canvas"
          tabindex="0"
          role="img"
          aria-label="16 by 16 pixel developer badge drawing canvas"
        ></canvas>
        <p class="t-micro" id="badge-status" style="margin-top:8px;" aria-live="polite"></p>
        <div class="palette-group" role="radiogroup" aria-label="Badge palette" id="badge-palette">
          ${BADGE_PALETTE.map(
            (c, i) => `
            <button
              type="button"
              class="palette-swatch"
              role="radio"
              aria-checked="${i === 3 ? 'true' : 'false'}"
              aria-label="${c.name}"
              data-col="${c.id}"
              style="background-color:${c.hex};"
            ></button>
          `
          ).join('')}
        </div>
        <div class="badge-tools" id="badge-tools">
          <button type="button" class="chip-toggle" data-tool="pen" aria-pressed="true">Pen</button>
          <button type="button" class="chip-toggle" data-tool="erase" aria-pressed="false">Erase</button>
          <button type="button" class="chip-toggle" data-tool="fill" aria-pressed="false">Fill</button>
          <button type="button" class="chip-toggle" data-tool="mirror" aria-pressed="false">Mirror</button>
          <button type="button" class="chip-toggle" id="badge-random">Random</button>
          <button type="button" class="chip-toggle" id="badge-clear">Clear</button>
          <button type="button" class="chip-toggle" id="badge-undo">Undo</button>
        </div>
      </div>

      <div>
        <svg
          id="badge-preview"
          class="badge-preview-svg"
          viewBox="0 0 320 460"
          shape-rendering="crispEdges"
          role="img"
          aria-label="Developer badge preview"
        ></svg>
        <div class="field-group">
          <label class="t-micro" for="badge-name-input">${esc(t(UI_COPY.labPage.badgeNameLabel, lang))}</label>
          <input id="badge-name-input" class="text-input" type="text" maxlength="18" value="${esc(ctx.badgeState.name)}" />
        </div>
        <div class="field-group">
          <label class="t-micro" for="badge-role-input">${esc(t(UI_COPY.labPage.badgeRoleLabel, lang))}</label>
          <input id="badge-role-input" class="text-input" type="text" maxlength="24" value="${esc(ctx.badgeState.role)}" />
        </div>
        <button type="button" class="btn-primary" id="badge-dl-btn" style="margin-top:20px;">
          <span>${esc(t(UI_COPY.labPage.downloadSvg, lang))}</span>
        </button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('badge-canvas') as HTMLCanvasElement;
  const statusEl = document.getElementById('badge-status')!;
  const previewSvg = document.getElementById('badge-preview')!;
  const nameInput = document.getElementById('badge-name-input') as HTMLInputElement;
  const roleInput = document.getElementById('badge-role-input') as HTMLInputElement;
  const paletteBtns = Array.from(host.querySelectorAll<HTMLButtonElement>('#badge-palette .palette-swatch'));
  const toolBtns = Array.from(host.querySelectorAll<HTMLButtonElement>('#badge-tools [data-tool]'));

  let grid = ctx.badgeState.grid.length === 256 ? ctx.badgeState.grid.split('') : makeDefaultBadgeGrid().split('');
  const history: string[] = [];
  let currentColor = '3';
  let mode: 'pen' | 'erase' | 'fill' = 'pen';
  let mirror = false;
  let painting = false;

  const pushHistory = () => {
    history.push(grid.join(''));
    if (history.length > 20) history.shift();
  };

  const persist = () => {
    ctx.badgeState = { ...ctx.badgeState, grid: grid.join('') };
    ctx.onBadgeChange(ctx.badgeState);
  };

  const drawCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const size = Math.max(256, Math.min(rect.width || 384, 512));
    const cell = Math.floor(size / 16);
    const drawSize = cell * 16;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = drawSize * dpr;
    canvas.height = drawSize * dpr;
    const gctx = canvas.getContext('2d');
    if (!gctx) return;
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gctx.fillStyle = TOKENS.ink;
    gctx.fillRect(0, 0, drawSize, drawSize);
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const pal = BADGE_PALETTE[Number(grid[r * 16 + c])] ?? BADGE_PALETTE[1];
        gctx.fillStyle = pal.hex;
        gctx.fillRect(c * cell + 1, r * cell + 1, cell - 1, cell - 1);
      }
    }
  };

  const drawPreview = () => {
    const logo = layoutGlyphLines([PROFILE.displayWordmark], 1);
    const logoRects = logo.cells
      .map(
        (cell) =>
          `<rect x="${(16 + cell.x * 2.5).toFixed(1)}" y="${(15 + cell.y * 2.4).toFixed(1)}" width="2.5" height="2.4" fill="${TOKENS.sodium}"/>`
      )
      .join('');

    let sprite = '';
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const pal = BADGE_PALETTE[Number(grid[r * 16 + c])] ?? BADGE_PALETTE[1];
        sprite += `<rect x="${40 + c * 15}" y="${66 + r * 15}" width="15" height="15" fill="${pal.hex}"/>`;
      }
    }

    let stripe = '';
    for (let i = 0; i < 16; i++) {
      stripe += `<rect x="${i * 20}" y="424" width="20" height="36" fill="${TRAIL_COLORS[i % TRAIL_COLORS.length]}"/>`;
    }

    previewSvg.innerHTML = `
      <rect x="0" y="0" width="320" height="460" fill="${TOKENS.sodium}"/>
      <rect x="0" y="0" width="320" height="48" fill="${TOKENS.ink}"/>
      ${logoRects}
      ${sprite}
      <text x="16" y="346" font-family="Inter Tight, Helvetica Neue, Arial, sans-serif" font-size="26" font-weight="700" fill="${TOKENS.ink}">${esc(ctx.badgeState.name || 'Developer')}</text>
      <text x="16" y="376" font-family="Inter Tight, Helvetica Neue, Arial, sans-serif" font-size="14" font-weight="500" fill="${TOKENS.ink}">${esc(ctx.badgeState.role || 'Java Backend')}</text>
      <text x="16" y="400" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500" fill="${TOKENS.ink}">github.com/${PROFILE.githubHandle}</text>
      ${stripe}
    `;
  };

  const paintAt = (r: number, c: number, col: string) => {
    if (r < 0 || r >= 16 || c < 0 || c >= 16) return;
    grid[r * 16 + c] = col;
    if (mirror) grid[r * 16 + (15 - c)] = col;
  };

  const floodFill = (r: number, c: number, col: string) => {
    const target = grid[r * 16 + c];
    if (target === col) return;
    const q: Array<[number, number]> = [[r, c]];
    const seen = new Set<number>();
    while (q.length > 0) {
      const [cr, cc] = q.shift()!;
      const idx = cr * 16 + cc;
      if (cr < 0 || cr >= 16 || cc < 0 || cc >= 16 || seen.has(idx) || grid[idx] !== target) continue;
      seen.add(idx);
      grid[idx] = col;
      q.push([cr - 1, cc], [cr + 1, cc], [cr, cc - 1], [cr, cc + 1]);
    }
  };

  const coordsFromEvent = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const c = Math.min(15, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * 16)));
    const r = Math.min(15, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * 16)));
    return { r, c };
  };

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const { r, c } = coordsFromEvent(e);
    pushHistory();
    if (mode === 'fill') {
      floodFill(r, c, currentColor);
    } else {
      painting = true;
      paintAt(r, c, mode === 'erase' ? '1' : currentColor);
    }
    statusEl.textContent = `Row ${r + 1}, column ${c + 1}`;
    persist();
    drawCanvas();
    drawPreview();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!painting) return;
    const { r, c } = coordsFromEvent(e);
    paintAt(r, c, mode === 'erase' ? '1' : currentColor);
    persist();
    drawCanvas();
    drawPreview();
  });

  const endPaint = () => {
    painting = false;
  };
  canvas.addEventListener('pointerup', endPaint);
  canvas.addEventListener('pointercancel', endPaint);

  paletteBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentColor = btn.dataset.col!;
      paletteBtns.forEach((b) => b.setAttribute('aria-checked', b === btn ? 'true' : 'false'));
    });
  });

  toolBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.tool!;
      if (tool === 'mirror') {
        mirror = !mirror;
        btn.setAttribute('aria-pressed', mirror ? 'true' : 'false');
        return;
      }
      mode = tool as 'pen' | 'erase' | 'fill';
      toolBtns.forEach((b) => {
        if (b.dataset.tool !== 'mirror') {
          b.setAttribute('aria-pressed', b.dataset.tool === mode ? 'true' : 'false');
        }
      });
    });
  });

  document.getElementById('badge-random')?.addEventListener('click', () => {
    pushHistory();
    const accent = String(3 + Math.floor(Math.random() * 6));
    const g = new Array<string>(256).fill('1');
    for (let r = 2; r <= 13; r++) {
      for (let c = 0; c < 8; c++) {
        if (Math.random() < 0.44) {
          g[r * 16 + c] = accent;
          g[r * 16 + (15 - c)] = accent;
        }
      }
    }
    const eyeC = 3 + Math.floor(Math.random() * 4);
    g[6 * 16 + eyeC] = '0';
    g[6 * 16 + (15 - eyeC)] = '0';
    grid = g;
    persist();
    drawCanvas();
    drawPreview();
    statusEl.textContent = 'Generated random symmetric sprite.';
  });

  document.getElementById('badge-clear')?.addEventListener('click', () => {
    pushHistory();
    grid = new Array<string>(256).fill('1');
    persist();
    drawCanvas();
    drawPreview();
    statusEl.textContent = 'Canvas cleared.';
  });

  document.getElementById('badge-undo')?.addEventListener('click', () => {
    const prev = history.pop();
    if (!prev) return;
    grid = prev.split('');
    persist();
    drawCanvas();
    drawPreview();
    statusEl.textContent = 'Undid last change.';
  });

  nameInput.addEventListener('input', () => {
    ctx.badgeState = { ...ctx.badgeState, name: nameInput.value.slice(0, 18) };
    ctx.onBadgeChange(ctx.badgeState);
    drawPreview();
  });

  roleInput.addEventListener('input', () => {
    ctx.badgeState = { ...ctx.badgeState, role: roleInput.value.slice(0, 24) };
    ctx.onBadgeChange(ctx.badgeState);
    drawPreview();
  });

  document.getElementById('badge-dl-btn')?.addEventListener('click', () => {
    const clone = previewSvg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '320');
    clone.setAttribute('height', '460');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
    const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zufar-dev-badge.svg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const ro = new ResizeObserver(() => drawCanvas());
  ro.observe(canvas);
  drawCanvas();
  drawPreview();
  statusEl.textContent = 'Click or drag to paint pixels.';

  return () => ro.disconnect();
}
