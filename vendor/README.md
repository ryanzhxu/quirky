# vendor/

Locally saved third-party code and assets. **Never find/replace or sweep this folder** —
its contents are minified upstream builds, not our source.

Currently here:

- **`globe.gl.min.js`** — the 3D globe on Great Circle. Bundles three.js, whose
  `OrbitControls` internals contain the literal string `orbit` as *functional*
  control-type keys and warning text. A brand-rename sweep that touches them breaks the
  globe **silently** (it only fails when someone drags it).
- **`earth-dark.jpg`, `earth-topology.png`** — that globe's textures.

Everything else in the network still needs no runtime dependency: share-card PNGs are
drawn directly on `<canvas>` (`common/share.js`), silhouettes and charts use the native
canvas API, and Pulse's sound is synthesized with Web Audio.

The one *remote* dependency is Glow-Up Studio's MediaPipe FaceLandmarker model, which
loads from its official CDN at run time because the archive is large and Google updates
it. Everything else works fully offline.

If you add a library, save its minified file here and reference it with a relative path,
so the site keeps working offline and on `file://`.
