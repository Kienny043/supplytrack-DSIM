import { useEffect, useRef, useState } from 'react'

/**
 * A canvas-based e-signature pad.
 *
 * Props:
 *   onChange(dataUrl | null) – called whenever the signature changes or is cleared
 *   disabled – disables drawing
 */
export default function SignaturePad({ onChange, disabled = false }) {
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const [empty, setEmpty] = useState(true)

  /* ── resize canvas to match its CSS size on mount ── */
  useEffect(() => {
    const canvas = canvasRef.current
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = width
      canvas.height = height
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  /* ── pointer helpers ── */
  function pos(e) {
    const rect = canvasRef.current.getBoundingClientRect()
    const src = e.touches ? e.touches[0] : e
    return { x: src.clientX - rect.left, y: src.clientY - rect.top }
  }

  function getCtx() {
    const ctx = canvasRef.current.getContext('2d')
    ctx.strokeStyle = '#1e3a8a'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    return ctx
  }

  function startDraw(e) {
    if (disabled) return
    e.preventDefault()
    drawing.current = true
    const { x, y } = pos(e)
    const ctx = getCtx()
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  function draw(e) {
    if (!drawing.current || disabled) return
    e.preventDefault()
    const { x, y } = pos(e)
    const ctx = getCtx()
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  function endDraw(e) {
    if (!drawing.current) return
    e.preventDefault()
    drawing.current = false
    const dataUrl = canvasRef.current.toDataURL('image/png')
    setEmpty(false)
    onChange?.(dataUrl)
  }

  function clear() {
    const canvas = canvasRef.current
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height)
    setEmpty(true)
    onChange?.(null)
  }

  return (
    <div className="space-y-1">
      <div className={`relative rounded-md border-2 ${disabled ? 'border-slate-200 bg-slate-50' : 'border-slate-300 bg-white'} overflow-hidden`}>
        <canvas
          ref={canvasRef}
          className="block h-32 w-full cursor-crosshair touch-none"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
        {empty && !disabled && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400 select-none">
            Draw your signature here
          </span>
        )}
      </div>
      {!disabled && (
        <div className="flex justify-end">
          <button type="button" onClick={clear} className="text-xs text-slate-500 underline hover:text-red-600">
            Clear
          </button>
        </div>
      )}
    </div>
  )
}
