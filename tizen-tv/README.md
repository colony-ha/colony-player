# COLONY PLAYER — Samsung Tizen TV

This folder contains the Samsung Tizen TV web application. It is separate from the LG webOS app under `webos-tv/`; do not copy Tizen files over the webOS project.

## Included app features

- 1920×1080 black-and-gold TV interface.
- Device activation using a locally generated persistent device address and six-digit key.
- Registration, login, subscription checks, and playlist retrieval through the existing COLONY PLAYER Cloudflare Pages API.
- M3U playlist parsing, channel groups, search, favorites, and viewing history.
- Native Samsung Tizen HTML5 video/HLS playback path.
- TV remote navigation and Back handling.
- Package target: Samsung Tizen Web Application (`.wgt`).

## Tizen Studio project setup

1. Create or open a **TV-samsung Web Application** project in Tizen Studio.
2. Keep the Tizen Studio-generated `config.xml` and the active Samsung certificate profile.
3. Copy the contents of this folder into the project root, but do not replace `config.xml` with another platform's manifest.
4. Confirm the Tizen application ID and package values in `config.xml` match the certificate profile.
5. Build and sign the project as a Tizen `.wgt`, then install it on the Samsung TV emulator.

## Important test notes

- The app does not include TV channels or subscription content. Add a playlist you are authorized to use through the COLONY PLAYER website.
- HLS playback depends on the stream's format, codecs, network access, and the selected Tizen TV emulator/device.
- A Tizen Studio JavaScript/CSS validation warning is a static-editor diagnostic; it is not proof that the application failed to build or run. Confirm the actual result from the build output and emulator.
- The Tizen project has not been declared release-ready until the signed `.wgt` installs and its activation, remote navigation, playlist loading, and playback have been tested.
