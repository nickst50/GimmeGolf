# GimmeGolf

A mobile-first golf league app built with React.

## Stack
- React (single JSX file, no router needed for prototype)
- Fonts: DM Sans, DM Mono, Bebas Neue, Playfair Display (Google Fonts)
- No external component libraries — pure CSS-in-JS

## Getting Started

### Option A — Vite (recommended, fastest)
```bash
npm create vite@latest gimmegolf -- --template react
cd gimmegolf
npm install
```
Then replace `src/App.jsx` with `GimmeGolf.jsx` and update `src/main.jsx`:
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import GimmeGolf from './GimmeGolf'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GimmeGolf />
  </React.StrictMode>
)
```
Then:
```bash
npm run dev
```

### Option B — Create React App
```bash
npx create-react-app gimmegolf
cd gimmegolf
npm start
```
Replace `src/App.js` with `GimmeGolf.jsx` and update `src/index.js` to import `GimmeGolf`.

## Viewing on Mobile (during dev)
Vite exposes your local network automatically. Run:
```bash
npm run dev -- --host
```
Then open the network URL (e.g. `http://192.168.x.x:5173`) on your phone.

## Next Steps
- [ ] Add Supabase for backend (auth, live scores, handicap history)
- [ ] Wire up real-time score sync
- [ ] Enable skins UI (data model already built)
- [ ] Add course management screen
- [ ] Phone number login for on-course use
