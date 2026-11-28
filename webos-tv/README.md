# COLONY PLAYER — LG webOS TV

This is the first TV-specific webOS build of COLONY PLAYER. It is a packaged web app (not an Android APK) and is kept on the `webos-tv` branch so it does not replace the website or Android project.

## Implemented in this first build
- LG webOS app metadata and 1920x1080 TV layout.
- Black/gold COLONY PLAYER branding.
- First-run device activation screen with a persistent locally generated device address and six-digit device key, copy controls, website link, and reload.
- Device registration and login against the existing Cloudflare Pages API.
- 7-day trial / annual entitlement check through the existing API.
- Loads the device's M3U playlist through the authenticated `/api/playlists/:id/content` endpoint.
- Home screen with LIVE TV, MOVIES, SERIES and FAVORITES, HISTORY, UPDATE, DEVICE, LOGOUT.
- Search, group filtering, favorites and viewing history saved on the TV.
- HTML5 video playback using the TV's native media stack.
- Directional remote navigation, OK/Enter and Back handling.

## Current limitations
- This first pass supports M3U/M3U8 playlist text. Xtream login conversion is not yet implemented in the webOS app.
- Playback is dependent on the TV model's supported container, codec, audio format and stream protocol. LG's platform supports HLS on TV devices, but individual streams still need testing on the target TV.
- This source has not yet been packaged or run in an LG simulator/physical TV. The IPK must be built with LG's webOS TV tooling and then tested.

## Build on Windows 11
1. Install Visual Studio Code.
2. Install the official **webOS Studio** extension by LG.
3. Run **webOS: Install Global Packages** from the VS Code Command Palette.
4. Install the webOS TV Simulator from the webOS Studio Package Manager.
5. Open this repository and choose the `webos-tv` folder as the app project.
6. The repository workflow validates `app.js` and `appinfo.json`, then packages the app as an `.ipk` on each push to `webos-tv`. You can also use **webOS TV: Package** (or `ares-package`) locally.
7. Run the app on the Simulator from webOS Studio.

Official LG references:
- https://webostv.developer.lge.com/develop/references/appinfo-json
- https://webostv.developer.lge.com/develop/tools/webos-studio-dev-guide
- https://webostv.developer.lge.com/develop/specifications/streaming-protocol-drm
