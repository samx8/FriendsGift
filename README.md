# 🎸 FriendsGift

Regalo de Navidad: página web con estética punk 2000s inspirada en Persona 5 — sliders navegables, música de Spotify y tableros de grafiti/notas. Todo vanilla JS + Vite, sin backend.

## 🎁 Abrir el regalo

- **Doble click** en `dist/index.html` (un solo archivo, funciona sin internet)
- **PWA**: servida por localhost/https se instala como app: `npx serve dist`

## 🔧 Desarrollo

```bash
npm install
npm run dev        # localhost:5173 con hot reload
npm run build      # build singlefile + sync de tracks para shuffle
npm run validate   # build + suite de 48 checks
```

## ✏️ Personalizar

- **Playlist default**: `src/config.js` línea 6 (URL de Spotify, debe ser pública)
- **Fotos + captions**: `DEFAULT_PHOTOS` en `src/config.js`
- **Shuffle**: el build sincroniza los primeros 100 tracks de la playlist desde su página de embed
- Playlist extra: se agregan desde el slider de la playlist y quedan guardadas en el navegador

Instrucciones completas para el receptor: `dist/LEEME.md` · Historial y docs del proyecto: `.planning/`
