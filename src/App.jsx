import { useEffect, useRef, useState } from 'react'
import './App.css'

// Color palette: pink, orange, yellow, red, magenta, white
const FLOWER_COLORS = [
  { r: 255, g: 192, b: 203 },   // pink
  { r: 255, g: 165, b: 0 },     // orange
  { r: 255, g: 255, b: 0 },     // yellow
  { r: 255, g: 0, b: 0 },       // red
  { r: 255, g: 0, b: 255 },     // magenta
  { r: 255, g: 255, b: 255 },   // white
]

class Flower {
  constructor(x, y, color, randomSeed) {
    this.x = x
    this.y = y
    this.color = color
    this.startTime = Date.now()
    this.age = 0
    this.randomSeed = randomSeed
    this.petalCount = 4 + Math.floor(randomSeed * 3) // 4-6 petals
    this.size = 15 + randomSeed * 25 // 15-40px
    this.angle = (randomSeed - 0.5) * 0.3 // slight tilt
    this.stemLength = 60 + randomSeed * 40
  }

  update() {
    this.age = (Date.now() - this.startTime) / 1000 // age in seconds
  }

  draw(ctx, width, height) {
    const pixelX = this.x * width
    const pixelY = this.y * height
    const stemBaseY = height // Start from bottom of screen
    const actualStemLength = height - pixelY // Distance from bottom to flower

    // Draw stem first (grows from bottom upward)
    const stemProgress = Math.min(this.age / 0.3, 1) // stem grows in 0.3s
    if (stemProgress > 0) {
      ctx.save()
      ctx.strokeStyle = `rgb(${20 + this.randomSeed * 150}, ${150 + this.randomSeed * 50}, ${50 + this.randomSeed * 50})`
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      
      // Calculate current stem end position (grows from bottom up)
      const currentStemLength = actualStemLength * stemProgress
      const stemEndY = stemBaseY - currentStemLength
      
      // Create natural curved stem with multiple control points
      // Use random seed for consistent but varied curves
      const curveAmount = (this.randomSeed - 0.5) * 40 // -20 to +20 pixels
      const curveDirection = Math.sin(this.randomSeed * Math.PI * 2) // Random direction
      
      // Create a more organic curve using bezier curve with two control points
      ctx.beginPath()
      ctx.moveTo(pixelX, stemBaseY)
      
      // First control point (lower third) - slight curve
      const control1X = pixelX + curveDirection * curveAmount * 0.3
      const control1Y = stemBaseY - currentStemLength * 0.33
      
      // Second control point (upper third) - more curve toward flower
      const control2X = pixelX + curveDirection * curveAmount * 0.7
      const control2Y = stemBaseY - currentStemLength * 0.67
      
      // End point at flower position
      ctx.bezierCurveTo(control1X, control1Y, control2X, control2Y, pixelX, stemEndY)
      ctx.stroke()
      ctx.restore()
    }

    // Draw flower head (appears after stem)
    const flowerProgress = Math.max(0, Math.min((this.age - 0.25) / 0.5, 1)) // flower blooms 0.25-0.75s
    if (flowerProgress > 0) {
      ctx.save()
      ctx.translate(pixelX, pixelY)
      ctx.rotate(this.angle)

      // Draw petals
      const petalSize = this.size * (0.3 + flowerProgress * 0.7) // grow from 30% to 100%
      
      for (let i = 0; i < this.petalCount; i++) {
        const angle = (i / this.petalCount) * Math.PI * 2
        ctx.save()
        ctx.rotate(angle)
        
        // Draw petal as ellipse
        ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${0.7 + flowerProgress * 0.3})`
        ctx.beginPath()
        ctx.ellipse(0, -petalSize * 0.3, petalSize * 0.4, petalSize * 0.6, 0, 0, Math.PI * 2)
        ctx.fill()
        
        // Petal outline
        ctx.strokeStyle = `rgba(${this.color.r * 0.8}, ${this.color.g * 0.8}, ${this.color.b * 0.8}, 0.5)`
        ctx.lineWidth = 1
        ctx.stroke()
        
        ctx.restore()
      }

      // Draw center
      ctx.fillStyle = `rgba(255, 200, 0, ${0.5 + flowerProgress * 0.5})`
      ctx.beginPath()
      ctx.arc(0, 0, petalSize * 0.15, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }
  }

  isComplete() {
    return this.age > 1.0 // flower fully grown after 1 second
  }
}

function App() {
  const canvasRef = useRef(null)
  const ctxRef = useRef(null)
  const flowersRef = useRef([])
  const animationFrameRef = useRef(null)
  const startTimeRef = useRef(Date.now())

  const [isTouchScreen, setIsTouchScreen] = useState(false)
  const colorIndexRef = useRef(0)
  const [showText, setShowText] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    ctxRef.current = ctx

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()

    // Create initial flowers to fill the screen (except middle)
    const gridCols = 10
    const gridRows = 8
    const initialFlowerPositions = []
    
    // Middle area to avoid (center 30% of screen)
    const middleMin = 0.35
    const middleMax = 0.65
    
    for (let row = 0; row < gridRows; row++) {
      for (let col = 0; col < gridCols; col++) {
        const baseX = (col + 0.5) / gridCols
        const baseY = (row + 0.5) / gridRows
        const randomOffsetX = (Math.random() - 0.5) * 0.12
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

    // Sort positions from bottom to top
    initialFlowerPositions.sort((a, b) => {
      if (Math.abs(b.y - a.y) > 0.05) {
        return b.y - a.y
      }
      return a.x - b.x
    })

    // Create initial flowers with delay
    let currentFlowerIndex = 0
    function processNextFlower() {
      if (currentFlowerIndex < initialFlowerPositions.length) {
        const pos = initialFlowerPositions[currentFlowerIndex]
        const colorIndex = currentFlowerIndex % FLOWER_COLORS.length
        const randomSeed = Math.random()
        
        flowersRef.current.push(
          new Flower(pos.x, pos.y, FLOWER_COLORS[colorIndex], randomSeed)
        )
        
        currentFlowerIndex++
        setTimeout(processNextFlower, 500)
      }
    }

    setTimeout(processNextFlower, 500)

    // Show text after 10 seconds
    setTimeout(() => {
      setShowText(true)
    }, 10000)

    // Animation loop
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update and draw all flowers
      flowersRef.current.forEach(flower => {
        flower.update()
        flower.draw(ctx, canvas.width, canvas.height)
      })

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    // Handle resize
    const handleResize = () => {
      resizeCanvas()
      // Clear and redraw
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  // Handle pointer clicks
  useEffect(() => {
    const handleClick = (e) => {
      if (e.target.classList.contains('clean-btn')) {
        return
      }
      
      if (!isTouchScreen && ctxRef.current) {
        const x = e.clientX / window.innerWidth
        const y = e.clientY / window.innerHeight
        colorIndexRef.current = (colorIndexRef.current + 1) % FLOWER_COLORS.length
        
        flowersRef.current.push(
          new Flower(x, y, FLOWER_COLORS[colorIndexRef.current], Math.random())
        )
      }
    }

    const handleTouchStart = (e) => {
      if (e.target.classList.contains('clean-btn')) {
        return
      }
      
      setIsTouchScreen(true)
      const touch = e.targetTouches[0]
      const x = touch.clientX / window.innerWidth
      const y = touch.clientY / window.innerHeight
      colorIndexRef.current = (colorIndexRef.current + 1) % FLOWER_COLORS.length
      
      if (ctxRef.current) {
        flowersRef.current.push(
          new Flower(x, y, FLOWER_COLORS[colorIndexRef.current], Math.random())
        )
      }
    }

    window.addEventListener('click', handleClick, true)
    window.addEventListener('touchstart', handleTouchStart, true)

    return () => {
      window.removeEventListener('click', handleClick, true)
      window.removeEventListener('touchstart', handleTouchStart, true)
    }
  }, [isTouchScreen])

  const handleCleanCanvas = (e) => {
    e.stopPropagation()
    flowersRef.current = []
    if (ctxRef.current && canvasRef.current) {
      ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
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
