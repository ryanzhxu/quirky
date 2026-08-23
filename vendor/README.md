# vendor/

This folder is reserved for locally saved third-party libraries.

It is empty on purpose. Orbit needs no third-party runtime code:

- Share-card PNGs are drawn directly on `<canvas>` (see `common/share.js`),
  so `html2canvas` is not required.
- Charts, silhouettes, and the arcade all use the native canvas API.
- Sound in Pulse is synthesized with the Web Audio API (no audio files).

The single external dependency in the whole network is the MediaPipe
FaceLandmarker model for Glow-Up Studio. It loads from its official CDN at
run time because the model archive is large and updates on Google's side.
That one feature needs internet. Everything else works fully offline.

If you add a library later, save its minified file here and reference it with
a relative path so the site keeps working offline and on `file://`.
