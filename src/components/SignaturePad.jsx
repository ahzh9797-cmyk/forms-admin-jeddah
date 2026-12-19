import React, { useEffect, useRef } from 'react'
import Icon from './Icon'

/**
 * لوحة توقيع حي موحّدة (فأرة أو لمس)، تُرجع صورة PNG بصيغة data URL عبر onChange.
 * تحافظ على الرسم عند تغيير حجم النافذة أو تدوير الجوال.
 */
export default function SignaturePad({ onChange, height = 170, className = '' }) {
  const canvasRef = useRef(null)
  const drawing = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const resize = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1)
      const width = Math.max(canvas.getBoundingClientRect().width, 280)
      const snapshot = canvas.width ? canvas.toDataURL() : null
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.lineWidth = 2.2
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#111827'
      if (snapshot) {
        const img = new Image()
        img.onload = () => ctx.drawImage(img, 0, 0, width, height)
        img.src = snapshot
      }
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [height])

  const point = event => {
    const rect = canvasRef.current.getBoundingClientRect()
    const p = event.touches?.[0] || event
    return { x: p.clientX - rect.left, y: p.clientY - rect.top }
  }

  const start = event => {
    event.preventDefault()
    drawing.current = true
    const ctx = canvasRef.current.getContext('2d')
    const p = point(event)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
  }

  const move = event => {
    if (!drawing.current) return
    event.preventDefault()
    const ctx = canvasRef.current.getContext('2d')
    const p = point(event)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }

  const end = () => {
    if (!drawing.current) return
    drawing.current = false
    onChange(canvasRef.current.toDataURL('image/png'))
  }

  const clear = () => {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    onChange('')
  }

  return (
    <div className={`no-print ${className}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="مساحة التوقيع: ارسم توقيعك بالإصبع أو الفأرة"
        style={{ height }}
        className="w-full rounded-xl border-2 border-dashed border-line bg-white touch-none cursor-crosshair"
        onMouseDown={start}
        onMouseMove={move}
        onMouseUp={end}
        onMouseLeave={end}
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
      />
      <div className="flex items-center justify-between gap-3 mt-1">
        <span className="text-xs text-ink-soft">وقّع داخل الإطار بالإصبع أو الفأرة</span>
        <button type="button" onClick={clear} className="inline-flex items-center gap-1.5 min-h-11 px-3 -me-3 rounded-lg text-sm font-bold text-red-700 hover:bg-red-50 transition-colors"><Icon name="eraser" className="w-4 h-4" />مسح التوقيع</button>
      </div>
    </div>
  )
}
