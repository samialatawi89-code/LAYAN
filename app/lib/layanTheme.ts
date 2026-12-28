import type { CSSProperties } from 'react';

export type LayanStyleId = 'layan-noir' | 'layan-ivory' | 'layan-emerald';
/** Backward-compatible alias for code/tests referencing the previous type name. */
export type LayanPresetId = LayanStyleId;

export type LayanRadiusMode = 'sharp' | 'soft';
export type LayanBtnPrimaryStyle = 'solid' | 'outline' | 'glass';
export type LayanBtnSecondaryStyle = 'outline' | 'ghost' | 'solid';
export type LayanBtnShape = 'inherit' | 'sharp' | 'soft' | 'pill';
export type LayanBtnHoverEffect = 'lift' | 'glow' | 'shimmer' | 'none';

export interface LayanStyleTokens {
  id: LayanStyleId;
  shortName: 'noir' | 'ivory' | 'emerald';
  displayName: string;
  isLight: boolean;
  bg: string;
  bgDeep: string;
  surface: string;
  surfaceElevated: string;
  accent: string;
  accentDark: string;
  accentLight: string;
  accentRgb: string;
  text: string;
  textMuted: string;
  border: string;
  borderAccent: string;
  onAccent: string;
  heroOverlayFrom: string;
  heroOverlayMid: string;
  heroOverlayTo: string;
  headerOverHeroBg: string;
}

export const LAYAN_STYLES: Record<LayanStyleId, LayanStyleTokens> = {
  'layan-noir': {
    id: 'layan-noir',
    shortName: 'noir',
    displayName: 'LAYAN NOIR',
    isLight: false,
    bg: '#0c0b0a',
    bgDeep: '#070706',
    surface: '#141312',
    surfaceElevated: '#1c1a18',
    accent: '#d4af37',
    accentDark: '#aa8420',
    accentLight: '#f3e5ab',
    accentRgb: '212, 175, 55',
    text: '#ffffff',
    textMuted: '#9c958d',
    border: 'rgba(255, 255, 255, 0.12)',
    borderAccent: 'rgba(212, 175, 55, 0.36)',
    onAccent: '#0c0b0a',
    heroOverlayFrom: 'rgba(12, 11, 10, 0.12)',
    heroOverlayMid: 'rgba(12, 11, 10, 0.80)',
    heroOverlayTo: 'rgba(12, 11, 10, 0.95)',
    headerOverHeroBg:
      'linear-gradient(180deg, rgba(12, 11, 10, 0.45) 0%, rgba(12, 11, 10, 0.14) 65%, transparent 100%)',
  },
  'layan-ivory': {
    id: 'layan-ivory',
    shortName: 'ivory',
    displayName: 'LAYAN IVORY',
    isLight: true,
    bg: '#f8f4ec',
    bgDeep: '#efe8da',
    surface: '#ffffff',
    surfaceElevated: '#f3ede1',
    accent: '#b38b2d',
    accentDark: '#8f6c1c',
    accentLight: '#dfc47c',
    accentRgb: '179, 139, 45',
    text: '#1c1915',
    textMuted: '#62594e',
    border: 'rgba(28, 25, 21, 0.13)',
    borderAccent: 'rgba(179, 139, 45, 0.42)',
    onAccent: '#ffffff',
    heroOverlayFrom: 'rgba(28, 25, 21, 0.14)',
    heroOverlayMid: 'rgba(28, 25, 21, 0.56)',
    heroOverlayTo: 'rgba(28, 25, 21, 0.78)',
    headerOverHeroBg:
      'linear-gradient(180deg, rgba(28, 25, 21, 0.54) 0%, rgba(28, 25, 21, 0.16) 65%, transparent 100%)',
  },
  'layan-emerald': {
    id: 'layan-emerald',
    shortName: 'emerald',
    displayName: 'LAYAN EMERALD',
    isLight: false,
    bg: '#07140f',
    bgDeep: '#040b08',
    surface: '#0d2018',
    surfaceElevated: '#142d22',
    accent: '#d4af37',
    accentDark: '#a9861d',
    accentLight: '#f3e5ab',
    accentRgb: '212, 175, 55',
    text: '#f5f8f6',
    textMuted: '#97aba1',
    border: 'rgba(212, 175, 55, 0.18)',
    borderAccent: 'rgba(212, 175, 55, 0.42)',
    onAccent: '#07140f',
    heroOverlayFrom: 'rgba(7, 20, 15, 0.16)',
    heroOverlayMid: 'rgba(7, 20, 15, 0.74)',
    heroOverlayTo: 'rgba(7, 20, 15, 0.94)',
    headerOverHeroBg:
      'linear-gradient(180deg, rgba(7, 20, 15, 0.56) 0%, rgba(7, 20, 15, 0.18) 65%, transparent 100%)',
  },
};

/** Backward-compatible export alias. */
export const LAYAN_PRESETS = LAYAN_STYLES;

/** Optional accent colors available in Advanced Customization (includes Rose Gold). */
export const LAYAN_OPTIONAL_ACCENTS: Record<
  string,
  { accent: string; accentDark: string; accentLight: string }
> = {
  'rose-gold': {
    accent: '#d698a0',
    accentDark: '#b3737d',
    accentLight: '#f5d8dc',
  },
  'champagne-gold': {
    accent: '#c9a96e',
    accentDark: '#9e7e46',
    accentLight: '#f0dfc0',
  },
  'royal-burgundy': {
    accent: '#a8324e',
    accentDark: '#7d2036',
    accentLight: '#e396a8',
  },
};

const FONT_FAMILIES: Record<string, { css: string; google?: string }> = {
  'Cormorant Garamond': {
    css: "'Cormorant Garamond', Georgia, serif",
  },
  'Playfair Display': {
    css: "'Playfair Display', Georgia, serif",
    google: 'Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400',
  },
  Amiri: {
    css: "'Amiri', Georgia, serif",
    google: 'Amiri:ital,wght@0,400;0,700;1,400',
  },
  'Readex Pro': {
    css: "'Readex Pro', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  Tajawal: {
    css: "'Tajawal', -apple-system, BlinkMacSystemFont, sans-serif",
    google: 'Tajawal:wght@300;400;500;700',
  },
  Cairo: {
    css: "'Cairo', -apple-system, BlinkMacSystemFont, sans-serif",
    google: 'Cairo:wght@300;400;500;600;700',
  },
  'IBM Plex Sans Arabic': {
    css: "'IBM Plex Sans Arabic', -apple-system, BlinkMacSystemFont, sans-serif",
    google: 'IBM+Plex+Sans+Arabic:wght@300;400;500;600;700',
  },
  Almarai: {
    css: "'Almarai', -apple-system, BlinkMacSystemFont, sans-serif",
    google: 'Almarai:wght@300;400;700',
  },
  'Plus Jakarta Sans': {
    css: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  Montserrat: {
    css: "'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
    google: 'Montserrat:wght@300;400;500;600;700',
  },
  Inter: {
    css: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    google: 'Inter:wght@300;400;500;600;700',
  },
  'DM Sans': {
    css: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    google: 'DM+Sans:wght@300;400;500;600;700',
  },
};

type DropdownRaw = string | Array<{ value?: string }> | { value?: string } | null | undefined;

export interface LayanThemeSettings {
  layan_color_preset?: DropdownRaw;
  layan_accent_choice?: DropdownRaw;
  /* Independent per-style overrides (preserved when switching between styles) */
  noir_reset_defaults?: boolean;
  noir_custom_accent?: string | null;
  noir_custom_bg?: string | null;
  noir_custom_surface?: string | null;
  noir_custom_text?: string | null;
  ivory_reset_defaults?: boolean;
  ivory_custom_accent?: string | null;
  ivory_custom_bg?: string | null;
  ivory_custom_surface?: string | null;
  ivory_custom_text?: string | null;
  emerald_reset_defaults?: boolean;
  emerald_custom_accent?: string | null;
  emerald_custom_bg?: string | null;
  emerald_custom_surface?: string | null;
  emerald_custom_text?: string | null;
  /* Shared / legacy advanced color overrides */
  layan_custom_accent?: string | null;
  layan_custom_accent_secondary?: string | null;
  layan_custom_bg?: string | null;
  layan_custom_surface?: string | null;
  layan_custom_text?: string | null;
  layan_custom_text_muted?: string | null;
  layan_custom_border?: string | null;
  /* Typography, Radius, Buttons */
  layan_font_heading?: DropdownRaw;
  layan_font_arabic?: DropdownRaw;
  layan_font_latin?: DropdownRaw;
  layan_font_heading_weight?: DropdownRaw;
  layan_border_radius?: DropdownRaw;
  layan_btn_primary_style?: DropdownRaw;
  layan_btn_secondary_style?: DropdownRaw;
  layan_btn_shape?: DropdownRaw;
  layan_btn_bg?: string | null;
  layan_btn_text?: string | null;
  layan_btn_hover_effect?: DropdownRaw;
  header_logo_position?: DropdownRaw;
  header_logo_height?: number | string | null;
  header_transparent_hero?: boolean;
  mobile_products_columns?: DropdownRaw;
  layan_cart_drawer_enabled?: boolean;
  layan_cart_drawer_auto_open?: boolean;
  layan_quick_view_enabled?: boolean;
}

export function pickDropdownValue(raw: DropdownRaw, fallback: string): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first === 'string' && first.trim()) return first.trim();
  if (first && typeof first === 'object' && typeof first.value === 'string' && first.value.trim()) {
    return first.value.trim();
  }
  return fallback;
}

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function sanitizeHexColor(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : undefined;
}

export function hexToRgbString(hex: string): string | undefined {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (full.length !== 6) return undefined;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return undefined;
  return `${r}, ${g}, ${b}`;
}

export function hexToSpaceRgb(hex: string, fallback: string): string {
  const rgb = hexToRgbString(hex);
  return rgb ? rgb.replace(/,\s*/g, ' ') : fallback;
}

export function contrastOnHex(hex: string): '#0c0b0a' | '#ffffff' {
  const rgb = hexToRgbString(hex);
  if (!rgb) return '#0c0b0a';
  const [r, g, b] = rgb.split(',').map((v) => Number(v.trim()));
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#0c0b0a' : '#ffffff';
}

/**
 * Safely migrates legacy saved style/preset values into the 3 official Layan Couture styles:
 * - `dark-gold` / `layan-noir` -> `layan-noir`
 * - `ivory-gold` / `layan-ivory` -> `layan-ivory`
 * - `emerald-gold` / `layan-emerald` -> `layan-emerald`
 * - `rose-gold` / `charcoal-rose` -> `layan-noir` (and preserves Rose Gold accent via `isLegacyRoseGold`)
 * - Unknown / empty -> `layan-noir`
 */
export function normalizePreset(raw: DropdownRaw): LayanStyleId {
  const val = pickDropdownValue(raw, 'layan-noir').toLowerCase();
  if (val === 'layan-ivory' || val === 'ivory-gold' || val === 'ivory') return 'layan-ivory';
  if (val === 'layan-emerald' || val === 'emerald-gold' || val === 'emerald') return 'layan-emerald';
  return 'layan-noir';
}

export function isLegacyRoseGold(raw: DropdownRaw): boolean {
  const val = pickDropdownValue(raw, '').toLowerCase();
  return val === 'rose-gold' || val === 'charcoal-rose';
}

export interface ResolvedLayanTheme {
  preset: LayanStyleId;
  style: LayanStyleId;
  presetTokens: LayanStyleTokens;
  radiusMode: LayanRadiusMode;
  btnPrimaryStyle: LayanBtnPrimaryStyle;
  btnSecondaryStyle: LayanBtnSecondaryStyle;
  btnHoverEffect: LayanBtnHoverEffect;
  classNames: string;
  cssVars: CSSProperties;
  extraGoogleFontsUrl: string | null;
}

export function resolveLayanTheme(settings?: LayanThemeSettings): ResolvedLayanTheme {
  const style = normalizePreset(settings?.layan_color_preset);
  const tokens = LAYAN_STYLES[style];
  const prefix = tokens.shortName; // 'noir' | 'ivory' | 'emerald'

  const resetDefaults = Boolean(
    settings?.[`${prefix}_reset_defaults` as keyof LayanThemeSettings]
  );

  // Per-style independent overrides (ignored if merchant enabled reset_defaults for this style)
  const styleAccent = resetDefaults
    ? undefined
    : sanitizeHexColor(settings?.[`${prefix}_custom_accent` as keyof LayanThemeSettings]);
  const styleBg = resetDefaults
    ? undefined
    : sanitizeHexColor(settings?.[`${prefix}_custom_bg` as keyof LayanThemeSettings]);
  const styleSurface = resetDefaults
    ? undefined
    : sanitizeHexColor(settings?.[`${prefix}_custom_surface` as keyof LayanThemeSettings]);
  const styleText = resetDefaults
    ? undefined
    : sanitizeHexColor(settings?.[`${prefix}_custom_text` as keyof LayanThemeSettings]);

  // Optional curated accent choice (e.g., Rose Gold moved to Advanced Customization)
  const accentChoiceKey = resetDefaults
    ? 'style-default'
    : pickDropdownValue(settings?.layan_accent_choice, 'style-default');
  const optionalAccent =
    LAYAN_OPTIONAL_ACCENTS[accentChoiceKey] ??
    (!resetDefaults && isLegacyRoseGold(settings?.layan_color_preset)
      ? LAYAN_OPTIONAL_ACCENTS['rose-gold']
      : undefined);

  // Shared / legacy global overrides (also respected when resetDefaults is false)
  const globalAccent = resetDefaults ? undefined : sanitizeHexColor(settings?.layan_custom_accent);
  const customAccentSecondary = resetDefaults
    ? undefined
    : sanitizeHexColor(settings?.layan_custom_accent_secondary);
  const globalBg = resetDefaults ? undefined : sanitizeHexColor(settings?.layan_custom_bg);
  const globalSurface = resetDefaults ? undefined : sanitizeHexColor(settings?.layan_custom_surface);
  const globalText = resetDefaults ? undefined : sanitizeHexColor(settings?.layan_custom_text);
  const customTextMuted = resetDefaults
    ? undefined
    : sanitizeHexColor(settings?.layan_custom_text_muted);
  const customBorder = resetDefaults ? undefined : sanitizeHexColor(settings?.layan_custom_border);
  const customBtnBg = resetDefaults ? undefined : sanitizeHexColor(settings?.layan_btn_bg);
  const customBtnText = resetDefaults ? undefined : sanitizeHexColor(settings?.layan_btn_text);

  const resolvedCustomAccent = styleAccent ?? globalAccent ?? optionalAccent?.accent;
  const accent = resolvedCustomAccent ?? tokens.accent;
  const accentDark = styleAccent ?? globalAccent ?? optionalAccent?.accentDark ?? tokens.accentDark;
  const accentLight = customAccentSecondary ?? optionalAccent?.accentLight ?? tokens.accentLight;
  const accentRgb =
    (resolvedCustomAccent ? hexToRgbString(resolvedCustomAccent) : undefined) ?? tokens.accentRgb;
  const onAccent = resolvedCustomAccent ? contrastOnHex(resolvedCustomAccent) : tokens.onAccent;

  const headingFontKey = pickDropdownValue(settings?.layan_font_heading, 'Cormorant Garamond');
  const arabicFontKey = pickDropdownValue(settings?.layan_font_arabic, 'Readex Pro');
  const latinFontKey = pickDropdownValue(settings?.layan_font_latin, 'Plus Jakarta Sans');
  const headingWeight = pickDropdownValue(settings?.layan_font_heading_weight, '400');

  const headingFont = FONT_FAMILIES[headingFontKey] ?? FONT_FAMILIES['Cormorant Garamond'];
  const arabicFont = FONT_FAMILIES[arabicFontKey] ?? FONT_FAMILIES['Readex Pro'];
  const latinFont = FONT_FAMILIES[latinFontKey] ?? FONT_FAMILIES['Plus Jakarta Sans'];

  const googleSpecs = Array.from(
    new Set(
      [headingFont.google, arabicFont.google, latinFont.google].filter(
        (v): v is string => Boolean(v)
      )
    )
  );
  const extraGoogleFontsUrl =
    googleSpecs.length > 0
      ? `https://fonts.googleapis.com/css2?${googleSpecs.map((s) => `family=${s}`).join('&')}&display=swap`
      : null;

  const radiusRaw = pickDropdownValue(settings?.layan_border_radius, 'sharp');
  const radiusMode: LayanRadiusMode = radiusRaw === 'soft' ? 'soft' : 'sharp';
  const baseRadius = radiusMode === 'soft' ? '8px' : '0px';
  const smRadius = radiusMode === 'soft' ? '4px' : '0px';

  const btnPrimaryRaw = pickDropdownValue(settings?.layan_btn_primary_style, 'solid');
  const btnPrimaryStyle: LayanBtnPrimaryStyle =
    btnPrimaryRaw === 'outline' || btnPrimaryRaw === 'glass' ? btnPrimaryRaw : 'solid';

  const btnSecondaryRaw = pickDropdownValue(settings?.layan_btn_secondary_style, 'outline');
  const btnSecondaryStyle: LayanBtnSecondaryStyle =
    btnSecondaryRaw === 'ghost' || btnSecondaryRaw === 'solid' ? btnSecondaryRaw : 'outline';

  const btnShapeRaw = pickDropdownValue(settings?.layan_btn_shape, 'inherit');
  const btnShape: LayanBtnShape =
    btnShapeRaw === 'sharp' || btnShapeRaw === 'soft' || btnShapeRaw === 'pill'
      ? btnShapeRaw
      : 'inherit';
  const btnRadius =
    btnShape === 'pill'
      ? '9999px'
      : btnShape === 'soft'
        ? '8px'
        : btnShape === 'sharp'
          ? '0px'
          : baseRadius;

  const btnHoverRaw = pickDropdownValue(settings?.layan_btn_hover_effect, 'lift');
  const btnHoverEffect: LayanBtnHoverEffect =
    btnHoverRaw === 'glow' || btnHoverRaw === 'shimmer' || btnHoverRaw === 'none'
      ? btnHoverRaw
      : 'lift';

  const logoHeight = Number(settings?.header_logo_height) || 44;

  const bg = styleBg ?? globalBg ?? tokens.bg;
  const bgDeep = styleBg ?? globalBg ?? tokens.bgDeep;
  const surface = styleSurface ?? globalSurface ?? tokens.surface;
  const surfaceElevated = styleSurface ?? globalSurface ?? tokens.surfaceElevated;
  const text = styleText ?? globalText ?? tokens.text;
  const textMuted = customTextMuted ?? tokens.textMuted;
  const border = customBorder ?? tokens.border;

  const bgRgb = hexToRgbString(bg) ?? '12, 11, 10';
  const bgDeepRgb = hexToRgbString(bgDeep) ?? bgRgb;
  const surfaceRgb = hexToRgbString(surface) ?? '20, 19, 18';
  const surfaceElevatedRgb = hexToRgbString(surfaceElevated) ?? surfaceRgb;
  const textRgb = hexToRgbString(text) ?? '255, 255, 255';
  const textMutedRgb = hexToRgbString(textMuted) ?? '156, 149, 141';

  const vars: Record<string, string> = {
    '--layan-bg': bg,
    '--layan-bg-rgb': bgRgb,
    '--layan-bg-deep': bgDeep,
    '--layan-bg-deep-rgb': bgDeepRgb,
    '--layan-surface': surface,
    '--layan-surface-rgb': surfaceRgb,
    '--layan-surface-elevated': surfaceElevated,
    '--layan-surface-elevated-rgb': surfaceElevatedRgb,
    '--layan-accent': accent,
    '--layan-accent-dark': accentDark,
    '--layan-accent-light': accentLight,
    '--layan-accent-secondary': accentLight,
    '--layan-accent-rgb': accentRgb,
    '--layan-on-accent': onAccent,
    '--layan-text': text,
    '--layan-text-rgb': textRgb,
    '--layan-text-muted': textMuted,
    '--layan-text-muted-rgb': textMutedRgb,
    '--layan-border': border,
    '--layan-border-accent': `rgba(${accentRgb}, 0.38)`,
    '--layan-hero-overlay-from': tokens.heroOverlayFrom,
    '--layan-hero-overlay-mid': tokens.heroOverlayMid,
    '--layan-hero-overlay-to': tokens.heroOverlayTo,
    '--layan-header-hero-bg': tokens.headerOverHeroBg,
    '--layan-font-serif': headingFont.css,
    '--layan-font-sans': `${arabicFont.css}, ${latinFont.css}`,
    '--layan-font-ar': arabicFont.css,
    '--layan-font-en': latinFont.css,
    '--layan-heading-weight': headingWeight,
    '--layan-radius': baseRadius,
    '--layan-radius-sm': smRadius,
    '--layan-btn-radius': btnRadius,
    '--layan-btn-bg': customBtnBg ?? accent,
    '--layan-btn-text': customBtnText ?? (customBtnBg ? contrastOnHex(customBtnBg) : onAccent),
    '--layan-logo-height': `${logoHeight}px`,
    /* Bridge Salla Twilight / Tailwind surface & gray tokens */
    '--theme-page': hexToSpaceRgb(bg, '12 11 10'),
    '--theme-surface': hexToSpaceRgb(surface, '20 19 18'),
    '--theme-surface-alt': hexToSpaceRgb(surfaceElevated, '28 26 24'),
    '--gray-50': hexToSpaceRgb(surface, '20 19 18'),
    '--gray-100': hexToSpaceRgb(surfaceElevated, '28 26 24'),
    '--gray-700': hexToSpaceRgb(text, '255 255 255'),
    '--gray-800': hexToSpaceRgb(text, '255 255 255'),
    '--gray-900': hexToSpaceRgb(text, '255 255 255'),
    '--gray-500': hexToSpaceRgb(textMuted, '156 149 141'),
    '--gray-600': hexToSpaceRgb(textMuted, '156 149 141'),
    '--color-primary': accent,
    '--color-primary-d': accentDark,
    '--color-primary-l': accentLight,
    '--color-primary-reverse': onAccent,
  };

  // Emit official `layan-style-*` class plus backward-compatible `layan-preset-*` alias
  const legacyPresetClass =
    style === 'layan-ivory'
      ? 'layan-preset-ivory-gold'
      : style === 'layan-emerald'
        ? 'layan-preset-emerald-gold'
        : 'layan-preset-dark-gold';

  const classNames = [
    `layan-style-${prefix}`,
    legacyPresetClass,
    tokens.isLight ? 'layan-tone-light' : 'layan-tone-dark',
    `layan-radius-${radiusMode}`,
    `layan-btn-primary-${btnPrimaryStyle}`,
    `layan-btn-secondary-${btnSecondaryStyle}`,
    `layan-btn-hover-${btnHoverEffect}`,
  ].join(' ');

  return {
    preset: style,
    style,
    presetTokens: tokens,
    radiusMode,
    btnPrimaryStyle,
    btnSecondaryStyle,
    btnHoverEffect,
    classNames,
    cssVars: vars as CSSProperties,
    extraGoogleFontsUrl,
  };
}
