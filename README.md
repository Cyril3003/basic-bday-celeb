# 🎉 Happy Birthday Celebration Website

A lightweight, interactive birthday celebration web app built with vanilla HTML, CSS, and JavaScript. Enter anyone's name to launch a personalized celebration complete with confetti, poppable floating balloons, an interactive birthday cake, and a synthesized *"Happy Birthday"* melody.

## ✨ Features

- **Personalized Greeting**: Takes a name input and displays a custom *"Happy Birthday, [Name]!"* message with rotating birthday wishes.
- **Confetti Cannons**: Smooth HTML5 `<canvas>` confetti bursts on launch, candle blow-out, and on-demand via the **More Confetti** button.
- **Poppable Floating Balloons**: Animated balloons drift across the screen and burst into mini confetti when clicked or tapped.
- **Interactive Birthday Cake**: Custom SVG cake with flickering candle flames—tap the cake or click **Blow Out Candles** to extinguish them with a smoke animation (or relight them anytime).
- **Built-in Birthday Song**: Plays *"Happy Birthday to You"* using the browser's Web Audio API—no external audio files required.
- **Shareable Celebration Links**: Automatically updates the URL with `?name=...` and includes a **Copy Link** button so you can send someone a direct link to their celebration.
- **Zero Dependencies**: Pure static site—runs directly in any modern browser without a build step or backend.

## 📁 Project Structure

```text
birthday-celebration/
├── index.html   # Page markup and interactive SVG birthday cake
├── styles.css   # Festive styling, responsive layout, and CSS animations
├── script.js    # Confetti engine, balloon spawner, audio synth, and UI logic
└── README.md    # Project documentation
```

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/birthday-celebration.git
   cd birthday-celebration
   ```

2. **Open the app**
   - Double-click `index.html` to open it in your browser, **or**
   - Serve it locally with any static server (e.g., VS Code Live Server or `python -m http.server`).

3. **Share a direct celebration link**
   Append `?name=Alex` to the URL (or use the in-app **Copy Link** button) to open straight into the celebration screen for that name.

## 🎨 Customization

- **Birthday Wishes**: Edit the `WISHES` array in `script.js` to add or customize greeting messages.
- **Color Palette**: Update the CSS custom properties (`--bg-1`, `--bg-2`, `--bg-3`, `--accent`, `--secondary`) at the top of `styles.css` and the `COLORS` array in `script.js`.

## 🛠️ Built With

- HTML5 (Canvas & inline SVG)
- CSS3 (Custom properties, Grid/Flexbox, Keyframe animations)
- Vanilla JavaScript (Web Audio API, History API, Clipboard API)

## 📄 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).
