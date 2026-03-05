# Red-Black Tree Explainer

An interactive visualizer for Red-Black Tree insertions and deletions, built to help students understand balancing algorithms.

## Overview

The core feature of this visualizer is its step-by-step engine. Instead of instantly updating the tree state, insertions and deletions generate a sequence of frames. These frames are rendered with specific visual annotations to indicate algorithm behavior:

- **Red halos:** Rule violations (e.g., double red, black depth mismatch).
- **Curved arrows:** Impending left or right rotations.
- **Paint buckets:** Node recoloring.
- **Floating badges:** Node identification (e.g., "Uncle", "Target").

Operations are paused at each logical step, allowing users to trace the algorithm against standard textbook cases.

## Tech Stack

- React (TypeScript)
- Vite
- Framer Motion (for SVG layout transitions)
- Tailwind CSS

## Running Locally

```bash
cd rb-tree-explainer
npm install
npm run dev
```

## Deployment

This application is entirely static and requires no backend. It can be hosted on any static site provider (Vercel, Netlify, GitHub Pages).

Ensure the build command is set to `npm run build` and the output directory is `dist`.

----

*Made with help from Gemini CLI.*