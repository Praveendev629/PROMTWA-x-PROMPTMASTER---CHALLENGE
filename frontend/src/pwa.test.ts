import { describe, expect, it } from 'vitest';
import manifestRaw from '../public/manifest.webmanifest?raw';
import swRaw from '../public/sw.js?raw';

describe('PWA configuration', () => {
  it('provides a valid manifest and service worker using logo icons', () => {
    const manifest = JSON.parse(manifestRaw) as {
      name: string;
      short_name: string;
      start_url: string;
      display: string;
      theme_color: string;
      background_color: string;
      icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
    };

    expect(manifest.short_name).toBe('LexForge');
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('/');
    expect(manifest.theme_color).toBe('#0a0a0c');
    expect(manifest.background_color).toBe('#0a0a0c');
    expect(manifest.icons.map((i) => i.src)).toEqual([
      '/pwa-192x192.png',
      '/pwa-512x512.png',
      '/pwa-maskable-512x512.png',
    ]);
    expect(swRaw).toContain("'/api/'");
    expect(swRaw).toContain('lexforge-pwa-v1');
  });
});
