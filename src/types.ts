export type Lang = 'en' | 'uz' | 'ru';

export type TrackId = 'java' | 'bots' | 'data' | 'web';

export type SkillLevel = 'focus' | 'working' | 'learning';

export interface LocalizedText {
  en: string;
  uz: string;
  ru: string;
}

export interface Track {
  id: TrackId;
  code: string;
  label: LocalizedText;
  shortLabel: string;
  color: string;
  textColor: string;
  description: LocalizedText;
  tools: string[];
  projectCount: number;
}

export interface Project {
  id: string;
  code: string;
  title: string;
  typeLabel: LocalizedText;
  track: TrackId;
  year: string;
  status: 'shipped' | 'active';
  summary: LocalizedText;
  architecture: LocalizedText;
  highlights: LocalizedText[];
  tags: string[];
  link: string;
  linkType: 'github' | 'telegram';
  linkLabel: LocalizedText;
  interactiveRoute?: string;
}

export interface Skill {
  id: string;
  name: string;
  track: TrackId;
  level: SkillLevel;
  levelLabel: LocalizedText;
  summary: LocalizedText;
  topics: string[];
  relatedProjectIds: string[];
  // Coordinates on 40x24 schematic architecture SVG
  node: {
    x: number;
    y: number;
    w: number;
    h: number;
    fill: string;
    text: string;
    code: string;
  };
}

export interface Achievement {
  id: string;
  num: string;
  title: LocalizedText;
  metric: string;
  issuer: LocalizedText;
  summary: LocalizedText;
  color: string;
  textColor: string;
}

export interface FaqItem {
  q: LocalizedText;
  a: LocalizedText;
}

export interface BadgeState {
  name: string;
  role: string;
  grid: string; // 256 chars of palette index '0'..'8'
}

export interface BankTransaction {
  id: number;
  timestamp: string;
  type: 'REGISTER' | 'DEPOSIT' | 'WITHDRAW' | 'TRANSFER_OUT' | 'TRANSFER_IN';
  amount: number;
  counterparty?: string;
  balanceAfter: number;
  note: string;
}

export interface BankAccount {
  username: string;
  pin: string;
  balance: number;
  createdAt: string;
  transactions: BankTransaction[];
}

export interface BankState {
  accounts: Record<string, BankAccount>;
  currentUser: string | null;
  nextTxId: number;
}

export interface ConsoleEntry {
  id: number;
  kind: 'input' | 'output' | 'error' | 'info';
  text: string;
  javaSnippet?: string;
}

export type SortCol = 'code' | 'title' | 'year';
export type SortDir = 'asc' | 'desc';

export interface ProjectFilterState {
  query: string;
  tracks: TrackId[];
  savedOnly: boolean;
  sortCol: SortCol;
  sortDir: SortDir;
  openId: string | null;
}
