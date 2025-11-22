# ⚡ Quick Reference Guide

## 🚀 Commands

```powershell
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🎮 Game Controls

| Game | Desktop | Mobile |
|------|---------|--------|
| Snake | Arrow Keys / WASD | Touch Buttons |
| Flappy Bird | Space / Click | Tap Screen |
| Reflex Test | Click | Tap |
| Memory Match | Click Cards | Tap Cards |
| 2048 | Arrow Keys / WASD | Swipe / Buttons |

## 📁 Important Files

| File | Purpose |
|------|---------|
| `src/App.jsx` | Main app & routing |
| `src/pages/Home.jsx` | Game selection page |
| `src/store/useStore.js` | Global state |
| `src/utils/sounds.js` | Sound effects |
| `tailwind.config.js` | Theme colors |

## 🎨 Neon Colors

```css
pink: #ff00ff
blue: #00ffff
green: #00ff00
purple: #9d00ff
orange: #ff6600
```

## 🔊 Sound Manager

```javascript
import soundManager from './utils/sounds';

soundManager.init();      // Initialize (call once)
soundManager.click();     // Button click
soundManager.jump();      // Jump sound
soundManager.collect();   // Collect item
soundManager.match();     // Match found
soundManager.error();     // Wrong move
soundManager.gameOver();  // Game over
soundManager.success();   // Victory
```

## 💾 Storage Utils

```javascript
import { saveToStorage, loadFromStorage } from './utils/storage';

saveToStorage('key', value);
const data = loadFromStorage('key', defaultValue);
```

## 🎯 Zustand Store

```javascript
import useStore from './store/useStore';

const { 
  isDarkMode, 
  toggleTheme,
  isSoundEnabled, 
  toggleSound,
  highScores, 
  updateHighScore 
} = useStore();
```

## 🐛 Common Issues & Fixes

### Port already in use
Change port in `vite.config.js`:
```javascript
server: { port: 3001 }
```

### Dependencies won't install
```powershell
npm cache clean --force
Remove-Item -Recurse node_modules
npm install
```

### Tailwind not working
```powershell
# Restart dev server
Ctrl+C
npm run dev
```

## 📊 File Locations

```
Games:           src/games/[GameName]/
Components:      src/components/
Pages:           src/pages/
Utils:           src/utils/
State:           src/store/
Styles:          src/index.css
Config:          Root directory
```

## 🎮 Adding a New Game

1. Create folder: `src/games/NewGame/`
2. Create component: `NewGame.jsx`
3. Add to `GamePage.jsx` imports
4. Add to `gameComponents` object
5. Add to `gameInfo` object
6. Add card to `Home.jsx` games array

## 🎨 Customizing Theme

Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      neon: {
        pink: '#your-color',
        // Add more colors
      }
    }
  }
}
```

## 📱 Viewport Breakpoints

```css
sm:  640px   /* Mobile landscape */
md:  768px   /* Tablet */
lg:  1024px  /* Desktop */
xl:  1280px  /* Large desktop */
2xl: 1536px  /* Extra large */
```

## ⌨️ Useful VS Code Shortcuts

- `Ctrl+P` - Quick file open
- `Ctrl+Shift+F` - Search in all files
- `Ctrl+/` - Comment/uncomment
- `Alt+Shift+F` - Format document
- `F12` - Go to definition

## 🌐 Browser DevTools

- `F12` - Open DevTools
- `Ctrl+Shift+I` - Inspect element
- `Ctrl+Shift+C` - Select element
- `Ctrl+Shift+J` - Console
- `Ctrl+R` - Reload

## 📦 Project Structure Quick View

```
mini game/
├── src/
│   ├── components/    ← Reusable UI
│   ├── pages/         ← Route pages
│   ├── games/         ← Game logic
│   ├── store/         ← Global state
│   ├── utils/         ← Helpers
│   └── App.jsx        ← Main app
├── public/            ← Static assets
├── index.html         ← Entry HTML
└── package.json       ← Dependencies
```

## 🔗 Quick Links

- [React Docs](https://react.dev/)
- [Vite Docs](https://vitejs.dev/)
- [Tailwind Docs](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [Zustand](https://zustand-demo.pmnd.rs/)

## 💡 Tips

1. Always run `npm install` first
2. Keep dev server running while coding
3. Check browser console for errors
4. Use React DevTools for debugging
5. Test on mobile devices/emulator
6. Clear localStorage if needed: `localStorage.clear()`

---

**Need more help?** Check:
- `README.md` - Full documentation
- `SETUP_GUIDE.md` - Detailed setup
- `PROJECT_SUMMARY.md` - Complete overview
