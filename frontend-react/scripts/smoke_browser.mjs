import { chromium } from 'playwright';

const base = 'http://127.0.0.1:8123';
const cases = [
  { path: '/', selector: '.stage', label: 'portada principal' },
  { path: '/radio', selector: '.stage', label: 'alias radio' },
  { path: '/#playlists', selector: '#playlists', label: 'playlists históricas' },
  { path: '/#mymusic', selector: '#mymusic', label: 'panel de artista' },
  { path: '/#cartelera', selector: '#cartelera', label: 'cartelera' },
  { path: '/allmusic', selector: '.stage', label: 'alias legacy' },
];

const browser = await chromium.launch({ headless: true });
const failures = [];
try {
  for (const entry of cases) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.url().includes('/assets/') && response.status() >= 400) {
        errors.push(`asset ${response.status()}: ${response.url()}`);
      }
    });
    try {
      const response = await page.goto(base + entry.path, { waitUntil: 'load', timeout: 20000 });
      await page.locator(entry.selector).waitFor({ state: 'visible', timeout: 15000 });
      await page.waitForTimeout(300);
      const fallback = await page.locator('#allmusic-boot').count();
      const boundary = await page.getByText('La cabina tuvo un problema al abrirse').count();
      const layout = await page.locator('.sidebar').count();
      if (fallback || boundary || !layout) {
        errors.push(`Fallback ${fallback}, error boundary ${boundary}, sidebar ${layout}`);
      }
      if (entry.path === '/') {
        const like = page.locator('.stage__like-button');
        await like.waitFor({ state: 'visible', timeout: 10000 });
        const nextToMode = await like.evaluate((button) =>
          button.closest('.stage__controls') !== null &&
          button.previousElementSibling?.classList.contains('stage__mode-label')
        );
        if (!nextToMode) errors.push('El like debe quedar junto a MODO en los controles del reproductor');
        const rightOffset = await like.evaluate((button) => {
          const controls = button.closest('.stage__controls');
          return parseFloat(getComputedStyle(button).marginInlineStart) / controls.clientWidth;
        });
        if (rightOffset < 0.19) errors.push('El like debe conservar un desplazamiento horizontal cercano al 20%');
        if (await like.getAttribute('aria-pressed') !== 'false') {
          errors.push('El like del reproductor debe iniciar apagado');
        }
        await like.click();
        await page.waitForFunction(() =>
          document.querySelector('.stage__like-button')?.textContent.includes('5')
        );
        if (await like.getAttribute('aria-pressed') !== 'true') {
          errors.push('El like no se activó en la canción sonando');
        }
        await page.locator('.stage__controls .control--search').click();
        await page.locator('#personal-track-query').fill('prueba');
        await page.locator('.personal-search__form button[type="submit"]').click();
        await page.locator('.personal-search__result').first().waitFor({ state: 'visible', timeout: 10000 });
        await page.locator('.personal-search__result').first().click();
        await page.waitForFunction(
          () => document.querySelector('audio')?.currentSrc.includes('/stream/abcdefghijk?fast=1'),
          null,
          { timeout: 10000 }
        );
        const mediaSrc = await page.locator('audio').evaluate((node) => node.currentSrc);
        if (mediaSrc.includes('youtube.com/watch')) {
          errors.push('El reproductor recibió la página de YouTube en lugar del stream local');
        }
      }
      if (response.status() !== 200) errors.push(`HTTP status ${response.status()}`);
      if (entry.path === '/allmusic' && !page.url().includes('/allmusic/')) {
        errors.push('No redirect to canonical /allmusic/');
      }
      if (errors.length) throw new Error(errors.join(' | '));
      console.log(`PASS ${entry.label}: ${page.url()}`);
    } catch (error) {
      failures.push({ label: entry.label, error: error.message, jsErrors: errors });
      console.error(`FAIL ${entry.label}: ${error.message}`);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
if (failures.length) {
  console.error('AllMusic browser smoke failures:', JSON.stringify(failures, null, 2));
  process.exit(1);
}
