import { describe, expect, it } from 'vitest';
import {
  LAYAN_OPTIONAL_ACCENTS,
  LAYAN_STYLES,
  contrastOnHex,
  hexToRgbString,
  isLegacyRoseGold,
  normalizePreset,
  resolveLayanTheme,
} from '../../app/lib/layanTheme';

describe('layanTheme official 3-style design system', () => {
  it('defaults to LAYAN NOIR with sharp 0px radius and solid primary button', () => {
    const resolved = resolveLayanTheme();
    expect(resolved.style).toBe('layan-noir');
    expect(resolved.preset).toBe('layan-noir');
    expect(resolved.radiusMode).toBe('sharp');
    expect(resolved.btnPrimaryStyle).toBe('solid');
    expect(resolved.classNames).toContain('layan-style-noir');
    expect(resolved.classNames).toContain('layan-radius-sharp');
    expect((resolved.cssVars as Record<string, string>)['--layan-bg']).toBe('#0c0b0a');
    expect((resolved.cssVars as Record<string, string>)['--layan-accent']).toBe('#d4af37');
    expect((resolved.cssVars as Record<string, string>)['--layan-radius']).toBe('0px');
    expect(resolved.extraGoogleFontsUrl).toBeNull();
  });

  it('supports all three official styles (LAYAN NOIR, LAYAN IVORY, LAYAN EMERALD)', () => {
    const noir = resolveLayanTheme({ layan_color_preset: [{ value: 'layan-noir' }] });
    const ivory = resolveLayanTheme({ layan_color_preset: [{ value: 'layan-ivory' }] });
    const emerald = resolveLayanTheme({ layan_color_preset: [{ value: 'layan-emerald' }] });

    expect(noir.style).toBe('layan-noir');
    expect(noir.presetTokens.isLight).toBe(false);
    expect(noir.classNames).toContain('layan-style-noir');

    expect(ivory.style).toBe('layan-ivory');
    expect(ivory.presetTokens.isLight).toBe(true);
    expect(ivory.classNames).toContain('layan-style-ivory');
    expect(ivory.classNames).toContain('layan-tone-light');
    expect((ivory.cssVars as Record<string, string>)['--layan-bg']).toBe(
      LAYAN_STYLES['layan-ivory'].bg
    );

    expect(emerald.style).toBe('layan-emerald');
    expect(emerald.presetTokens.isLight).toBe(false);
    expect(emerald.classNames).toContain('layan-style-emerald');
    expect((emerald.cssVars as Record<string, string>)['--layan-bg']).toBe(
      LAYAN_STYLES['layan-emerald'].bg
    );
  });

  it('safely migrates legacy saved preset values without breaking stores', () => {
    expect(normalizePreset('dark-gold')).toBe('layan-noir');
    expect(normalizePreset('ivory-gold')).toBe('layan-ivory');
    expect(normalizePreset('emerald-gold')).toBe('layan-emerald');
    expect(normalizePreset('rose-gold')).toBe('layan-noir');
    expect(normalizePreset('charcoal-rose')).toBe('layan-noir');
    expect(normalizePreset('unknown-legacy-value')).toBe('layan-noir');

    expect(isLegacyRoseGold('rose-gold')).toBe(true);
    expect(isLegacyRoseGold('charcoal-rose')).toBe(true);

    // Legacy rose-gold stores migrate to LAYAN NOIR while preserving Rose Gold accent
    const migratedRose = resolveLayanTheme({ layan_color_preset: 'rose-gold' });
    expect(migratedRose.style).toBe('layan-noir');
    expect((migratedRose.cssVars as Record<string, string>)['--layan-accent']).toBe(
      LAYAN_OPTIONAL_ACCENTS['rose-gold'].accent
    );
  });

  it('preserves independent per-style customizations and supports resetting a style to defaults', () => {
    const sharedSettings = {
      noir_custom_accent: '#c09040',
      noir_custom_bg: '#090909',
      ivory_custom_accent: '#9a7420',
      emerald_custom_accent: '#e0c050',
    };

    const noir = resolveLayanTheme({ ...sharedSettings, layan_color_preset: 'layan-noir' });
    expect((noir.cssVars as Record<string, string>)['--layan-accent']).toBe('#c09040');
    expect((noir.cssVars as Record<string, string>)['--layan-bg']).toBe('#090909');

    // Switching to IVORY applies IVORY's own override without losing NOIR's
    const ivory = resolveLayanTheme({ ...sharedSettings, layan_color_preset: 'layan-ivory' });
    expect((ivory.cssVars as Record<string, string>)['--layan-accent']).toBe('#9a7420');
    expect((ivory.cssVars as Record<string, string>)['--layan-bg']).toBe(
      LAYAN_STYLES['layan-ivory'].bg
    );

    // Resetting NOIR restores pure default NOIR tokens
    const noirReset = resolveLayanTheme({
      ...sharedSettings,
      layan_color_preset: 'layan-noir',
      noir_reset_defaults: true,
    });
    expect((noirReset.cssVars as Record<string, string>)['--layan-accent']).toBe('#d4af37');
    expect((noirReset.cssVars as Record<string, string>)['--layan-bg']).toBe('#0c0b0a');
  });

  it('supports Rose Gold as an optional accent in Advanced Customization alongside fonts, radius, and buttons', () => {
    const withRose = resolveLayanTheme({
      layan_color_preset: 'layan-noir',
      layan_accent_choice: 'rose-gold',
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

    const vars = withRose.cssVars as Record<string, string>;
    expect(vars['--layan-accent']).toBe('#d698a0');
    expect(vars['--layan-accent-rgb']).toBe(hexToRgbString('#d698a0'));
    expect(vars['--layan-on-accent']).toBe(contrastOnHex('#d698a0'));
    expect(vars['--layan-radius']).toBe('8px');
    expect(vars['--layan-btn-radius']).toBe('9999px');
    expect(vars['--layan-heading-weight']).toBe('600');
    expect(withRose.classNames).toContain('layan-radius-soft');
    expect(withRose.classNames).toContain('layan-btn-primary-glass');
    expect(withRose.classNames).toContain('layan-btn-secondary-ghost');
    expect(withRose.classNames).toContain('layan-btn-hover-glow');
    expect(withRose.extraGoogleFontsUrl).toContain('Playfair+Display');
    expect(withRose.extraGoogleFontsUrl).toContain('Tajawal');
    expect(withRose.extraGoogleFontsUrl).toContain('Montserrat');
  });

  it('bridges Salla surface & page RGB tokens cleanly for every official style', () => {
    const styles = ['layan-noir', 'layan-ivory', 'layan-emerald'] as const;
    const seenPages = new Set<string>();

    for (const style of styles) {
      const resolved = resolveLayanTheme({ layan_color_preset: style });
      const vars = resolved.cssVars as Record<string, string>;
      expect(vars['--theme-page']).toMatch(/^\d+ \d+ \d+$/);
      expect(vars['--theme-surface']).toMatch(/^\d+ \d+ \d+$/);
      expect(vars['--layan-bg-rgb']).toMatch(/^\d+, \d+, \d+$/);
      expect(vars['--layan-surface-rgb']).toMatch(/^\d+, \d+, \d+$/);
      expect(vars['--layan-text-rgb']).toMatch(/^\d+, \d+, \d+$/);
      expect(vars['--color-primary']).toBe(LAYAN_STYLES[style].accent);
      seenPages.add(vars['--theme-page']);
    }

    expect(seenPages.size).toBe(3);
  });
});
