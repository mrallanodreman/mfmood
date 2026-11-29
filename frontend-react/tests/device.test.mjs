import test from 'node:test';
import assert from 'node:assert/strict';
import { detectDevice } from '../src/lib/device.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ANDROID_PHONE = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const ANDROID_TABLET = 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const DESKTOP = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

test('iPhone y Android móvil usan la vista de teléfono', () => {
  assert.equal(detectDevice({ userAgent: IPHONE }), 'phone');
  assert.equal(detectDevice({ userAgent: ANDROID_PHONE }), 'phone');
});

test('iPad y Android tablet usan la vista de tableta aunque digan Mobile', () => {
  assert.equal(detectDevice({ userAgent: IPAD }), 'tablet');
  assert.equal(detectDevice({ userAgent: ANDROID_TABLET }), 'tablet');
});

test('iPadOS con user agent de escritorio se detecta por multitouch', () => {
  assert.equal(detectDevice({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
    maxTouchPoints: 5,
    width: 1366,
  }), 'tablet');
});

test('el ancho no convierte un escritorio en teléfono sin señal táctil', () => {
  assert.equal(detectDevice({ userAgent: DESKTOP, width: 390 }), 'desktop');
  assert.equal(detectDevice({ userAgent: DESKTOP, width: 1440 }), 'desktop');
});

test('un navegador desconocido con señal móvil usa una vista táctil', () => {
  assert.equal(detectDevice({ userAgent: 'Opera Mini', width: 360, maxTouchPoints: 1 }), 'phone');
  assert.equal(detectDevice({ userAgent: 'Generic Browser', width: 900, maxTouchPoints: 2 }), 'tablet');
});
