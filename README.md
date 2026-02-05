# Vite + React Counter Remix

Playful, feature-rich counter built on the Vite + React template. Includes step control, limits, randomize, and undo/redo history with a bold UI refresh.

## Features
- Increment/decrement by a configurable step (1–10)
- Min/max limits with clamping and button disable at bounds
- Set value input with validation
- Randomize within bounds (or a fallback range)
- Undo/redo history (last 8 displayed)

## Getting started
```bash
npm install
npm run dev
```

## Project structure
- `src/App.jsx` — main app logic and UI
- `src/App.css` — component styling and layout
- `src/index.css` — global theme, fonts, and background

## Notes
- The UI uses Google Fonts via CSS `@import` in `src/index.css`.
- Animations respect `prefers-reduced-motion`.

## Scripts
- `npm run dev` — start the dev server
- `npm run build` — build for production
- `npm run preview` — preview the production build

## Credits
Built on the Vite + React template.
