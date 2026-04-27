# 3D Orbit Assembly Animation

A scroll-triggered 3D service assembly animation built with **Three.js** (WebGL) + **GSAP ScrollTrigger**.

---

## Project Structure

```
3d-orbit-animation/
├── index.html          # Main page (3 sections)
├── css/
│   └── style.css       # All styles + responsive + reduced-motion
└── js/
    ├── services.js     # ← EDIT THIS to change your services
    ├── scene.js        # Three.js scene, camera, lights, meshes
    ├── animation.js    # GSAP timeline + ScrollTrigger phases
    └── main.js         # Init, reduced-motion, resize handling
```

---

## Quick Start

### Option A — Open directly in browser
Just open `index.html` in any modern browser. No build step required.

> ⚠️ Some browsers block ES modules from `file://`. If nothing loads, use Option B.

### Option B — Local dev server (recommended)

**Using Node.js / npx:**
```bash
cd 3d-orbit-animation
npx serve .
# Open http://localhost:3000
```

**Using Python:**
```bash
cd 3d-orbit-animation
python3 -m http.server 8080
# Open http://localhost:8080
```

**Using VS Code:**
Install the _Live Server_ extension, right-click `index.html` → Open with Live Server.

---

## Customising Your Services

Open `js/services.js` and edit the `SERVICES` array:

```js
{
  id:        'webdev',             // unique identifier (no spaces)
  name:      'Web Dev',           // label shown on card
  icon:      '🖥️',               // emoji icon
  color:     0x6366f1,            // Three.js mesh color (hex)
  cssColor:  'rgba(99,102,241,0.18)',  // card background
  cssBorder: 'rgba(99,102,241,0.4)',   // card border
  textColor: '#a5b4fc',               // label text color
},
```

Add or remove objects in the array — the animation automatically adapts to any number of services.

---

## Libraries Used (CDN — no install needed)

| Library | Version | Purpose |
|---------|---------|---------|
| [Three.js](https://threejs.org) | r128 | WebGL 3D rendering, meshes, lighting |
| [GSAP](https://greensock.com/gsap) | 3.12.2 | Animation timeline & easing |
| [GSAP ScrollTrigger](https://greensock.com/scrolltrigger) | 3.12.2 | Scroll-linked animation scrubbing |

All loaded from `cdnjs.cloudflare.com` — no npm install required.

---

## Installing into an Existing Website

1. Copy the `css/` and `js/` folders into your project.
2. Add the three `<section>` blocks from `index.html` wherever you want the animation.
3. Add the `<link>` and `<script>` tags from the `<head>` / bottom of `index.html`.
4. Done.

### If using a framework (React / Vue / Next.js)

Load Three.js and GSAP via npm instead of CDN:

```bash
npm install three gsap
```

Then import in your component:

```js
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
```

Replace the `window.SceneManager` and `window.AnimController` globals with proper module exports.

---

## Animation Phases

| Phase | Scroll position | What happens |
|-------|----------------|--------------|
| **Scatter** | 0 – 30% | 8 service cards fade in at random 3D positions with depth |
| **Orbit** | 30 – 65% | Cards converge into a tilted elliptical orbit around the hub |
| **Assemble** | 65 – 100% | Cards snap into a flat ring, hub glows, CTA section reveals |

---

## Accessibility

- If the user has **prefers-reduced-motion** enabled, the animation is skipped and the assembled view is shown immediately.
- All service labels are real HTML text (screen-reader friendly).
- Phase indicator dots are visible landmarks.

---

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge).
Requires WebGL support (available on 97%+ of devices as of 2024).
