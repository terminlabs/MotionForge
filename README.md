# MotionForge

**A lightweight, browser-based 3D character animation studio powered by Three.js.**

MotionForge is an open-source playground for previewing procedural character motion, importing animated GLB/GLTF characters, and recording animation previews directly from the browser.

![MotionForge](https://placehold.co/1200x650/101522/a995ff?text=MotionForge+3D+Animation+Studio)

## Features

- Interactive 3D viewport with orbit, pan and zoom controls.
- Procedural animation presets: idle, walk, run, jump and dance.
- Adjustable animation intensity, playback speed and duration.
- Import GLB/GLTF models. Existing glTF animation clips can be previewed.
- Record the viewport to a WebM video using the browser's MediaRecorder API.
- Responsive dark interface; no API keys or backend required.

## Requirements

- Node.js 18.0 or newer (Node.js 20+ recommended).
- npm (included with Node.js).
- A modern browser with WebGL support. Video export requires MediaRecorder support.

## Run locally

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/motionforge.git
cd motionforge

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

The optimized static site is generated in `dist/`. Deploy that directory to GitHub Pages, Netlify, Vercel, or any static hosting provider.

## Using MotionForge

1. Open the app and choose an animation from the left panel.
2. Use the play/pause button and speed selector to control playback.
3. Scrub the timeline by clicking or dragging in the timeline lane (timeline scrubbing is planned; the current timeline is a playback progress display).
4. Change duration and motion intensity in the Properties panel.
5. Choose **Import 3D model** to load a `.glb` or `.gltf` file. Rigged models with embedded glTF animation clips can play those clips.
6. Choose **Export video** to record the viewport for the selected duration. The browser downloads a `.webm` file.

### Model import notes

- GLB is the easiest format because it packages model data and textures in one file.
- GLTF files may reference external textures or binary files. Keep those assets available at their referenced paths; for a portable upload, use GLB.
- Imported models are displayed as provided. The built-in procedural presets animate the included sample mannequin; imported characters use their embedded animation clips when present.

## Current limitations

MotionForge 1.0 is a front-end prototype, not an AI motion-generation system. Procedural presets animate the built-in mannequin. Imported models can play animation clips already included in their glTF file; automatic skeleton retargeting and text-to-motion generation are not implemented yet. WebM recording support depends on the browser and may vary by platform.

## Roadmap

- [ ] Timeline scrubbing and editable keyframes.
- [ ] Export animation data to GLTF/GLB.
- [ ] Skeleton mapping and animation retargeting.
- [ ] More procedural motion presets and blend controls.
- [ ] Text-to-motion integration through optional local or hosted models.
- [ ] Project save/load format.

## Tech stack

- [Three.js](https://threejs.org/) — 3D rendering.
- [Vite](https://vite.dev/) — development server and build tooling.
- Vanilla JavaScript, HTML and CSS — application UI.

## Contributing

Contributions are welcome! Please open an issue to discuss larger changes before submitting a pull request. For pull requests:

1. Fork the repository.
2. Create a focused feature branch.
3. Run `npm run build` and verify the app in a browser.
4. Submit a pull request with a clear description and screenshots for UI changes.

## License

MotionForge is released under the [MIT License](LICENSE).
