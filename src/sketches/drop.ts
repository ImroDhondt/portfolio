import p5 from 'p5/core'
import shape from 'p5/shape'
import color from 'p5/color'
import type from 'p5/type'
import math from 'p5/math'
import accessibility from 'p5/accessibility'
import { DEMO_TIERS, dropDuration, dropPosition } from '@/data/edgeCaseDemo'

p5.disableFriendlyErrors = true
shape(p5)
color(p5)
type(p5)
math(p5)
accessibility(p5)

export interface DropSketch {
  drop: (answer: string, depth: number) => void
  setVisible: (visible: boolean) => void
  destroy: () => void
}

interface Bit {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

const INK = '#06181b'
const MONO = 'JetBrains Mono Variable'
const DISPLAY = 'Archivo Variable'
const HELLOS = ['print("Hello, World!")', 'console.log("Hello, World!")', 'fmt.Println("Hello, World!")', 'echo Hello, World!']
const COMMITS = ['initial commit', 'fix', 'fix fix', 'pls work', 'revert "pls work"', 'merge conflict']

/**
 * The drop from Edge Case as a p5.js sketch: a bug carries the answer through
 * one floor per tier and stops where it scores.
 */
export function mountDrop(host: HTMLElement, still: boolean, onLand: () => void): DropSketch {
  let answer = ''
  let depth = 0
  let elapsed = 0
  let falling = false
  let position = 0
  let broken = 0
  let clock = 0
  let bits: Bit[] = []

  const sketch = new p5((p: p5) => {
    const layerHeight = () => p.height * 0.62
    const tint = (hex: string, alpha: number) => {
      const value = p.color(hex)
      value.setAlpha(alpha * 255)
      return value
    }

    function burst(y: number, hex: string) {
      for (let i = 0; i < 34; i++) {
        const angle = p.random(Math.PI * 2)
        const speed = p.random(1, 7)
        bits.push({ x: p.width / 2 + p.random(-40, 40), y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2, life: 1, color: hex })
      }
    }

    /** Backdrop of one tier. Quiet versions of the ones in the game. */
    function art(tier: number, top: number, h: number, hex: string) {
      const w = p.width
      p.push()
      p.translate(0, top)
      p.noFill()
      p.strokeWeight(2)
      p.textFont(MONO)
      p.textAlign(p.LEFT, p.BASELINE)
      if (tier === 0) {
        p.noStroke()
        p.fill(tint(hex, 0.1))
        p.textSize(Math.max(h * 0.085, 24))
        HELLOS.forEach((line, i) => {
          const width = p.textWidth(`${line}   `)
          const shift = (clock * (18 + i * 6)) % width
          const from = i % 2 ? shift - width : -shift
          for (let x = from; x < w; x += width) p.text(line, x, h * (0.24 + i * 0.21))
        })
      } else if (tier === 1) {
        for (let i = 0; i < 8; i++) {
          const x = w * (0.05 + i * 0.1)
          const y = h * (0.1 + i * 0.075)
          p.stroke(tint(hex, 0.3 * ((clock * 0.5 + i * 0.12) % 1 > 0.1 ? 1 : 0.2)))
          p.fill(tint(INK, 0.55))
          p.rect(x, y, 170, 100, 8)
          p.line(x, y + 18, x + 170, y + 18)
          for (let k = 0; k < 3; k++) p.line(x + 14, y + 40 + k * 18, x + 140 - k * 28, y + 40 + k * 18)
        }
      } else if (tier === 2) {
        for (const x of [w * 0.12, w * 0.74]) {
          p.stroke(tint(hex, 0.32))
          p.line(x, 0, x, h)
          p.bezier(x, h * 0.38, x, h * 0.46, x + 54, h * 0.42, x + 54, h * 0.51)
          p.line(x + 54, h * 0.51, x + 54, h * 0.64)
          p.bezier(x + 54, h * 0.64, x + 54, h * 0.72, x, h * 0.68, x, h * 0.77)
          COMMITS.forEach((message, i) => {
            const cx = i > 1 && i < 4 ? x + 54 : x
            const cy = h * (0.25 + i * 0.13)
            p.noStroke()
            p.fill(tint(hex, 0.5))
            p.circle(cx, cy, 13)
            p.textSize(13)
            p.text(message, cx + 16, cy + 4)
            p.stroke(tint(hex, 0.32))
            p.noFill()
          })
        }
      } else if (tier === 3) {
        const columns = Math.max(2, Math.round(w / 230))
        const cell = w / columns
        for (let c = 0; c < columns; c++) {
          for (let r = 0; r < 9; r++) {
            const x = c * cell + 8
            const y = (r * h) / 9 + 6
            p.stroke(tint(hex, 0.22))
            p.rect(x, y, cell - 16, h / 9 - 12, 5)
            p.noStroke()
            const on = Math.sin(clock * 3 + c * 7 + r * 3) > 0
            p.fill(tint(on ? hex : INK, 0.6))
            p.circle(x + cell - 34, y + h / 18 - 6, 8)
            p.noFill()
          }
        }
      } else if (tier === 4) {
        for (let ring = 0; ring < 4; ring++) {
          const size = h * (0.42 + ring * 0.4)
          const spin = clock * (ring % 2 ? -0.12 : 0.16)
          p.stroke(tint(hex, 0.36))
          for (let k = 0; k < 28; k++) {
            const a = (k / 28) * Math.PI * 2 + spin
            p.arc(w / 2, h / 2, size, size, a, a + 0.13)
          }
        }
      } else {
        p.noStroke()
        p.textSize(15)
        p.textAlign(p.CENTER, p.BASELINE)
        const columns = Math.floor(w / 30)
        for (let r = 0; r * 28 < h; r++) {
          p.fill(tint(hex, 0.16 + 0.14 * Math.sin(clock * 2 + r * 1.7)))
          let line = ''
          for (let c = 0; c < columns; c++) line += `${((r * 73 + c * c * 31 + 65) % 256).toString(16).padStart(2, '0')} `
          p.text(line, w / 2, 22 + r * 28)
        }
      }
      p.pop()
    }

    function layer(i: number, top: number, h: number) {
      const tier = DEMO_TIERS[i]!
      const from = p.lerpColor(p.color(INK), p.color(tier.color), 0.3)
      const to = p.lerpColor(p.color(INK), p.color(tier.color), 0.07)
      p.noStroke()
      const strips = 24
      for (let s = 0; s < strips; s++) {
        p.fill(p.lerpColor(from, to, s / strips))
        p.rect(0, top + (s * h) / strips, p.width, h / strips + 1)
      }
      art(i, top, h, tier.color)

      const small = p.width < 620
      p.noStroke()
      p.textFont(DISPLAY)
      p.textStyle(p.BOLD)
      p.fill(tier.color)
      p.textAlign(p.LEFT, p.CENTER)
      p.textSize(small ? 21 : 34)
      p.text(tier.name, small ? 18 : 32, top + (small ? 40 : 54))
      p.textAlign(p.RIGHT, p.CENTER)
      p.textSize(small ? 30 : 54)
      p.text(`+${tier.points}`, p.width - (small ? 18 : 32), top + (small ? 40 : 54))
      p.textStyle(p.NORMAL)
    }

    function floor(i: number, y: number) {
      const open = broken > i
      const gap = open ? 58 : 0
      p.push()
      p.noStroke()
      p.fill(DEMO_TIERS[i]!.color)
      for (const side of [-1, 1]) {
        p.push()
        p.translate(side < 0 ? 0 : p.width, y)
        p.rotate(open ? side * -0.03 : 0)
        const length = p.width / 2 - gap
        p.rect(side < 0 ? 0 : -length, -5, length, 10, 3)
        p.pop()
      }
      p.pop()
    }

    function bug(x: number, y: number, hex: string, speed: number) {
      const swing = still ? 0 : Math.sin(clock * 1.9) * 0.05
      p.push()
      p.translate(x, y - 260)
      p.rotate(swing)
      p.stroke(tint(hex, 0.7))
      p.strokeWeight(2)
      p.line(0, -400, 0, 236)
      p.translate(0, 260)
      p.scale(1.5 * (1 - 0.18 * speed), 1.5 * (1 + 0.3 * speed))
      p.rotate(Math.PI)
      p.translate(-32, -38)
      p.stroke(hex)
      p.strokeWeight(3)
      p.strokeCap(p.ROUND)
      const wiggle = still ? 0 : Math.sin(clock * (falling ? 42 : 7)) * (falling ? 2.4 : 0.8)
      for (const side of [1, -1]) {
        const at = (px: number) => (side > 0 ? px : 64 - px)
        p.line(at(20), 28, at(10), 23 + wiggle)
        p.line(at(10), 23 + wiggle, at(6), 14 + wiggle)
        p.line(at(19), 37, at(6), 37 - wiggle)
        p.line(at(21), 45, at(12), 50 + wiggle)
        p.line(at(12), 50 + wiggle, at(9), 59 + wiggle)
        p.line(at(27), 14, at(22), 5 + wiggle * 0.5)
      }
      p.noStroke()
      p.fill(hex)
      p.arc(32, 22, 20, 20, Math.PI, Math.PI * 2)
      p.rect(18, 24, 28, 34, 14)
      p.translate(32, 41)
      p.rotate(Math.PI)
      p.translate(-32, -41)
      p.stroke(INK)
      p.line(26, 35, 31, 40)
      p.line(31, 40, 26, 45)
      p.line(34, 46, 40, 46)
      p.pop()
    }

    function label(x: number, y: number, hex: string) {
      const caret = still || Math.floor(clock * 2) % 2 ? '_' : ' '
      const text = answer ? `$ ${answer}` : `$ ${caret}`
      p.push()
      p.textFont(MONO)
      p.textSize(18)
      p.textAlign(p.CENTER, p.CENTER)
      const width = Math.max(p.textWidth(text) + 32, 84)
      p.stroke(hex)
      p.strokeWeight(1.5)
      p.fill(INK)
      p.rect(x - width / 2, y, width, 40, 10)
      p.noStroke()
      p.fill('#eef7f4')
      p.text(text, x, y + 20)
      p.pop()
    }

    p.setup = () => {
      p.createCanvas(host.clientWidth, host.clientHeight)
      p.pixelDensity(Math.min(window.devicePixelRatio, 2))
      if (still) p.noLoop()
    }

    p.draw = () => {
      const dt = Math.min(p.deltaTime, 50)
      if (!still) clock += dt / 1000
      let speed = 0
      if (falling) {
        elapsed += dt
        const next = still ? depth : dropPosition(elapsed, depth)
        speed = Math.min((next - position) * 28, 1)
        position = next
        const through = Math.min(Math.floor(position + 0.5), depth)
        if (through > broken) {
          broken = through
          if (!still) burst(p.height * 0.45, DEMO_TIERS[through - 1]!.color)
        }
        if (still || elapsed >= dropDuration(depth)) {
          falling = false
          position = depth
          broken = depth
          onLand()
        }
      }

      const h = layerHeight()
      // The bug waits higher up, so the first floor is in view before the drop.
      const centre = p.height * p.lerp(0.27, 0.45, Math.min(position, 1))
      const topOf = (i: number) => centre + (i + 0.5 - position) * h
      p.background(INK)
      for (let i = 0; i < DEMO_TIERS.length; i++) {
        const top = topOf(i)
        if (top > p.height || top + h < 0) continue
        layer(i, top, h)
      }
      for (let i = 0; i < DEMO_TIERS.length; i++) {
        const top = topOf(i)
        if (top > -20 && top < p.height + 20) floor(i, top)
      }

      const current = DEMO_TIERS[Math.min(Math.max(Math.round(position) - 1, 0), DEMO_TIERS.length - 1)]!
      const hex = position < 0.5 ? '#eef7f4' : current.color
      bug(p.width / 2, centre, hex, Math.max(speed, 0))
      label(p.width / 2, centre + 66, hex)

      p.noStroke()
      bits = bits.filter((bit) => bit.life > 0)
      for (const bit of bits) {
        bit.x += bit.vx
        bit.y += bit.vy - speed * 9
        bit.vy += 0.16
        bit.life -= dt / 900
        p.fill(tint(bit.color, Math.max(bit.life, 0)))
        p.rect(bit.x, bit.y, 6, 6, 1.5)
      }
    }
  }, host)

  const resize = new ResizeObserver(() => {
    if (host.clientWidth && host.clientHeight) {
      sketch.resizeCanvas(host.clientWidth, host.clientHeight)
      if (still) sketch.redraw()
    }
  })
  resize.observe(host)

  return {
    drop(nextAnswer, nextDepth) {
      answer = nextAnswer
      depth = nextDepth
      elapsed = 0
      position = 0
      broken = 0
      bits = []
      falling = true
      if (still) sketch.redraw()
    },
    setVisible(visible) {
      if (still) return
      if (visible) sketch.loop()
      else sketch.noLoop()
    },
    destroy() {
      resize.disconnect()
      sketch.remove()
    },
  }
}
