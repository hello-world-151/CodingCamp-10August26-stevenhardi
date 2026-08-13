# To-Do Life Dashboard

A lightweight, elegant, and fully-featured browser-based personal productivity dashboard. Organize your day with a to-do list, focus timer, quick links, and live clock—all with zero server, no build tools, and complete privacy.

## ✨ Features

### 🕐 Greeting Widget
- Live clock displaying current time (HH:MM) and date
- Contextual greeting based on time of day (Good Morning/Afternoon/Evening)
- Personalized greeting with your name
- Updates every minute

### ⏱️ Focus Timer (Pomodoro)
- 25-minute default timer (adjustable 5–60 minutes)
- Start, stop, and reset controls
- Audio beep + visual notification on completion
- Accurate countdown with drift correction
- Adjustable duration mid-session for flexibility

### ✓ Task List
- Add, edit, delete, and mark tasks complete
- Duplicate task prevention (case-insensitive)
- Three sort modes: Default, Alphabetical (A–Z), and Completed-Last
- Strikethrough styling for completed tasks
- Persistent storage across sessions

### 🔗 Quick Links
- Save up to 5 favorite website shortcuts
- Quick access with single click
- Opens links in new tabs
- Easy add/remove management

### 🌙 Light/Dark Mode
- Toggle between light and dark themes
- Instant switching with smooth transitions
- No flash on page load
- Preference saved automatically

### 💾 Privacy-First
- All data stored locally in browser localStorage
- Zero server requests for user data
- Works completely offline after first load
- Perfect for private browsing

## 🚀 Getting Started

### Requirements
- Modern web browser (Chrome, Firefox, Edge, Safari)
- No server, no build tools, no dependencies

### Installation
1. Download or clone the repository
2. Open `index.html` directly in your browser
3. That's it! No installation needed.

Alternatively, serve the directory with any HTTP server:
```bash
python -m http.server 8000
# Then open http://localhost:8000
```

## 📁 Project Structure

```
.
├── index.html          # Main HTML file (single entry point)
├── css/
│   └── style.css       # Complete styling with light/dark themes
├── js/
│   └── main.js         # All application logic (8 modules)
└── tests/
    └── index.html      # Test suite with 24 property-based tests
```

## 🏗️ Architecture

### Technology Stack
- **HTML5**: Semantic markup, no inline styles/scripts (except theme init)
- **CSS3**: Custom properties for theming, CSS Grid responsive layout
- **Vanilla JavaScript**: Revealing Module Pattern, zero frameworks

### Module Structure (`js/main.js`)

The application uses the Revealing Module Pattern with 8 self-contained modules:

1. **StorageService** — Safe localStorage wrapper with error handling
2. **Utils** — Pure utility functions (formatting, validation, sorting)
3. **GreetingWidget** — Time, date, greeting, username
4. **FocusTimer** — Pomodoro countdown with audio signal
5. **TaskList** — Task management with sorting and persistence
6. **QuickLinks** — Favorite website shortcuts (max 5)
7. **ThemeToggle** — Light/dark mode switching
8. **App** — Initialization and widget wiring

### Key Design Patterns

- **Closure-based state management**: No global variables, all state encapsulated in module closures
- **Event delegation**: Efficient DOM event handling for dynamic task list
- **Result objects**: StorageService returns `{ok, value?, error?}` instead of throwing
- **Date.now() delta**: Timer uses absolute time to correct setInterval drift
- **Web Audio API**: No external audio files needed for timer beep
- **CSS custom properties**: Instant theme switching without JS style manipulation

## 🧪 Testing

### Run Tests
Open `tests/index.html` in your browser to run the test suite.

### Test Coverage
- **24 Property-Based Tests** — 2,400 total test cases
- **Pure Logic Layer** — All Utils and StorageService functions
- **Formatting** — Time, date, duration formatting
- **Validation** — Username, task, duration, URL, label validation
- **Sorting** — Alphabetical and completed-last sorting
- **Persistence** — Round-trip serialization for all data types
- **Deletion & Mode** — Edit mode, toggle, deletion invariants

### Running Tests Without Internet
All tests are self-contained. The test runner imports fast-check from unpkg CDN, but you can download it locally for offline testing.

## 📱 Responsive Design

The dashboard is fully responsive across all screen sizes:

- **320px–480px** (Mobile): Single-column layout, stacked sections
- **481px–767px** (Tablet): Single-column with better spacing
- **768px–2560px** (Desktop+): Two-column grid layout

All elements remain accessible and functional at every breakpoint.

## 🎨 Theming

The dashboard includes light and dark themes with carefully chosen colors:

### Light Theme
- Primary background: `#f8f7f4` (warm off-white)
- Text: `#1a1a1a` (dark gray)
- Accent: `#6366f1` (indigo)

### Dark Theme
- Primary background: `#1a1a2e` (deep blue-black)
- Text: `#f5f5f5` (light gray)
- Accent: `#818cf8` (light indigo)

Theme preference is saved to localStorage and restored on next visit.

## ⌨️ Keyboard Accessibility

- **Tab navigation**: All interactive controls are keyboard accessible
- **Enter/Space**: Buttons and form submissions
- **Semantic HTML**: Proper use of `<form>`, `<button>`, `<input>`, `<label>` elements
- **ARIA labels**: Descriptive labels for buttons and form fields
- **Focus indicators**: Visible focus outlines for keyboard navigation
- **Confirmation prompts**: Task deletion requires explicit confirmation

## 🔒 Privacy & Security

- **No tracking**: No analytics, no external calls
- **No ads**: Clean, distraction-free experience
- **Local storage only**: All data stays in your browser
- **No account needed**: Works anonymously
- **Offline capable**: Works completely offline after first load

## ⚡ Performance

- **Initial load**: <2 seconds on standard desktop
- **UI response**: <100ms for all interactions
- **localStorage operations**: <50ms each
- **Timer accuracy**: ±100ms over extended sessions (drift corrected)
- **Bundle size**: ~30KB HTML+CSS+JS combined

## 🌐 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 📝 Data Storage

All data is stored in browser localStorage under these keys:

| Key | Type | Owner |
|-----|------|-------|
| `username` | string | GreetingWidget |
| `tasks` | JSON array | TaskList |
| `sortOrder` | string | TaskList |
| `pomodoroDuration` | number (seconds) | FocusTimer |
| `quickLinks` | JSON array | QuickLinks |
| `theme` | string ("light" \| "dark") | ThemeToggle |

### Clearing Data
To reset everything, open browser DevTools (F12) and run:
```javascript
localStorage.clear();
location.reload();
```

Or delete individual keys:
```javascript
localStorage.removeItem('tasks');
localStorage.removeItem('username');
// etc.
```

## 🛠️ Customization

### Change Default Timer Duration
Edit `js/main.js`, line ~374:
```javascript
let pomodoroDuration = 1500; // Change to desired seconds (e.g., 900 for 15 min)
```

### Change Color Scheme
Edit `css/style.css` custom properties (lines ~15–35) for light and dark themes:
```css
--color-accent: #6366f1;           /* Change primary accent color */
--color-bg-primary: #f8f7f4;       /* Change background color */
```

### Add More Quick Links
The Quick Links panel enforces a maximum of 5 links. To change this limit, edit `js/main.js`:
```javascript
const MAX_LINKS = 5; // Change to desired number
```

## 🐛 Troubleshooting

### "Data will not be saved" warning
This appears when localStorage is unavailable (private browsing, storage quota exceeded, or browser restrictions). The app will continue working with in-session data, but changes won't persist after reload.

**Solution**: Use normal browsing mode or increase browser storage quota.

### Timer not accurate
The timer uses Web Audio API and `setInterval`, which can be affected by browser throttling. If you notice drift:
1. Ensure the tab is not minimized or in background
2. Close other heavy applications
3. The timer self-corrects using `Date.now()` delta calculations

### Theme not saving
If dark mode doesn't persist across sessions:
1. Ensure localStorage is enabled (check browser settings)
2. Try clearing cache and reloading
3. Check that you're not in private browsing mode

## 📚 Code Quality

- **Pure functions**: All business logic is side-effect free and testable
- **Modular design**: Clear separation of concerns via module pattern
- **Error handling**: Graceful fallbacks for all storage failures
- **No external dependencies**: Zero npm packages or CDN scripts required for main app
- **Self-documenting**: Code includes JSDoc comments and clear variable names

## 📄 License

This project is open source and available for personal and commercial use. See LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! To improve the dashboard:

1. Test your changes thoroughly using the test suite
2. Ensure all property-based tests pass (2,400+ test cases)
3. Test on multiple browsers and screen sizes
4. Keep code modular and well-documented
5. Maintain backwards compatibility with localStorage format

## 🎯 Roadmap

Potential future enhancements (without frameworks or build tools):

- [ ] Recurring tasks (daily, weekly, monthly)
- [ ] Task categories/tags
- [ ] Pomodoro history and statistics
- [ ] Multiple timer presets
- [ ] Custom color schemes
- [ ] Export/import data as JSON
- [ ] Browser history/undo for task changes
- [ ] Keyboard shortcuts guide

## ❤️ Support

If you find this dashboard useful, please share it with others! Issues and feedback are welcome.

---

**Made with ❤️ using vanilla HTML, CSS, and JavaScript**

No frameworks. No dependencies. Just your productivity. 🚀
