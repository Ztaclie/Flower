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

- **React** (v18.2.0) - UI library and component framework
- **Vite** - Fast build tool and development server
- **Three.js** (v0.133.1) - WebGL rendering library
- **GLSL Shaders** - Custom fragment and vertex shaders for flower rendering
- **HTML5 Canvas** - WebGL rendering surface

## Getting Started

### Prerequisites

- **Node.js** (v16 or higher) and **npm** (or **yarn**)
- A modern web browser with WebGL support

### Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to the URL shown in the terminal (typically `http://localhost:5173`)

### Building for Production

To create a production build:
```bash
npm run build
```

The built files will be in the `dist` directory. To preview the production build:
```bash
npm run preview
```

### Usage

1. **Add Flowers**: Click anywhere on the screen to place a flower at that location
2. **Watch Growth**: Flowers will automatically animate and grow from the click point
3. **Clear Canvas**: Click the "clean the screen" button in the bottom-left corner to remove all flowers

## Project Structure

```
FlowerV2/
├── src/
│   ├── App.jsx              # Main React component with Three.js setup
│   ├── App.css              # Component styles
│   ├── main.jsx             # React entry point
│   └── shaders/
│       ├── fragmentShader.js  # GLSL fragment shader
│       └── vertexShader.js    # GLSL vertex shader
├── index.html               # HTML entry point
├── package.json             # Dependencies and scripts
├── vite.config.js          # Vite configuration
└── README.md               # This file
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

