# COLONY PLAYER — Samsung Tizen TV working copy

This folder is a separate Samsung Tizen working copy. The original LG webOS source remains unchanged in `webos-tv/` on the `webos-tv` branch.

## Source preservation
The initial files were copied byte-for-byte from `webos-tv/` into this folder. Platform-specific changes are made only here.

## Tizen-specific changes so far
- Uses the separate `colony_tizen_` localStorage namespace so saved device identity, favorites, and history do not collide with a webOS installation.
- On Tizen, prefers the TV's native HTML5 HLS playback path rather than selecting hls.js/MSE first.
- Reports media element errors as Tizen media errors.

## Current status
- This is a development copy, not yet a verified Samsung TV release.
- The Tizen Studio project still needs these web assets copied into its project root, while preserving the Tizen Studio-generated `config.xml` and the active certificate profile.
- Remote navigation and BACK handling need to be tested in the Samsung TV emulator and on a physical TV.
- HLS playback must be tested with authorized user-provided streams; supported codecs and stream formats vary by TV model.
- The home screen still needs to be aligned to the user's approved COLONY PLAYER reference image before release.
- Build and sign the final package as a `.wgt` using the user's Tizen certificate profile.

## Important
Do not edit or replace files in `webos-tv/` when working on Samsung Tizen. Keep all Samsung-specific changes under `tizen-tv/`.
