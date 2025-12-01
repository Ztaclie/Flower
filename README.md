# FlowerV2 🌸

An interactive web application that creates beautiful animated flowers on a canvas. Click anywhere on the screen to watch flowers grow with procedurally generated stems, petals, and colors.

## Features

- **Interactive Flower Generation**: Click or touch anywhere on the screen to add a new flower
- **Animated Growth**: Flowers grow organically with animated stems and petals
- **Procedural Generation**: Each flower has unique characteristics:
  - Random number of petals
  - Varied colors (purple/pink flowers with green stems)
  - Different sizes and angles
  - Natural variations using noise functions
- **Persistent Canvas**: Flowers remain on screen until cleared
- **Clean Button**: Clear the entire canvas with one click
- **Responsive Design**: Works on both desktop and mobile devices
- **Touch Support**: Fully functional on touchscreen devices

## Technology Stack

- **Three.js** (v0.133.1) - WebGL rendering library
- **GLSL Shaders** - Custom fragment and vertex shaders for flower rendering
- **Vanilla JavaScript** (ES6 modules) - No build step required
- **HTML5 Canvas** - WebGL rendering surface

## Getting Started

### Prerequisites

- A modern web browser with WebGL support
- A local web server (for development)

### Installation

1. Clone or download this repository
2. Serve the files using a local web server. You can use:

   **Python 3:**
   ```bash
   python -m http.server 8000
   ```

   **Node.js (with http-server):**
   ```bash
   npx http-server
   ```

   **VS Code Live Server:**
   - Install the "Live Server" extension
   - Right-click on `index.html` and select "Open with Live Server"

3. Open your browser and navigate to `http://localhost:8000` (or the port your server uses)

### Usage

1. **Add Flowers**: Click anywhere on the screen to place a flower at that location
2. **Watch Growth**: Flowers will automatically animate and grow from the click point
3. **Clear Canvas**: Click the "clean the screen" button in the bottom-left corner to remove all flowers

## Project Structure

```
FlowerV2/
├── index.html      # Main HTML file with shader code
├── main.js         # Three.js setup and interaction logic
├── main.css        # Styling and layout
└── README.md       # This file
```

## How It Works

The application uses a dual-pass rendering technique:

1. **Render Targets**: Two WebGL render targets are used to maintain the canvas state between frames
2. **Shader Material**: Custom GLSL shaders handle the flower rendering:
   - **Fragment Shader**: Generates flower shapes, stems, and colors using mathematical functions
   - **Vertex Shader**: Simple pass-through shader for full-screen quad rendering
3. **Animation Loop**: The render loop updates time-based uniforms to animate flower growth
4. **Interaction**: Mouse/touch events update cursor position and trigger new flower generation

### Key Shader Features

- **Noise Functions**: Simplex noise for natural stem variations
- **Polar Coordinates**: Used to create petal shapes with rotational symmetry
- **Smooth Interpolation**: Smoothstep functions for organic growth animations
- **Layering**: Multiple flower layers (back and front petals) for depth

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Any modern browser with WebGL 1.0 support

## License

This project is open source and available for personal and educational use.

## Credits

Built with Three.js and custom GLSL shaders for procedural flower generation.

