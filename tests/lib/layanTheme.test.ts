import { describe, expect, it } from 'vitest';
import {
  LAYAN_PRESETS,
  contrastOnHex,
  hexToRgbString,
  normalizePreset,
  resolveLayanTheme,
} from '../../app/lib/layanTheme';

describe('layanTheme design system', () => {
  it('defaults to dark-gold with sharp 0px radius and solid primary button', () => {
    const resolved = resolveLayanTheme();
    expect(resolved.preset).toBe('dark-gold');
    expect(resolved.radiusMode).toBe('sharp');
    expect(resolved.btnPrimaryStyle).toBe('solid');
    expect(resolved.classNames).toContain('layan-preset-dark-gold');
    expect(resolved.classNames).toContain('layan-radius-sharp');
    expect((resolved.cssVars as Record<string, string>)['--layan-accent']).toBe('#d4af37');
    expect((resolved.cssVars as Record<string, string>)['--layan-radius']).toBe('0px');
    expect(resolved.extraGoogleFontsUrl).toBeNull();
  });

  it('supports all four luxury presets including ivory-gold light tone and legacy charcoal-rose alias', () => {
    expect(normalizePreset('emerald-gold')).toBe('emerald-gold');
    expect(normalizePreset('rose-gold')).toBe('rose-gold');
    expect(normalizePreset('charcoal-rose')).toBe('rose-gold');
    expect(normalizePreset('ivory-gold')).toBe('ivory-gold');

    const ivory = resolveLayanTheme({ layan_color_preset: [{ value: 'ivory-gold' }] });
    expect(ivory.presetTokens.isLight).toBe(true);
    expect(ivory.classNames).toContain('layan-preset-ivory-gold');
    expect(ivory.classNames).toContain('layan-tone-light');
    expect((ivory.cssVars as Record<string, string>)['--layan-bg']).toBe(
      LAYAN_PRESETS['ivory-gold'].bg
    );
  });

  it('applies custom accent, background, surface, text, border, fonts, soft radius, and button styles', () => {
    const resolved = resolveLayanTheme({
      layan_color_preset: 'dark-gold',
      layan_custom_accent: '#22aa88',
      layan_custom_bg: '#101010',
      layan_custom_surface: '#191919',
      layan_custom_text: '#fafafa',
      layan_custom_border: '#333333',
      layan_font_heading: 'Playfair Display',
      layan_font_arabic: 'Tajawal',
      layan_font_latin: 'Montserrat',
      layan_font_heading_weight: '600',
      layan_border_radius: 'soft',
      layan_btn_primary_style: 'glass',
      layan_btn_secondary_style: 'ghost',
      layan_btn_shape: 'pill',
      layan_btn_hover_effect: 'glow',
    });

    const vars = resolved.cssVars as Record<string, string>;
    expect(vars['--layan-accent']).toBe('#22aa88');
    expect(vars['--layan-accent-rgb']).toBe(hexToRgbString('#22aa88'));
    expect(vars['--layan-on-accent']).toBe(contrastOnHex('#22aa88'));
    expect(vars['--layan-bg']).toBe('#101010');
    expect(vars['--layan-surface']).toBe('#191919');
    expect(vars['--layan-text']).toBe('#fafafa');
    expect(vars['--layan-border']).toBe('#333333');
    expect(vars['--layan-radius']).toBe('8px');
    expect(vars['--layan-btn-radius']).toBe('9999px');
    expect(vars['--layan-heading-weight']).toBe('600');
    expect(resolved.classNames).toContain('layan-radius-soft');
    expect(resolved.classNames).toContain('layan-btn-primary-glass');
    expect(resolved.classNames).toContain('layan-btn-secondary-ghost');
    expect(resolved.classNames).toContain('layan-btn-hover-glow');
    expect(resolved.extraGoogleFontsUrl).toContain('Playfair+Display');
    expect(resolved.extraGoogleFontsUrl).toContain('Tajawal');
    expect(resolved.extraGoogleFontsUrl).toContain('Montserrat');
  });

  it('bridges Salla surface & page RGB tokens cleanly for every preset so no white seams appear', () => {
    const presets = ['dark-gold', 'emerald-gold', 'rose-gold', 'ivory-gold'] as const;
    const seenPages = new Set<string>();

    for (const preset of presets) {
      const resolved = resolveLayanTheme({ layan_color_preset: preset });
      const vars = resolved.cssVars as Record<string, string>;
      expect(vars['--theme-page']).toMatch(/^\d+ \d+ \d+$/);
      expect(vars['--theme-surface']).toMatch(/^\d+ \d+ \d+$/);
      expect(vars['--layan-bg-rgb']).toMatch(/^\d+, \d+, \d+$/);
      expect(vars['--layan-surface-rgb']).toMatch(/^\d+, \d+, \d+$/);
      expect(vars['--layan-text-rgb']).toMatch(/^\d+, \d+, \d+$/);
      expect(vars['--color-primary']).toBe(LAYAN_PRESETS[preset].accent);
      seenPages.add(vars['--theme-page']);
    }

    // All four presets have distinct page backgrounds
    expect(seenPages.size).toBe(4);
  });
});
