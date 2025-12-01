import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import './App.css'
import { fragmentShader } from './shaders/fragmentShader'
import { vertexShader } from './shaders/vertexShader'

// Color palette: pink, orange, yellow, red, magenta, white
const FLOWER_COLORS = [
  new THREE.Vector3(1.0, 0.75, 0.8),   // pink
  new THREE.Vector3(1.0, 0.65, 0.0),   // orange
  new THREE.Vector3(1.0, 1.0, 0.0),    // yellow
  new THREE.Vector3(1.0, 0.0, 0.0),    // red
  new THREE.Vector3(1.0, 0.0, 1.0),    // magenta
  new THREE.Vector3(1.0, 1.0, 1.0),    // white
]

function App() {
  const canvasRef = useRef(null)
  const rendererRef = useRef(null)
  const sceneShaderRef = useRef(null)
  const sceneBasicRef = useRef(null)
  const cameraRef = useRef(null)
  const clockRef = useRef(null)
  const renderTargetsRef = useRef(null)
  const shaderMaterialRef = useRef(null)
  const basicMaterialRef = useRef(null)
  const animationFrameRef = useRef(null)

  const [pointer, setPointer] = useState({
    x: 0.66,
    y: 0.3,
    clicked: true,
    vanishCanvas: false,
  })

  const pointerRef = useRef(pointer)
  const [isTouchScreen, setIsTouchScreen] = useState(false)
  const colorIndexRef = useRef(0)
  const [showText, setShowText] = useState(false)

  // Keep ref in sync with state
  useEffect(() => {
    pointerRef.current = pointer
  }, [pointer])

  useEffect(() => {
    const canvasEl = canvasRef.current
    if (!canvasEl) return

    // Initialize Three.js
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      alpha: true,
    })
    renderer.setClearColor(0x000000, 0) // Transparent black
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    rendererRef.current = renderer

    const sceneShader = new THREE.Scene()
    const sceneBasic = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10)
    const clock = new THREE.Clock()

    sceneShaderRef.current = sceneShader
    sceneBasicRef.current = sceneBasic
    cameraRef.current = camera
    clockRef.current = clock

    const renderTargets = [
      new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
      }),
      new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
      }),
    ]
    renderTargetsRef.current = renderTargets

    // Create materials and planes
    const shaderMaterial = new THREE.ShaderMaterial({
      uniforms: {
        u_stop_time: { type: 'f', value: 0 },
        u_stop_randomizer: {
          type: 'v2',
          value: new THREE.Vector2(Math.random(), Math.random()),
        },
        u_cursor: { type: 'v2', value: new THREE.Vector2(pointer.x, pointer.y) },
        u_ratio: { type: 'f', value: window.innerWidth / window.innerHeight },
        u_texture: { type: 't', value: null },
        u_clean: { type: 'f', value: 1 },
        u_flower_color: { type: 'v3', value: new THREE.Vector3(1.0, 0.75, 0.8) }, // pink default
      },
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
    })

    const basicMaterial = new THREE.MeshBasicMaterial()
    const planeGeometry = new THREE.PlaneGeometry(2, 2)
    const planeBasic = new THREE.Mesh(planeGeometry, basicMaterial)
    const planeShader = new THREE.Mesh(planeGeometry, shaderMaterial)

    sceneBasic.add(planeBasic)
    sceneShader.add(planeShader)

    shaderMaterialRef.current = shaderMaterial
    basicMaterialRef.current = basicMaterial

    // Create initial flowers to fill the screen (except middle)
    // Generate positions in a grid pattern with some randomness
    const gridCols = 10
    const gridRows = 8
    const initialFlowerPositions = []
    
    // Middle area to avoid (center 30% of screen)
    const middleMin = 0.35
    const middleMax = 0.65
    
    for (let row = 0; row < gridRows; row++) {
      for (let col = 0; col < gridCols; col++) {
        // Create grid positions with some randomness for natural look
        const baseX = (col + 0.5) / gridCols
        const baseY = (row + 0.5) / gridRows
        const randomOffsetX = (Math.random() - 0.5) * 0.12 // ±6% random offset
        const randomOffsetY = (Math.random() - 0.5) * 0.12
        
        const finalX = Math.max(0.05, Math.min(0.95, baseX + randomOffsetX))
        const finalY = Math.max(0.05, Math.min(0.95, baseY + randomOffsetY))
        
        // Skip positions in the middle area
        if (!(finalX >= middleMin && finalX <= middleMax && finalY >= middleMin && finalY <= middleMax)) {
          initialFlowerPositions.push({
            x: finalX,
            y: finalY,
          })
        }
      }
    }

    // Sort positions from bottom to top (by y coordinate, descending - higher y is bottom)
    // Then by x coordinate for left to right within each row
    initialFlowerPositions.sort((a, b) => {
      // First sort by y (descending - bottom first)
      if (Math.abs(b.y - a.y) > 0.05) {
        return b.y - a.y // Higher y (bottom) comes first
      }
      // If y is similar, sort by x (left to right)
      return a.x - b.x
    })

    // Create a queue to process flowers one at a time
    const flowerQueue = initialFlowerPositions.map((pos, index) => ({
      pos,
      colorIndex: index % FLOWER_COLORS.length,
    }))

    // Process flowers one at a time with proper delay
    let currentFlowerIndex = 0
    function processNextFlower() {
      if (currentFlowerIndex < flowerQueue.length) {
        const flower = flowerQueue[currentFlowerIndex]
        colorIndexRef.current = flower.colorIndex
        pointerRef.current = {
          x: flower.pos.x,
          y: flower.pos.y,
          clicked: true,
          vanishCanvas: false,
        }
        setPointer({
          x: flower.pos.x,
          y: flower.pos.y,
          clicked: true,
          vanishCanvas: false,
        })
        currentFlowerIndex++
        // Wait longer between flowers to ensure each is processed (500ms)
        setTimeout(processNextFlower, 500)
      }
    }

    // Start processing after a short delay
    setTimeout(processNextFlower, 500)
    
    // Show text after 3 seconds
    setTimeout(() => {
      setShowText(true)
    }, 10000)

    // Render loop
    function render() {
      if (!shaderMaterialRef.current || !clockRef.current) return

      const shaderMaterial = shaderMaterialRef.current
      const clock = clockRef.current
      const renderTargets = renderTargetsRef.current
      const currentPointer = pointerRef.current

      shaderMaterial.uniforms.u_clean.value = currentPointer.vanishCanvas ? 0 : 1
      shaderMaterial.uniforms.u_texture.value = renderTargets[0].texture

      if (currentPointer.clicked) {
        shaderMaterial.uniforms.u_cursor.value = new THREE.Vector2(
          currentPointer.x,
          1 - currentPointer.y
        )
        shaderMaterial.uniforms.u_stop_randomizer.value = new THREE.Vector2(
          Math.random(),
          Math.random()
        )
        shaderMaterial.uniforms.u_stop_time.value = 0
        // Update flower color based on current color index
        shaderMaterial.uniforms.u_flower_color.value = FLOWER_COLORS[colorIndexRef.current].clone()
        // Update ref immediately so we don't miss the click
        pointerRef.current = { ...currentPointer, clicked: false }
        setPointer(prev => ({ ...prev, clicked: false }))
      }
      shaderMaterial.uniforms.u_stop_time.value += clock.getDelta()

      renderer.setRenderTarget(renderTargets[1])
      renderer.render(sceneShaderRef.current, cameraRef.current)
      basicMaterialRef.current.map = renderTargets[1].texture
      renderer.setRenderTarget(null)
      renderer.render(sceneBasicRef.current, cameraRef.current)

      let tmp = renderTargets[0]
      renderTargets[0] = renderTargets[1]
      renderTargets[1] = tmp

      animationFrameRef.current = requestAnimationFrame(render)
    }

    render()

    // Handle resize
    function updateSize() {
      if (!shaderMaterialRef.current || !rendererRef.current) return
      shaderMaterialRef.current.uniforms.u_ratio.value =
        window.innerWidth / window.innerHeight
      rendererRef.current.setSize(window.innerWidth, window.innerHeight)
      
      // Update render targets
      renderTargets[0].setSize(window.innerWidth, window.innerHeight)
      renderTargets[1].setSize(window.innerWidth, window.innerHeight)
    }

    const handleResize = () => {
      updateSize()
      setPointer(prev => ({ ...prev, vanishCanvas: true }))
      setTimeout(() => {
        setPointer(prev => ({ ...prev, vanishCanvas: false }))
      }, 50)
    }

    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      renderer.dispose()
      renderTargets[0].dispose()
      renderTargets[1].dispose()
      shaderMaterial.dispose()
      basicMaterial.dispose()
      planeGeometry.dispose()
    }
  }, [])

  // Handle pointer clicks
  useEffect(() => {
    const handleClick = (e) => {
      // Don't create flower if clicking on the clean button
      if (e.target.classList.contains('clean-btn')) {
        return
      }
      
      if (!isTouchScreen) {
        const x = e.clientX / window.innerWidth
        const y = e.clientY / window.innerHeight
        // Cycle through colors before setting pointer
        colorIndexRef.current = (colorIndexRef.current + 1) % FLOWER_COLORS.length
        setPointer({
          x: x,
          y: y,
          clicked: true,
          vanishCanvas: false,
        })
      }
    }

    const handleTouchStart = (e) => {
      // Don't create flower if touching the clean button
      if (e.target.classList.contains('clean-btn')) {
        return
      }
      
      setIsTouchScreen(true)
      const touch = e.targetTouches[0]
      const x = touch.clientX / window.innerWidth
      const y = touch.clientY / window.innerHeight
      // Cycle through colors before setting pointer
      colorIndexRef.current = (colorIndexRef.current + 1) % FLOWER_COLORS.length
      setPointer({
        x: x,
        y: y,
        clicked: true,
        vanishCanvas: false,
      })
    }

    // Use capture phase to ensure we catch events
    window.addEventListener('click', handleClick, true)
    window.addEventListener('touchstart', handleTouchStart, true)

    return () => {
      window.removeEventListener('click', handleClick, true)
      window.removeEventListener('touchstart', handleTouchStart, true)
    }
  }, [isTouchScreen])

  const handleCleanCanvas = (e) => {
    e.stopPropagation() // Prevent click from propagating
    setPointer((prev) => ({ ...prev, vanishCanvas: true }))
    setTimeout(() => {
      setPointer((prev) => ({ ...prev, vanishCanvas: false }))
    }, 50)
  }

  return (
    <div className="container">
      <canvas ref={canvasRef} id="canvas"></canvas>
      <div className="clean-btn" onClick={handleCleanCanvas}>
        clean the screen
      </div>
      {showText && <div className="for-you-text">Senin İçin</div>}
    </div>
  )
}

export default App

