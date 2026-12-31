// Extensible atmosphere effect plugin system for Prayer scene.
// Default fallback plugin: 'flower-rain'.
// Subject-specific plugins (e.g. 'dew' for Guanyin, 'red-envelope' for God of Wealth).

function rand (min, max) {
  return min + Math.random() * (max - min)
}

function pick (list) {
  return list[Math.floor(Math.random() * list.length)]
}

// ---------------------------------------------------------------------------
// Plugin 1: Flower Rain (default fallback)
// ---------------------------------------------------------------------------

const PETAL_PALETTES = [
  {
    front: ['#fff4f0', '#f3a8ab', '#c45163'],
    back: ['#f5dfe0', '#da8992', '#9f3b4d'],
    vein: 'rgba(255, 245, 242, 0.28)'
  },
  {
    front: ['#fff9f1', '#f6c8b6', '#d88289'],
    back: ['#f5e8de', '#dfa79a', '#b6646c'],
    vein: 'rgba(255, 250, 244, 0.26)'
  },
  {
    front: ['#fff8e4', '#edd093', '#c18a4c'],
    back: ['#f4ead1', '#d2b274', '#9e6d36'],
    vein: 'rgba(255, 252, 236, 0.25)'
  }
]

const PETAL_SHAPES = ['rose', 'blossom', 'lotus']

function drawPetalPath (ctx, shape, w, h) {
  ctx.beginPath()
  if (shape === 'blossom') {
    ctx.moveTo(0, h * 0.5)
    ctx.bezierCurveTo(-w * 0.62, h * 0.25, -w * 0.68, -h * 0.28, -w * 0.18, -h * 0.48)
    ctx.quadraticCurveTo(0, -h * 0.34, 0, -h * 0.32)
    ctx.quadraticCurveTo(0, -h * 0.34, w * 0.18, -h * 0.48)
    ctx.bezierCurveTo(w * 0.68, -h * 0.28, w * 0.62, h * 0.25, 0, h * 0.5)
  } else if (shape === 'lotus') {
    ctx.moveTo(0, h * 0.52)
    ctx.bezierCurveTo(-w * 0.56, h * 0.22, -w * 0.48, -h * 0.24, 0, -h * 0.52)
    ctx.bezierCurveTo(w * 0.48, -h * 0.24, w * 0.56, h * 0.22, 0, h * 0.52)
  } else {
    ctx.moveTo(0, h * 0.48)
    ctx.bezierCurveTo(-w * 0.68, h * 0.32, -w * 0.72, -h * 0.28, -w * 0.12, -h * 0.48)
    ctx.quadraticCurveTo(0, -h * 0.52, w * 0.12, -h * 0.48)
    ctx.bezierCurveTo(w * 0.72, -h * 0.28, w * 0.68, h * 0.32, 0, h * 0.48)
  }
  ctx.closePath()
}

const flowerRainPlugin = {
  id: 'flower-rain',
  emitDuration: 1.8,
  maxParticles: 72,
  initialCount: 20,
  initialYSpread: 95,
  spawnInterval: [0.03, 0.07],
  glowColor: 'rgba(225, 171, 135, 0.16)',

  createWindBias () {
    return (Math.random() < 0.75 ? 1 : -1) * rand(8, 18)
  },

  createParticle (width, _height, windBias, initialYOffset) {
    const depth = rand(0.75, 1.45)
    const size = rand(11.5, 18) * depth
    const isTumbler = Math.random() < 0.26
    return {
      x: rand(-0.08 * width, 1.02 * width),
      y: -size * 1.4 - rand(0, 45) - initialYOffset,
      z: depth,
      vx: windBias * 0.6 + rand(-14, 14),
      vy: rand(55, 90) * depth,
      size,
      aspect: rand(1.12, 1.38),
      shape: pick(PETAL_SHAPES),
      palette: pick(PETAL_PALETTES),
      tilt: rand(-0.75, 0.75),
      tiltVel: rand(-1.2, 1.2),
      flutterFreq: rand(2.2, 3.6),
      flutterDamp: rand(0.32, 0.55),
      flip: rand(0, Math.PI * 2),
      flipVel: isTumbler ? rand(1.8, 3.4) * (Math.random() < 0.5 ? 1 : -1) : rand(-0.55, 0.55),
      yaw: rand(0, Math.PI * 2),
      yawVel: rand(-0.9, 0.9),
      isTumbler,
      phase: rand(0, Math.PI * 2),
      gravity: rand(240, 320) * (0.75 + 0.25 * depth),
      dragCoeff: rand(1.9, 2.7),
      opacity: rand(0.76, 0.96) * (0.72 + 0.28 * Math.min(1, depth))
    }
  },

  updateParticle (p, dt, t, _width, height, windBias) {
    const wind =
      windBias +
      13 * Math.sin(0.65 * t + 0.0045 * p.y + p.phase * 0.2) +
      7 * Math.cos(1.05 * t - 0.005 * p.x)

    const cosTilt = Math.cos(p.tilt)
    const sinTilt = Math.sin(p.tilt)
    const areaFactor = 0.32 + 0.68 * Math.abs(cosTilt)

    const ay = p.gravity - p.dragCoeff * p.vy * areaFactor
    p.vy += ay * dt

    const glideTargetVx = sinTilt * cosTilt * 145 * p.z
    p.vx += (wind + glideTargetVx - p.vx) * Math.min(1, 2.6 * dt)

    p.x += p.vx * dt
    p.y += p.vy * dt

    const gustTorque = 2.4 * Math.sin(1.9 * t + p.phase + 0.008 * p.y)
    if (p.isTumbler) {
      p.tilt += p.tiltVel * dt
      p.tiltVel += (gustTorque * 0.4 - 0.25 * p.tiltVel) * dt
    } else {
      const w0 = p.flutterFreq
      const restoring = -(w0 * w0) * Math.sin(p.tilt)
      const damping = -p.flutterDamp * p.tiltVel
      const excitation = 1.6 * Math.sin(w0 * t + p.phase)
      p.tiltVel += (restoring + damping + excitation + gustTorque * 0.5) * dt
      p.tilt += p.tiltVel * dt
    }

    p.flip += p.flipVel * dt
    p.yaw += (p.yawVel + sinTilt * 0.45) * dt

    return p.y < height + p.size * 2.5
  },

  drawParticle (ctx, p, _width, height) {
    let alpha = p.opacity
    if (p.y < 36) {
      alpha *= Math.max(0, Math.min(1, (p.y + p.size) / (36 + p.size)))
    } else if (p.y > height - 80) {
      alpha *= Math.max(0, (height + p.size - p.y) / (80 + p.size))
    }
    if (alpha <= 0.01) return

    const flipCos = Math.cos(p.flip)
    const tiltCos = Math.cos(p.tilt)
    const isBack = flipCos < 0

    const scaleX = Math.max(0.16, Math.abs(flipCos)) * (0.72 + 0.28 * Math.abs(tiltCos))
    const scaleY = 0.42 + 0.58 * Math.abs(Math.cos(p.tilt * 0.85))

    const w = p.size
    const h = p.size * p.aspect

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(p.x, p.y)
    ctx.rotate(p.yaw + p.tilt * 0.45)
    ctx.scale(scaleX, scaleY)

    const stops = isBack ? p.palette.back : p.palette.front
    const grad = ctx.createLinearGradient(0, h * 0.5, 0, -h * 0.5)
    grad.addColorStop(0, stops[0])
    grad.addColorStop(0.42, stops[1])
    grad.addColorStop(1, stops[2])

    drawPetalPath(ctx, p.shape, w, h)
    ctx.fillStyle = grad
    ctx.fill()

    ctx.beginPath()
    ctx.moveTo(0, h * 0.36)
    ctx.quadraticCurveTo(w * 0.05, 0, 0, -h * 0.32)
    ctx.strokeStyle = p.palette.vein
    ctx.lineWidth = 0.7
    ctx.stroke()

    ctx.restore()
  }
}

// ---------------------------------------------------------------------------
// Plugin 2: Celestial Dew / Raindrops (Guanyin)
// ---------------------------------------------------------------------------

const dewPlugin = {
  id: 'dew',
  emitDuration: 1.5,
  maxParticles: 64,
  initialCount: 16,
  initialYSpread: 90,
  spawnInterval: [0.032, 0.072],
  glowColor: 'rgba(130, 228, 224, 0.14)',

  createWindBias () {
    return (Math.random() < 0.5 ? 1 : -1) * rand(6, 14)
  },

  createParticle (width, _height, windBias, initialYOffset) {
    const depth = rand(0.65, 1.25)
    const isMist = Math.random() < 0.28
    const size = isMist ? rand(2.0, 3.8) * depth : rand(5.5, 9.5) * depth
    return {
      x: rand(-0.04 * width, 1.04 * width),
      y: -size * 2 - rand(0, 30) - initialYOffset,
      z: depth,
      isMist,
      size,
      vx: windBias * 0.7 + rand(-8, 8),
      vy: isMist ? rand(55, 95) * depth : rand(150, 230) * depth,
      gravity: isMist ? rand(110, 160) : rand(420, 560) * (0.75 + 0.25 * depth),
      dragCoeff: isMist ? rand(1.6, 2.3) : rand(1.1, 1.55),
      phase: rand(0, Math.PI * 2),
      opacity: isMist ? rand(0.45, 0.78) : rand(0.68, 0.94)
    }
  },

  updateParticle (p, dt, t, _width, height, windBias) {
    const breeze = windBias + 8 * Math.sin(0.8 * t + p.phase + 0.004 * p.y)
    p.vx += (breeze - p.vx) * Math.min(1, 2.2 * dt)
    const ay = p.gravity - p.dragCoeff * p.vy
    p.vy += ay * dt

    p.x += p.vx * dt
    p.y += p.vy * dt
    return p.y < height + p.size * 3
  },

  drawParticle (ctx, p, _width, height) {
    let alpha = p.opacity
    if (p.y < 32) {
      alpha *= Math.max(0, Math.min(1, (p.y + p.size * 2) / (32 + p.size * 2)))
    } else if (p.y > height - 90) {
      alpha *= Math.max(0, (height + p.size - p.y) / (90 + p.size))
    }
    if (alpha <= 0.01) return

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(p.x, p.y)

    if (p.isMist) {
      const r = p.size
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.9)
      grad.addColorStop(0, 'rgba(235, 255, 255, 0.95)')
      grad.addColorStop(0.45, 'rgba(154, 240, 236, 0.52)')
      grad.addColorStop(1, 'rgba(110, 210, 215, 0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      return
    }

    // Align teardrop slightly with velocity vector
    const angle = Math.atan2(p.vx, Math.max(40, p.vy)) * 0.85
    ctx.rotate(-angle)

    const w = p.size
    const h = p.size * 1.65

    // Subtle trailing shimmer above droplet
    const trailGrad = ctx.createLinearGradient(0, -h * 1.4, 0, -h * 0.25)
    trailGrad.addColorStop(0, 'rgba(180, 248, 246, 0)')
    trailGrad.addColorStop(1, 'rgba(205, 252, 250, 0.35)')
    ctx.strokeStyle = trailGrad
    ctx.lineWidth = Math.max(0.8, w * 0.14)
    ctx.beginPath()
    ctx.moveTo(0, -h * 1.35)
    ctx.lineTo(0, -h * 0.35)
    ctx.stroke()

    // Teardrop silhouette (tapered top, rounded bottom)
    ctx.beginPath()
    ctx.moveTo(0, -h * 0.55)
    ctx.bezierCurveTo(w * 0.22, -h * 0.15, w * 0.56, h * 0.12, w * 0.46, h * 0.34)
    ctx.bezierCurveTo(w * 0.36, h * 0.56, -w * 0.36, h * 0.56, -w * 0.46, h * 0.34)
    ctx.bezierCurveTo(-w * 0.56, h * 0.12, -w * 0.22, -h * 0.15, 0, -h * 0.55)
    ctx.closePath()

    const dropGrad = ctx.createRadialGradient(-w * 0.12, h * 0.2, w * 0.05, 0, h * 0.15, h * 0.65)
    dropGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
    dropGrad.addColorStop(0.35, 'rgba(198, 252, 250, 0.85)')
    dropGrad.addColorStop(0.75, 'rgba(116, 219, 218, 0.62)')
    dropGrad.addColorStop(1, 'rgba(84, 185, 195, 0.28)')
    ctx.fillStyle = dropGrad
    ctx.fill()

    // Crisp rim & specular glint
    ctx.strokeStyle = 'rgba(235, 255, 255, 0.48)'
    ctx.lineWidth = 0.65
    ctx.stroke()

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
    ctx.beginPath()
    ctx.ellipse(-w * 0.14, h * 0.22, w * 0.11, h * 0.08, -0.35, 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()
  }
}

// ---------------------------------------------------------------------------
// Plugin 3: Red Envelopes (God of Wealth)
// ---------------------------------------------------------------------------

function drawRoundedRect (ctx, x, y, w, h, r) {
  const radius = Math.min(r, w * 0.5, h * 0.5)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

const redEnvelopePlugin = {
  id: 'red-envelope',
  emitDuration: 1.4,
  maxParticles: 36,
  initialCount: 9,
  initialYSpread: 60,
  spawnInterval: [0.06, 0.12],
  glowColor: 'rgba(240, 175, 70, 0.15)',

  createWindBias () {
    return (Math.random() < 0.7 ? 1 : -1) * rand(6, 15)
  },

  createParticle (width, _height, windBias, initialYOffset) {
    const depth = rand(0.72, 1.2)
    const size = rand(15, 21) * depth
    return {
      x: rand(-0.06 * width, 1.02 * width),
      y: -size * 1.6 - rand(0, 26) - initialYOffset,
      z: depth,
      vx: windBias * 0.5 + rand(-12, 12),
      vy: rand(65, 105) * depth,
      size,
      aspect: 1.36,
      tilt: rand(-0.6, 0.6),
      tiltVel: rand(-1.0, 1.0),
      flutterFreq: rand(2.0, 3.0),
      flutterDamp: rand(0.38, 0.58),
      flip: rand(-0.6, 0.6),
      flipVel: rand(-1.8, 1.8),
      yaw: rand(-0.35, 0.35),
      yawVel: rand(-0.65, 0.65),
      phase: rand(0, Math.PI * 2),
      gravity: rand(270, 355) * (0.78 + 0.22 * depth),
      dragCoeff: rand(1.85, 2.5),
      opacity: rand(0.86, 0.98)
    }
  },

  updateParticle (p, dt, t, _width, height, windBias) {
    const wind =
      windBias +
      10 * Math.sin(0.6 * t + 0.004 * p.y + p.phase * 0.25) +
      5 * Math.cos(0.95 * t - 0.004 * p.x)

    const cosTilt = Math.cos(p.tilt)
    const sinTilt = Math.sin(p.tilt)
    const areaFactor = 0.35 + 0.65 * Math.abs(cosTilt)

    const ay = p.gravity - p.dragCoeff * p.vy * areaFactor
    p.vy += ay * dt

    const glideTargetVx = sinTilt * cosTilt * 115 * p.z
    p.vx += (wind + glideTargetVx - p.vx) * Math.min(1, 2.5 * dt)

    p.x += p.vx * dt
    p.y += p.vy * dt

    const w0 = p.flutterFreq
    const restoring = -(w0 * w0) * Math.sin(p.tilt)
    const damping = -p.flutterDamp * p.tiltVel
    const excitation = 1.35 * Math.sin(w0 * t + p.phase)
    const gustTorque = 1.8 * Math.sin(1.7 * t + p.phase + 0.007 * p.y)
    p.tiltVel += (restoring + damping + excitation + gustTorque * 0.4) * dt
    p.tilt += p.tiltVel * dt

    p.flip += p.flipVel * dt
    p.yaw += (p.yawVel + sinTilt * 0.3) * dt

    return p.y < height + p.size * 2.6
  },

  drawParticle (ctx, p, _width, height) {
    let alpha = p.opacity
    if (p.y < 36) {
      alpha *= Math.max(0, Math.min(1, (p.y + p.size * 1.4) / (36 + p.size * 1.4)))
    } else if (p.y > height - 80) {
      alpha *= Math.max(0, (height + p.size * 1.4 - p.y) / (80 + p.size * 1.4))
    }
    if (alpha <= 0.01) return

    const flipCos = Math.cos(p.flip)
    const tiltCos = Math.cos(p.tilt)
    const isBack = flipCos < 0

    const scaleX = Math.max(0.18, Math.abs(flipCos)) * (0.76 + 0.24 * Math.abs(tiltCos))
    const scaleY = 0.5 + 0.5 * Math.abs(Math.cos(p.tilt * 0.8))

    const w = p.size
    const h = p.size * p.aspect

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(p.x, p.y)
    ctx.rotate(p.yaw + p.tilt * 0.38)
    ctx.scale(scaleX, scaleY)

    // Envelope body
    drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, w * 0.12)
    const bodyGrad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5)
    if (isBack) {
      bodyGrad.addColorStop(0, '#c82622')
      bodyGrad.addColorStop(1, '#8f1316')
    } else {
      bodyGrad.addColorStop(0, '#ee3e32')
      bodyGrad.addColorStop(0.55, '#cf1f1d')
      bodyGrad.addColorStop(1, '#a61417')
    }
    ctx.fillStyle = bodyGrad
    ctx.fill()

    // Subtle gold border
    ctx.strokeStyle = isBack ? 'rgba(232, 184, 86, 0.55)' : 'rgba(250, 214, 118, 0.82)'
    ctx.lineWidth = 0.9
    ctx.stroke()

    if (!isBack) {
      // Curved top flap
      ctx.beginPath()
      ctx.moveTo(-w * 0.48, -h * 0.34)
      ctx.quadraticCurveTo(0, -h * 0.06, w * 0.48, -h * 0.34)
      ctx.strokeStyle = 'rgba(252, 218, 122, 0.88)'
      ctx.lineWidth = 1.0
      ctx.stroke()

      // Gold seal coin in center-top
      const sealY = -h * 0.14
      const sealR = w * 0.16
      const sealGrad = ctx.createRadialGradient(-sealR * 0.25, sealY - sealR * 0.25, 0, 0, sealY, sealR)
      sealGrad.addColorStop(0, '#fff4b8')
      sealGrad.addColorStop(0.55, '#f2c14e')
      sealGrad.addColorStop(1, '#c58a24')
      ctx.fillStyle = sealGrad
      ctx.beginPath()
      ctx.arc(0, sealY, sealR, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }
}

// ---------------------------------------------------------------------------
// Plugin 4: Pure White Lotus Petals (Samantabhadra / 普贤菩萨)
// ---------------------------------------------------------------------------

const WHITE_LOTUS_PALETTES = [
  {
    front: ['#ffffff', '#f8f5ec', '#ebe2cf'],
    back: ['#f2efe8', '#e2dccf', '#cfc5b2'],
    rim: 'rgba(232, 198, 128, 0.48)',
    vein: 'rgba(220, 196, 146, 0.34)'
  },
  {
    front: ['#fffdf8', '#f6f0e4', '#e8d7be'],
    back: ['#efeae0', '#ded5c5', '#c8bba4'],
    rim: 'rgba(228, 192, 124, 0.42)',
    vein: 'rgba(215, 190, 140, 0.3)'
  }
]

const whiteLotusPlugin = {
  id: 'white-lotus',
  emitDuration: 1.5,
  maxParticles: 40,
  initialCount: 10,
  initialYSpread: 60,
  spawnInterval: [0.055, 0.11],
  glowColor: 'rgba(245, 236, 210, 0.14)',

  createWindBias () {
    return (Math.random() < 0.65 ? 1 : -1) * rand(6, 14)
  },

  createParticle (width, _height, windBias, initialYOffset) {
    const depth = rand(0.7, 1.24)
    const size = rand(12.5, 18.5) * depth
    const isTumbler = Math.random() < 0.2
    return {
      x: rand(-0.07 * width, 1.03 * width),
      y: -size * 1.5 - rand(0, 28) - initialYOffset,
      z: depth,
      vx: windBias * 0.55 + rand(-10, 10),
      vy: rand(46, 76) * depth,
      size,
      aspect: rand(1.38, 1.62),
      shape: 'lotus',
      palette: pick(WHITE_LOTUS_PALETTES),
      tilt: rand(-0.65, 0.65),
      tiltVel: rand(-0.95, 0.95),
      flutterFreq: rand(1.75, 2.65),
      flutterDamp: rand(0.36, 0.56),
      flip: rand(0, Math.PI * 2),
      flipVel: isTumbler ? rand(1.4, 2.6) * (Math.random() < 0.5 ? 1 : -1) : rand(-0.45, 0.45),
      yaw: rand(0, Math.PI * 2),
      yawVel: rand(-0.7, 0.7),
      isTumbler,
      phase: rand(0, Math.PI * 2),
      gravity: rand(195, 265) * (0.76 + 0.24 * depth),
      dragCoeff: rand(2.05, 2.8),
      opacity: rand(0.8, 0.96) * (0.74 + 0.26 * Math.min(1, depth))
    }
  },

  updateParticle (p, dt, t, width, height, windBias) {
    return flowerRainPlugin.updateParticle(p, dt, t, width, height, windBias)
  },

  drawParticle (ctx, p, _width, height) {
    let alpha = p.opacity
    if (p.y < 36) {
      alpha *= Math.max(0, Math.min(1, (p.y + p.size) / (36 + p.size)))
    } else if (p.y > height - 80) {
      alpha *= Math.max(0, (height + p.size - p.y) / (80 + p.size))
    }
    if (alpha <= 0.01) return

    const flipCos = Math.cos(p.flip)
    const tiltCos = Math.cos(p.tilt)
    const isBack = flipCos < 0

    const scaleX = Math.max(0.16, Math.abs(flipCos)) * (0.74 + 0.26 * Math.abs(tiltCos))
    const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.tilt * 0.85))

    const w = p.size
    const h = p.size * p.aspect

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(p.x, p.y)
    ctx.rotate(p.yaw + p.tilt * 0.4)
    ctx.scale(scaleX, scaleY)

    const stops = isBack ? p.palette.back : p.palette.front
    const grad = ctx.createLinearGradient(0, h * 0.52, 0, -h * 0.52)
    grad.addColorStop(0, stops[0])
    grad.addColorStop(0.5, stops[1])
    grad.addColorStop(1, stops[2])

    drawPetalPath(ctx, 'lotus', w, h)
    ctx.fillStyle = grad
    ctx.fill()

    // Delicate gold-ivory rim
    ctx.strokeStyle = p.palette.rim
    ctx.lineWidth = 0.7
    ctx.stroke()

    // Soft central lotus vein
    ctx.beginPath()
    ctx.moveTo(0, h * 0.38)
    ctx.quadraticCurveTo(w * 0.04, 0, 0, -h * 0.36)
    ctx.strokeStyle = p.palette.vein
    ctx.lineWidth = 0.65
    ctx.stroke()

    ctx.restore()
  }
}

// ---------------------------------------------------------------------------
// Plugin Registry & Subject Adaptation
// ---------------------------------------------------------------------------

const PLUGINS = Object.create(null)
const SUBJECT_MAP = Object.create(null)

export function registerAtmospherePlugin (id, plugin) {
  if (!id || !plugin) return
  PLUGINS[id] = plugin
}

export function registerSubjectAtmosphere (subjectId, pluginId) {
  if (!subjectId || !pluginId) return
  SUBJECT_MAP[subjectId] = pluginId
}

registerAtmospherePlugin(flowerRainPlugin.id, flowerRainPlugin)
registerAtmospherePlugin(dewPlugin.id, dewPlugin)
registerAtmospherePlugin(redEnvelopePlugin.id, redEnvelopePlugin)
registerAtmospherePlugin(whiteLotusPlugin.id, whiteLotusPlugin)

// Subject-specific atmosphere mappings (default fallback is 'flower-rain')
registerSubjectAtmosphere('guanyin', 'dew')
registerSubjectAtmosphere('wealth', 'red-envelope')
registerSubjectAtmosphere('samantabhadra', 'white-lotus')

export function resolveAtmospherePlugin (subject) {
  const subjectId =
    typeof subject === 'string'
      ? subject
      : (subject && (subject.catalogId || subject.id)) || ''
  const pluginId = SUBJECT_MAP[subjectId] || 'flower-rain'
  return PLUGINS[pluginId] || PLUGINS['flower-rain']
}

// ---------------------------------------------------------------------------
// Shared Canvas Player
// ---------------------------------------------------------------------------

export default class AtmospherePlayer {
  constructor (canvas) {
    this.canvas = canvas
    this.ctx = canvas ? canvas.getContext('2d') : null
    this.width = 0
    this.height = 0
    this.dpr = 1
    this.particles = []
    this.plugin = flowerRainPlugin
    this.rafId = null
    this.running = false
    this.emitting = false
    this.elapsed = 0
    this.nextSpawnAt = 0
    this.lastTime = 0
    this.windBias = 10
    this.onDone = null
    this._onResize = () => this.resize()
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this._onResize, { passive: true })
    }
    this.resize()
  }

  resize () {
    if (!this.canvas || !this.ctx) return
    const rect = this.canvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width || this.canvas.clientWidth || window.innerWidth || 375))
    const h = Math.max(1, Math.round(rect.height || this.canvas.clientHeight || window.innerHeight || 667))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (w === this.width && h === this.height && dpr === this.dpr) return
    this.width = w
    this.height = h
    this.dpr = dpr
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  play ({ subject, pluginId, onDone } = {}) {
    if (!this.ctx) return
    this.resize()
    this.plugin = (pluginId && PLUGINS[pluginId]) || resolveAtmospherePlugin(subject)
    this.onDone = onDone || null
    this.windBias = this.plugin.createWindBias ? this.plugin.createWindBias() : 10
    this.elapsed = 0
    this.emitting = true
    this.nextSpawnAt = 0
    this.particles = []

    const initialCount = this.plugin.initialCount || 10
    const ySpread = this.plugin.initialYSpread || 55
    for (let i = 0; i < initialCount; i++) {
      this.particles.push(this.plugin.createParticle(this.width, this.height, this.windBias, rand(0, ySpread)))
    }

    if (!this.running) {
      this.running = true
      this.lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now()
      const tick = (now) => {
        if (!this.running) return
        const rawDt = (now - this.lastTime) / 1000
        this.lastTime = now
        const dt = Math.min(Math.max(rawDt, 0.001), 0.045)
        this.update(dt)
        this.render()
        if (this.emitting || this.particles.length > 0) {
          this.rafId = window.requestAnimationFrame(tick)
        } else {
          this.running = false
          this.rafId = null
          if (typeof this.onDone === 'function') {
            const cb = this.onDone
            this.onDone = null
            cb()
          }
        }
      }
      this.rafId = window.requestAnimationFrame(tick)
    }
  }

  update (dt) {
    this.elapsed += dt
    const plugin = this.plugin

    if (this.emitting) {
      if (this.elapsed <= plugin.emitDuration) {
        const [minGap, maxGap] = plugin.spawnInterval
        while (this.elapsed >= this.nextSpawnAt && this.particles.length < plugin.maxParticles) {
          this.particles.push(plugin.createParticle(this.width, this.height, this.windBias, 0))
          const progress = this.elapsed / plugin.emitDuration
          this.nextSpawnAt += rand(minGap, maxGap) * (0.75 + progress * 0.7)
        }
      } else {
        this.emitting = false
      }
    }

    const alive = []
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]
      if (plugin.updateParticle(p, dt, this.elapsed, this.width, this.height, this.windBias)) {
        alive.push(p)
      }
    }
    this.particles = alive
  }

  render () {
    if (!this.ctx) return
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.width, this.height)

    // Subtle ambient glow tailored to the active atmosphere plugin
    if (this.plugin.glowColor) {
      const glowAlpha = this.elapsed < 0.7
        ? this.elapsed / 0.7
        : Math.max(0, 1 - (this.elapsed - 0.7) / 2.2)
      if (glowAlpha > 0.01) {
        ctx.save()
        ctx.globalAlpha = glowAlpha
        const cx = this.width * 0.5
        const cy = this.height * 0.74
        const r = Math.max(this.width, this.height) * 0.55
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        grad.addColorStop(0, this.plugin.glowColor)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, this.width, this.height)
        ctx.restore()
      }
    }

    for (let i = 0; i < this.particles.length; i++) {
      this.plugin.drawParticle(ctx, this.particles[i], this.width, this.height)
    }
  }

  stop () {
    this.running = false
    this.emitting = false
    this.particles = []
    if (this.rafId && typeof window !== 'undefined' && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.width, this.height)
    }
  }

  destroy () {
    this.stop()
    if (typeof window !== 'undefined' && this._onResize) {
      window.removeEventListener('resize', this._onResize)
    }
  }
}
