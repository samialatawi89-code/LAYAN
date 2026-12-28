import type { CSSProperties } from 'react';

export type LayanPresetId = 'dark-gold' | 'emerald-gold' | 'rose-gold' | 'ivory-gold';
export type LayanRadiusMode = 'sharp' | 'soft';
export type LayanBtnPrimaryStyle = 'solid' | 'outline' | 'glass';
export type LayanBtnSecondaryStyle = 'outline' | 'ghost' | 'solid';
export type LayanBtnShape = 'inherit' | 'sharp' | 'soft' | 'pill';
export type LayanBtnHoverEffect = 'lift' | 'glow' | 'shimmer' | 'none';

export interface LayanPresetTokens {
  id: LayanPresetId;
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
}

export const LAYAN_PRESETS: Record<LayanPresetId, LayanPresetTokens> = {
  'dark-gold': {
    id: 'dark-gold',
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
  },
  'emerald-gold': {
    id: 'emerald-gold',
    isLight: false,
    bg: '#07130e',
    bgDeep: '#040a07',
    surface: '#0d1e17',
    surfaceElevated: '#152c22',
    accent: '#d4af37',
    accentDark: '#a9861d',
    accentLight: '#f3e5ab',
    accentRgb: '212, 175, 55',
    text: '#f7f9f8',
    textMuted: '#95a89f',
    border: 'rgba(212, 175, 55, 0.18)',
    borderAccent: 'rgba(212, 175, 55, 0.42)',
    onAccent: '#07130e',
  },
  'rose-gold': {
    id: 'rose-gold',
    isLight: false,
    bg: '#110e10',
    bgDeep: '#0a0809',
    surface: '#1b1619',
    surfaceElevated: '#251e22',
    accent: '#d698a0',
    accentDark: '#b3737d',
    accentLight: '#f5d8dc',
    accentRgb: '214, 152, 160',
    text: '#fdfafb',
    textMuted: '#a7969a',
    border: 'rgba(214, 152, 160, 0.18)',
    borderAccent: 'rgba(214, 152, 160, 0.44)',
    onAccent: '#110e10',
  },
  'ivory-gold': {
    id: 'ivory-gold',
    isLight: true,
    bg: '#f8f4ec',
    bgDeep: '#efe9dc',
    surface: '#ffffff',
    surfaceElevated: '#f2ece0',
    accent: '#b08a28',
    accentDark: '#8c6b19',
    accentLight: '#d8bc6c',
    accentRgb: '176, 138, 40',
    text: '#1b1814',
    textMuted: '#635a4f',
    border: 'rgba(27, 24, 20, 0.14)',
    borderAccent: 'rgba(176, 138, 40, 0.42)',
    onAccent: '#ffffff',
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
  layan_custom_accent?: string | null;
  layan_custom_accent_secondary?: string | null;
  layan_custom_bg?: string | null;
  layan_custom_surface?: string | null;
  layan_custom_text?: string | null;
  layan_custom_text_muted?: string | null;
  layan_custom_border?: string | null;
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
  // YIQ perceptual brightness
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#0c0b0a' : '#ffffff';
}

export function normalizePreset(raw: DropdownRaw): LayanPresetId {
  const val = pickDropdownValue(raw, 'dark-gold');
  if (val === 'charcoal-rose' || val === 'rose-gold') return 'rose-gold';
  if (val === 'emerald-gold') return 'emerald-gold';
  if (val === 'ivory-gold') return 'ivory-gold';
  return 'dark-gold';
}

export interface ResolvedLayanTheme {
  preset: LayanPresetId;
  presetTokens: LayanPresetTokens;
  radiusMode: LayanRadiusMode;
  btnPrimaryStyle: LayanBtnPrimaryStyle;
  btnSecondaryStyle: LayanBtnSecondaryStyle;
  btnHoverEffect: LayanBtnHoverEffect;
  classNames: string;
  cssVars: CSSProperties;
  extraGoogleFontsUrl: string | null;
}

export function resolveLayanTheme(settings?: LayanThemeSettings): ResolvedLayanTheme {
  const preset = normalizePreset(settings?.layan_color_preset);
  const tokens = LAYAN_PRESETS[preset];

  const customAccent = sanitizeHexColor(settings?.layan_custom_accent);
  const customAccentSecondary = sanitizeHexColor(settings?.layan_custom_accent_secondary);
  const customBg = sanitizeHexColor(settings?.layan_custom_bg);
  const customSurface = sanitizeHexColor(settings?.layan_custom_surface);
  const customText = sanitizeHexColor(settings?.layan_custom_text);
  const customTextMuted = sanitizeHexColor(settings?.layan_custom_text_muted);
  const customBorder = sanitizeHexColor(settings?.layan_custom_border);
  const customBtnBg = sanitizeHexColor(settings?.layan_btn_bg);
  const customBtnText = sanitizeHexColor(settings?.layan_btn_text);

  const accent = customAccent ?? tokens.accent;
  const accentRgb = (customAccent ? hexToRgbString(customAccent) : undefined) ?? tokens.accentRgb;
  const accentLight = customAccentSecondary ?? tokens.accentLight;
  const onAccent = customAccent ? contrastOnHex(customAccent) : tokens.onAccent;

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

  const bg = customBg ?? tokens.bg;
  const bgDeep = customBg ?? tokens.bgDeep;
  const surface = customSurface ?? tokens.surface;
  const surfaceElevated = customSurface ?? tokens.surfaceElevated;
  const text = customText ?? tokens.text;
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
    '--layan-accent-dark': customAccent ?? tokens.accentDark,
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
    /* Bridge Salla Twilight / Tailwind surface & gray tokens so standard blocks
       (Benefits, Testimonials, Categories, Blog, Brands, Inner Pages) inherit
       the active Layan preset with zero white/grey seam gaps. */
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
    '--color-primary-d': customAccent ?? tokens.accentDark,
    '--color-primary-l': accentLight,
    '--color-primary-reverse': onAccent,
  };

  const classNames = [
    `layan-preset-${preset}`,
    tokens.isLight ? 'layan-tone-light' : 'layan-tone-dark',
    `layan-radius-${radiusMode}`,
    `layan-btn-primary-${btnPrimaryStyle}`,
    `layan-btn-secondary-${btnSecondaryStyle}`,
    `layan-btn-hover-${btnHoverEffect}`,
  ].join(' ');

  return {
    preset,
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
