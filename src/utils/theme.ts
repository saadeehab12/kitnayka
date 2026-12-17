export type SiteTheme = 'digital-bazaar' | 'lahore-sandstone' | 'karakoram-night';

export interface SiteThemeMeta {
  id: SiteTheme;
  label: string;
  urdu: string;
  description: string;
  themeColor: string;
}

export const SITE_THEMES: SiteThemeMeta[] = [
  {
    id: 'digital-bazaar',
    label: 'Digital Bazaar',
    urdu: 'ڈیجیٹل بازار',
    description: 'Warm cream & Pakistan emerald',
    themeColor: '#0B5D3B',
  },
  {
    id: 'lahore-sandstone',
    label: 'Lahore Sandstone',
    urdu: 'لاہور شاہی قلعہ',
    description: 'Walled City terracotta & brass',
    themeColor: '#8C2D19',
  },
  {
    id: 'karakoram-night',
    label: 'Karakoram Night',
    urdu: 'قراقرم شب',
    description: 'Northern pine & chinar gold',
    themeColor: '#0F1715',
  },
];

const THEME_KEY = 'kitnayka_site_theme_v1';

export function getSavedSiteTheme(): SiteTheme {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (
      raw === 'digital-bazaar' ||
      raw === 'lahore-sandstone' ||
      raw === 'karakoram-night'
    ) {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'digital-bazaar';
}

export function applySiteTheme(theme: SiteTheme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }

  if (typeof document !== 'undefined') {
    if (theme === 'digital-bazaar') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    const meta = SITE_THEMES.find((t) => t.id === theme);
    const metaTag = document.querySelector('meta[name="theme-color"]');
    if (metaTag && meta) {
      metaTag.setAttribute('content', meta.themeColor);
    }
  }
}
