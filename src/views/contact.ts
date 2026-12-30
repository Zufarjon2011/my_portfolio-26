import { svgPixelIcon } from '../bitmap';
import { FAQ_ITEMS, PROFILE, UI_COPY, t } from '../data';
import { esc } from '../escape';
import { validateContactForm } from '../filters';
import type { Lang } from '../types';

export function renderContact(main: HTMLElement, lang: Lang): void {
  document.title = `${t(UI_COPY.contactPage.title, lang)}${UI_COPY.siteTitleSuffix}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">${esc(t(UI_COPY.contactPage.kicker, lang))}</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">${esc(t(UI_COPY.contactPage.title, lang))}</h1>
          <p class="t-body" style="margin-top:16px;">${esc(t(UI_COPY.contactPage.lead, lang))}</p>
        </div>

        <div class="col-full contact-grid">
          <div>
            <div class="contact-links">
              <a class="contact-link-row" href="${PROFILE.telegramUrl}" target="_blank" rel="noopener noreferrer">
                <div>
                  <p class="t-micro">Telegram</p>
                  <p class="t-lead" style="margin-top:4px;">${PROFILE.telegramHandle}</p>
                </div>
                ${svgPixelIcon('arrow-ne', 16)}
              </a>
              <a class="contact-link-row" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">
                <div>
                  <p class="t-micro">GitHub</p>
                  <p class="t-lead" style="margin-top:4px;">${PROFILE.githubHandle}</p>
                </div>
                ${svgPixelIcon('arrow-ne', 16)}
              </a>
              <a class="contact-link-row" href="${PROFILE.portfolioUrl}" target="_blank" rel="noopener noreferrer">
                <div>
                  <p class="t-micro">${esc(t(UI_COPY.footer.original, lang))}</p>
                  <p class="t-lead" style="margin-top:4px;">zufarportfolio.github.io</p>
                </div>
                ${svgPixelIcon('arrow-ne', 16)}
              </a>
            </div>

            <div style="margin-top:48px;">
              <h2 class="t-h2">${esc(t(UI_COPY.contactPage.faqTitle, lang))}</h2>
              <div class="faq-list">
                ${FAQ_ITEMS.map(
                  (item) => `
                  <details class="faq-item">
                    <summary class="faq-summary t-lead">
                      <span>${esc(t(item.q, lang))}</span>
                      ${svgPixelIcon('plus', 14)}
                    </summary>
                    <p class="faq-answer t-body">${esc(t(item.a, lang))}</p>
                  </details>
                `
                ).join('')}
              </div>
            </div>
          </div>

          <div>
            <h2 class="t-h2">${esc(t(UI_COPY.contactPage.formTitle, lang))}</h2>
            <form id="contact-form" novalidate style="margin-top:16px;">
              <div class="field-group" style="max-width:100%;">
                <label class="t-micro" for="contact-name">${esc(t(UI_COPY.contactPage.nameLabel, lang))}</label>
                <input id="contact-name" class="text-input" type="text" placeholder="Alex" />
                <p class="error-msg" id="err-name" hidden></p>
              </div>
              <div class="field-group" style="max-width:100%;">
                <label class="t-micro" for="contact-topic">${esc(t(UI_COPY.contactPage.topicLabel, lang))}</label>
                <select id="contact-topic" class="select-input">
                  <option value="Java Backend Collaboration">Java Backend Collaboration</option>
                  <option value="Telegram Bot Project">Telegram Bot Project</option>
                  <option value="Code Review / Feedback">Code Review / Feedback</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div class="field-group" style="max-width:100%;">
                <label class="t-micro" for="contact-message">${esc(t(UI_COPY.contactPage.msgLabel, lang))}</label>
                <textarea id="contact-message" class="text-area" placeholder="Tell me about your idea or question..."></textarea>
                <p class="error-msg" id="err-msg" hidden></p>
              </div>
              <button type="submit" class="btn-primary" style="margin-top:20px;">
                <span>${esc(t(UI_COPY.contactPage.prepareBtn, lang))}</span>
              </button>
            </form>

            <div id="prepared-output" class="prepared-box" hidden aria-live="polite">
              <p class="t-micro" style="opacity:0.7;">Ready to send via Telegram</p>
              <pre id="prepared-text" class="t-mono" style="margin-top:10px;white-space:pre-wrap;font-size:0.875rem;"></pre>
              <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:12px;">
                <button type="button" class="btn-secondary" id="copy-prepared-btn" style="height:40px;padding:0 16px;">
                  ${esc(t(UI_COPY.contactPage.copyBtn, lang))}
                </button>
                <a class="btn-primary" href="${PROFILE.telegramUrl}" target="_blank" rel="noopener noreferrer" style="height:40px;padding:0 16px;">
                  <span>${esc(t(UI_COPY.contactPage.openTgBtn, lang))}</span>
                  ${svgPixelIcon('arrow-ne', 12)}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const form = document.getElementById('contact-form') as HTMLFormElement;
  const nameInput = document.getElementById('contact-name') as HTMLInputElement;
  const topicInput = document.getElementById('contact-topic') as HTMLSelectElement;
  const msgInput = document.getElementById('contact-message') as HTMLTextAreaElement;
  const errName = document.getElementById('err-name')!;
  const errMsg = document.getElementById('err-msg')!;
  const outputBox = document.getElementById('prepared-output')!;
  const outputText = document.getElementById('prepared-text')!;
  const copyBtn = document.getElementById('copy-prepared-btn')!;

  let lastFormatted = '';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = validateContactForm(nameInput.value, topicInput.value, msgInput.value);
    errName.hidden = !res.errors.name;
    errName.textContent = res.errors.name ?? '';
    errMsg.hidden = !res.errors.message;
    errMsg.textContent = res.errors.message ?? '';

    if (!res.valid) {
      outputBox.hidden = true;
      return;
    }

    lastFormatted = res.formattedMessage;
    outputText.textContent = lastFormatted;
    outputBox.hidden = false;
    copyBtn.textContent = t(UI_COPY.contactPage.copyBtn, lang);
  });

  copyBtn.addEventListener('click', () => {
    if (!lastFormatted) return;
    navigator.clipboard?.writeText(lastFormatted).catch(() => {});
    copyBtn.textContent = t(UI_COPY.contactPage.copiedBtn, lang);
  });
}
