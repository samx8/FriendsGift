// src/player/swRegister.js — registro del service worker (V2-PWA) con guard de protocolo.
// file:// NO soporta SW (MDN register(): TypeError si scheme ≠ http/https) — el regalo por doble click
// corre SIN SW y SIN errores de consola. PWA solo bajo https o localhost/127.0.0.1.
import { registerSW } from 'virtual:pwa-register';

const esServible = location.protocol === 'https:' ||
  location.hostname === 'localhost' ||
  location.hostname === '127.0.0.1';

if (esServible) registerSW({ immediate: true });
