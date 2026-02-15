# Training Timer PWA Implementation Plan

## Project Structure

```
training-timer/
├── index.html          # Main HTML with all UI
├── manifest.json       # PWA manifest
├── sw.js              # Service worker for offline
├── css/
│   └── styles.css     # All styles + animations
├── js/
│   ├── app.js         # Main app controller
│   ├── timer.js       # Timer logic
│   ├── audio.js       # Web Audio API synthesized sounds
│   └── storage.js     # LocalStorage for history
├── icons/
│   ├── icon-192.svg   # Simple timer icon
│   └── icon-512.svg
└── deno.json          # Deno Deploy config
```

## File Details

### index.html
- Viewport meta for mobile
- Theme color meta tags
- PWA manifest link
- Main container with:
  - Header: app title + theme toggle + history button
  - Mode selector (4 preset buttons)
  - Custom mode inputs (shown when selected)
  - Large timer display with circular progress
  - Phase indicator (WORK/RELAX)
  - Set counter
  - Control buttons (Start/Pause/Stop)
  - Settings panel (animation toggle)
  - Slide-out history panel (right side)

### styles.css
- CSS custom properties for theming (Terminator/Brutalist style: Black/Red high contrast)
- Monospace/Industrial typography
- Dark mode by default (Black background, Red text/accents)
- Circular progress ring animation with "glitch" or "scanline" aesthetic
- Pulsing animation during work phase
- Smooth CSS transitions for all state changes
- Slide-out panel animation
- Responsive design (mobile-first)
- Focus Mode: Classes to hide header/presets when running
- Long-press animation for Stop button (background fill)

### app.js
- Mode selection handling
- Timer state management
- UI updates (Focus Mode toggling)
- Theme switching
- History panel toggle
- Animation toggle
- Long-press handler for Stop button

### timer.js
- Timer engine with requestAnimationFrame
- Phase management (work/relax)
- Set counting
- Initial 5-second delay before first set
- 5-second countdown at end of set
- Pause/resume functionality

### audio.js
- Web Audio API context
- Beep generator function
- 5-beep countdown sequence
- Volume control

### storage.js
- LocalStorage wrapper
- Save completed sessions
- Retrieve last 5 sessions
- Delete old entries

### manifest.json
- App name, short name
- Icons (192x192, 512x512)
- Display: standalone
- Theme colors
- Orientation: portrait

### sw.js
- Cache static assets
- Offline fallback

## Key Features

### Animations (all toggleable):
1. Circular progress ring around timer (SVG + CSS)
2. Pulse effect on timer during work phase
3. Smooth color transitions between work/relax
4. Button press scale effects
5. Panel slide animations
6. Number change transitions

### Wake Lock
- Request screen wake lock when timer starts
- Release on stop/pause

### Sounds
- Three beep countdown (start of set)
- Three beep countdown (end of set)
- Different tones for work vs relax transitions

### History Panel (slide-out from right)
- List of last 5 sessions
- Show: date, mode name, total duration, sets completed
- One-tap "Repeat" button
- Clear history option

## Deno Deploy Setup

### deno.json
```json
{
  "deploy": {
    "project": "training-timer",
    "include": ["./**/*"],
    "exclude": []
  }
}
```

### Deployment command
```bash
deno deploy --prod
```

## Mode Presets

1. **Custom**: User inputs work seconds + relax seconds
2. **5×60/60**: 5 sets, 60s work, 60s relax
3. **5×60/30**: 5 sets, 60s work, 30s relax
4. **5×30/10**: 5 sets, 30s work, 10s relax

## State Machine

```
IDLE → RUNNING (start)
RUNNING → PAUSED (pause)
PAUSED → RUNNING (resume)
RUNNING/PAUSED → IDLE (stop)
```

## Technical Specifications

- **Sounds**: Synthesized using Web Audio API (no external audio files)
- **Animations**: CSS animations + SVG, all toggleable
- **Icons**: Simple SVG icons for PWA
- **Vibration**: Not included (user preference)
- **History**: Slide-out panel from right side
- **Storage**: LocalStorage (last 5 sessions)
- **Wake Lock**: Screen wake lock API to prevent sleep
- **Offline**: Service worker for offline functionality
- **Themes**: Black (dark) and white (light) themes

## PWA Requirements

- HTTPS served
- Manifest.json present
- Service worker registered
- Responsive design
- Icons in multiple sizes
- Works offline
