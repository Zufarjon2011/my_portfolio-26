import type { Lang, Project, ProjectFilterState } from './types';

export function filterAndSortProjects(
  projects: Project[],
  filter: ProjectFilterState,
  savedIds: string[],
  lang: Lang
): Project[] {
  const q = filter.query.trim().toLowerCase();

  const filtered = projects.filter((p) => {
    if (filter.tracks.length > 0 && !filter.tracks.includes(p.track)) return false;
    if (filter.savedOnly && !savedIds.includes(p.id)) return false;
    if (q) {
      const hay = [
        p.code,
        p.title,
        p.typeLabel[lang],
        p.summary[lang],
        p.architecture[lang],
        p.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const dir = filter.sortDir === 'asc' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    if (filter.sortCol === 'code') return a.code.localeCompare(b.code) * dir;
    if (filter.sortCol === 'title') return a.title.localeCompare(b.title) * dir;
    return (Number(a.year) - Number(b.year)) * dir || a.code.localeCompare(b.code) * dir;
  });
}

export function toggleSavedId(savedIds: string[], id: string): string[] {
  if (savedIds.includes(id)) {
    return savedIds.filter((item) => item !== id);
  }
  return [...savedIds, id];
}

export interface ContactValidation {
  valid: boolean;
  errors: {
    name?: string;
    message?: string;
  };
  formattedMessage: string;
}

export function validateContactForm(
  name: string,
  topic: string,
  message: string
): ContactValidation {
  const cleanName = name.trim();
  const cleanTopic = topic.trim() || 'General';
  const cleanMessage = message.trim();
  const errors: ContactValidation['errors'] = {};

  if (cleanName.length < 2) {
    errors.name = 'Please enter at least 2 characters for your name.';
  }
  if (cleanMessage.length < 10) {
    errors.message = 'Please write at least 10 characters so I know how to help.';
  }

  const valid = Object.keys(errors).length === 0;
  const formattedMessage = valid
    ? `Hi Zufarjon, I'm ${cleanName}.\nTopic: ${cleanTopic}\n\n${cleanMessage}`
    : '';

  return { valid, errors, formattedMessage };
}
