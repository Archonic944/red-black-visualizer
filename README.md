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

# License (GNU GPL v3)

Red Black Visualizer - An interactive visualizer of the Red Black Tree,
meant to teach DSA students.
Copyright (C) 2026 Archonic

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
