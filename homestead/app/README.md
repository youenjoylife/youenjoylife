# Homestead Gate as an app

Everything starts from one build: `python3 build.py --app` (run in `homestead/`) writes `app/www/`. That folder is the whole game, with fonts and music bundled, and works offline.

## 1. Installable web app (free, no store)

Put `app/www/` on any https web host (Netlify Drop, Cloudflare Pages, GitHub Pages, your own site). Then:
- **iPhone/iPad:** open the address in Safari, tap Share, then *Add to Home Screen*.
- **Android:** open it in Chrome and tap *Install app*.
- **Mac/PC:** open it in Chrome or Edge and click the install icon in the address bar.

It opens full screen with its own icon, and after the first visit it plays with no connection (the `sw.js` service worker caches everything, music included).

## 2. Android (Google Play)

Needs Android Studio (free) and, to publish, a Google Play developer account (one-time $25).

```
cd homestead/app
npm install
npm run android      # builds www, syncs it into android/, opens Android Studio
```
In Android Studio: *Run* to try it on a phone, or *Build > Generate Signed App Bundle* for Play. `npm run apk` builds a debug .apk you can sideload directly.

## 3. iPhone and iPad (App Store)

Needs a Mac with Xcode (free) and, to publish, an Apple Developer account ($99/year).

```
cd homestead/app
npm install
npm run ios          # builds www, syncs it into ios/, opens Xcode
```
In Xcode: pick your team under *Signing*, then *Run* on your phone, or *Product > Archive* to upload to App Store Connect.

## Notes
- App id: `com.youenjoylife.homesteadgate`. Change it in `capacitor.config.json` before the first store upload if you'd like a different one; it can't change afterwards.
- Saves, settings and past years live on the device.
- Icons and launch screens were made from the land painting (`../icon-1024.png`). Re-run the icon step in the main README if you change it.
- After changing the game, `npm run sync` copies the new build into both apps.
