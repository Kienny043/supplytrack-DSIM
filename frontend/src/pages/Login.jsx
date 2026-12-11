import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { errorMessage } from '../api'
import { homeFor, useAuth } from '../auth'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await login(username, password)
      navigate(homeFor(user), { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800;1,900&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body, html {
          width: 100%;
          height: 100%;
          overflow: hidden;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #0b1f4d;
        }

        @keyframes shimmerBtn {
          0% { left: -100%; }
          100% { left: 200%; }
        }

        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.35; transform: scale(0.8); }
        }

        /* ── Translucent Frosted Glass Login Container ── */
        .glass-login-card {
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.56) 0%,
            rgba(232, 243, 255, 0.34) 55%,
            rgba(219, 234, 254, 0.45) 100%
          );
          backdrop-filter: blur(22px) saturate(140%);
          -webkit-backdrop-filter: blur(22px) saturate(140%);
          border: 1.5px solid rgba(255, 255, 255, 0.72);
          border-radius: 36px;
          box-shadow: 
            0 28px 65px -12px rgba(7, 24, 68, 0.45),
            0 0 0 1px rgba(255, 255, 255, 0.45) inset;
          position: relative;
        }

        /* ── Semi-Transparent Frosted Pill Inputs ── */
        .glass-pill-input {
          width: 100%;
          height: 48px;
          background: rgba(255, 255, 255, 0.48);
          border: 1.5px solid rgba(255, 255, 255, 0.78);
          border-radius: 13px;
          padding: 0 42px 0 44px;
          font-size: 14px;
          font-weight: 500;
          color: #0f172a;
          outline: none;
          box-shadow: inset 0 2px 5px rgba(15, 35, 95, 0.08);
          transition: all 0.22s ease;
        }
        .glass-pill-input:focus {
          background: rgba(255, 255, 255, 0.85);
          border-color: #2563eb;
          box-shadow: 0 0 0 3.5px rgba(59, 130, 246, 0.25);
        }
        .glass-pill-input::placeholder {
          color: #475569;
        }

        /* ── Gradient Sign In Button ── */
        .action-signin-btn {
          width: 100%;
          height: 50px;
          border-radius: 9999px;
          border: 1px solid rgba(255, 255, 255, 0.35);
          background: linear-gradient(90deg, #1d4ed8 0%, #2563eb 52%, #38bdf8 100%);
          color: #ffffff;
          font-size: 15px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          box-shadow: 0 10px 24px -3px rgba(29, 78, 216, 0.65), 0 0 22px rgba(56, 189, 248, 0.5);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .action-signin-btn::after {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.38), transparent);
          animation: shimmerBtn 3s infinite;
        }
        .action-signin-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px -2px rgba(29, 78, 216, 0.82), 0 0 28px rgba(56, 189, 248, 0.72);
        }
        .action-signin-btn:active:not(:disabled) {
          transform: translateY(0);
        }
      `}</style>

      {/* ── Outer Fullscreen Container ── */}
      <div style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(125deg, #d7e8fc 0%, #9dc5f8 35%, #4a8be8 70%, #1a4bb8 100%)',
      }}>

        {/* ── Top-Left Signature 3 Diagonal Stripes ── */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '380px', height: '260px', overflow: 'hidden', pointerEvents: 'none', zIndex: 3 }}>
          <div style={{ position: 'absolute', top: '-75px', left: '-50px', width: '30px', height: '460px', background: 'linear-gradient(180deg, #1d4ed8 0%, #3b82f6 100%)', transform: 'rotate(45deg)', opacity: 0.95 }} />
          <div style={{ position: 'absolute', top: '-42px', left: '-12px', width: '18px', height: '460px', background: 'linear-gradient(180deg, #2563eb 0%, #60a5fa 100%)', transform: 'rotate(45deg)', opacity: 0.85 }} />
          <div style={{ position: 'absolute', top: '-10px', left: '26px', width: '9px', height: '460px', background: 'linear-gradient(180deg, #38bdf8 0%, #93c5fd 100%)', transform: 'rotate(45deg)', opacity: 0.75 }} />
        </div>

        {/* ── Full-Bleed Background: Real School Building Photo Layer ── */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(/dll-building.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center 35%',
          opacity: 0.52,
          mixBlendMode: 'luminosity',
          pointerEvents: 'none',
          zIndex: 1,
        }} />

        {/* ── Atmospheric Blue Lighting & Soft Top-Left Readability Mist ── */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(circle at 22% 35%, rgba(226, 240, 255, 0.88) 0%, rgba(191, 219, 254, 0.55) 36%, transparent 68%),
            linear-gradient(180deg, rgba(59, 130, 246, 0.25) 0%, rgba(15, 45, 115, 0.58) 100%)
          `,
          pointerEvents: 'none',
          zIndex: 2,
        }} />

        {/* ── Bottom-Left Isometric Perspective Tech Grid Overlay ── */}
        <svg
          width="65%"
          height="52%"
          viewBox="0 0 900 450"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            bottom: '34px',
            left: 0,
            pointerEvents: 'none',
            zIndex: 2,
            opacity: 0.45,
          }}
        >
          <defs>
            <linearGradient id="gridFade" x1="0" y1="0" x2="1" y2="0.2">
              <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.85" />
              <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Perspective Horizontal Lines */}
          {[70, 115, 165, 220, 280, 345, 415].map((y, idx) => (
            <line key={`h-${idx}`} x1="0" y1={y} x2="880" y2={y + 65} stroke="url(#gridFade)" strokeWidth="1.2" />
          ))}
          {/* Perspective Slanted Vertical Lines */}
          {[-120, -20, 80, 180, 280, 380, 480, 580, 680].map((x, idx) => (
            <line key={`v-${idx}`} x1={x + 140} y1="60" x2={x - 90} y2="450" stroke="url(#gridFade)" strokeWidth="1.2" />
          ))}
        </svg>

        {/* ── Center & Top-Right Glowing Tech Circuit Traces + Faded "DLL" ── */}
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '62%',
          height: '80%',
          pointerEvents: 'none',
          zIndex: 2,
        }}>
          {/* Faded DLL Watermark */}
          <div style={{
            position: 'absolute',
            top: '54px',
            right: '31%',
            fontSize: '155px',
            fontWeight: 900,
            color: '#ffffff',
            opacity: 0.14,
            letterSpacing: '6px',
            userSelect: 'none',
            fontStyle: 'italic',
          }}>
            DLL
          </div>

          <svg width="100%" height="100%" viewBox="0 0 850 560" fill="none">
            <defs>
              <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Diagonal Light Beams Top Right */}
            <line x1="560" y1="0" x2="850" y2="165" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
            <line x1="630" y1="0" x2="850" y2="125" stroke="rgba(186,230,253,0.35)" strokeWidth="1.5" />

            {/* Circuit Network Connecting Center to Card */}
            <g stroke="rgba(224, 242, 254, 0.65)" strokeWidth="1.4">
              <path d="M 190 210 L 290 210 L 335 165 L 430 165" />
              <path d="M 150 255 L 265 255 L 315 305 L 430 305" />
              <path d="M 225 320 L 310 320 L 355 365 L 445 365" />
              <path d="M 335 165 L 375 125 L 455 125" />
              <path d="M 285 210 L 330 255 L 435 255" />
            </g>

            {/* Glowing Circuit Nodes */}
            <g fill="#ffffff" filter="url(#nodeGlow)">
              <circle cx="190" cy="210" r="3.5" />
              <circle cx="150" cy="255" r="3.5" />
              <circle cx="225" cy="320" r="3.5" />
              <circle cx="335" cy="165" r="3" />
              <circle cx="315" cy="305" r="3" />
              <circle cx="375" cy="125" r="3.5" />
            </g>
          </svg>
        </div>

        {/* ── Top-Right Cursive Tagline "Innovation in Service" ── */}
        <div style={{
          position: 'absolute',
          top: '22px',
          right: '58px',
          zIndex: 10,
          color: '#ffffff',
          fontFamily: "'Caveat', cursive",
          fontSize: '32px',
          fontWeight: 700,
          letterSpacing: '0.5px',
          textShadow: '0 2px 12px rgba(10, 35, 95, 0.5)',
          userSelect: 'none',
        }}>
          Innovation in Service
        </div>

        {/* ══════════════════════════════════════════════════════
            MAIN CONTENT SECTION
            ══════════════════════════════════════════════════════ */}
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 80px 20px',
          maxWidth: '1440px',
          width: '100%',
          margin: '0 auto',
          position: 'relative',
          zIndex: 10,
        }}>

          {/* ── LEFT SIDE: BRANDING & HEADLINE ── */}
          <div style={{ flex: '1 1 50%', maxWidth: '560px', paddingRight: '20px' }}>
            
            {/* Header: Seal + Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '26px' }}>
              <div style={{
                width: '84px',
                height: '84px',
                borderRadius: '50%',
                background: '#ffffff',
                padding: '2px',
                boxShadow: '0 8px 24px rgba(15, 30, 80, 0.25)',
                flexShrink: 0,
              }}>
                <img
                  src="/dll-seal.jpg"
                  alt="DLL Seal"
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'contain' }}
                />
              </div>

              <div style={{ borderLeft: '2px solid rgba(15, 35, 90, 0.28)', paddingLeft: '18px' }}>
                <div style={{
                  color: '#0f2766',
                  fontSize: '20px',
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: '-0.2px',
                }}>
                  Departmental Supply &amp;
                </div>
                <div style={{
                  color: '#1a56db',
                  fontSize: '23px',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-0.3px',
                }}>
                  Inventory Manager
                </div>
                <div style={{
                  color: '#1e3a8a',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  fontStyle: 'italic',
                  marginTop: '4px',
                }}>
                  Dalubhasaan ng Lungsod ng Lucena
                </div>
              </div>
            </div>

            {/* Tagline SMARTER • ORGANIZED • EFFICIENT */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '11px',
              fontWeight: 800,
              letterSpacing: '2.5px',
              color: '#0f2766',
              marginBottom: '16px',
              textTransform: 'uppercase',
            }}>
              <span>SMARTER</span>
              <span style={{ fontSize: '7px', opacity: 0.6 }}>●</span>
              <span>ORGANIZED</span>
              <span style={{ fontSize: '7px', opacity: 0.6 }}>●</span>
              <span>EFFICIENT</span>
            </div>

            {/* Big Hero Title */}
            <div style={{ marginBottom: '16px' }}>
              <h1 style={{
                fontSize: 'clamp(36px, 4.2vw, 54px)',
                lineHeight: 1.08,
                fontWeight: 900,
                color: '#0a1d4a',
                fontStyle: 'italic',
                letterSpacing: '-0.5px',
              }}>
                Manage Supplies.
              </h1>
              <h1 style={{
                fontSize: 'clamp(36px, 4.2vw, 54px)',
                lineHeight: 1.08,
                fontWeight: 900,
                color: '#0a1d4a',
                fontStyle: 'italic',
                letterSpacing: '-0.5px',
              }}>
                Empower <span style={{ color: '#1d63ed', position: 'relative' }}>
                  DLL.
                  <svg style={{ position: 'absolute', bottom: '-4px', left: 0, width: '100%', height: '8px' }} viewBox="0 0 100 8" preserveAspectRatio="none">
                    <path d="M0,6 Q50,0 100,5" stroke="#38bdf8" strokeWidth="3.5" fill="none" />
                  </svg>
                </span>
              </h1>
            </div>

            {/* Subtitle */}
            <p style={{
              fontSize: '14.5px',
              lineHeight: 1.55,
              color: '#0f2766',
              fontWeight: 600,
              maxWidth: '390px',
              marginBottom: '26px',
            }}>
              A modern inventory management system<br />
              for the Dalubhasaan ng Lungsod ng Lucena.
            </p>

          </div>

          {/* ── RIGHT SIDE: TRANSLUCENT FROSTED GLASS LOGIN CONTAINER ── */}
          <div style={{ flex: '0 0 auto', width: '420px', position: 'relative', marginTop: '12px' }}>
            
            <div className="glass-login-card" style={{ padding: '38px 34px 30px' }}>

              {/* Title Section */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <h2 style={{
                  fontSize: '28px',
                  fontWeight: 900,
                  color: '#0a1d4a',
                  letterSpacing: '-0.3px',
                  marginBottom: '6px',
                }}>
                  Welcome <span style={{ color: '#1d4ed8' }}>Back</span>
                </h2>
                <p style={{
                  fontSize: '13px',
                  color: '#334155',
                  fontWeight: 600,
                }}>
                  Sign in to access your DLL workspace.
                </p>
                {/* Blue center accent line */}
                <div style={{ width: '44px', height: '2.5px', background: '#2563eb', borderRadius: '4px', margin: '12px auto 0' }} />
              </div>

              {/* Error Message */}
              {error && (
                <div style={{
                  background: 'rgba(254, 242, 242, 0.9)',
                  border: '1px solid #fecaca',
                  color: '#dc2626',
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '12px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <span>⚠️</span> {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={submit}>
                
                {/* 1. Username Field */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '1px',
                    color: '#0f172a',
                    marginBottom: '6px',
                    textTransform: 'uppercase',
                  }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                    USERNAME
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="glass-pill-input"
                      placeholder="Enter your username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                </div>

                {/* 2. Password Field */}
                <div style={{ marginBottom: '12px' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '1px',
                    color: '#0f172a',
                    marginBottom: '6px',
                    textTransform: 'uppercase',
                  }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                    PASSWORD
                  </label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#475569' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="glass-pill-input"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      style={{
                        position: 'absolute',
                        right: '14px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#475569',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      {showPass ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                          <line x1="1" y1="23" x2="23" y2="23"/>
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* 3. Secure access note */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '11.5px',
                  marginBottom: '20px',
                  color: '#1e293b',
                  fontWeight: 500,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      <polyline points="9 12 11 14 15 10"/>
                    </svg>
                    <span>Secure account access</span>
                  </div>
                </div>

                {/* 4. Action Sign In Button */}
                <button
                  type="submit"
                  disabled={busy}
                  className="action-signin-btn"
                >
                  {busy ? (
                    'Signing in…'
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                        <polyline points="10 17 15 12 10 7"/>
                        <line x1="15" y1="12" x2="3" y2="12"/>
                      </svg>
                      <span>Sign in</span>
                      <span style={{ fontSize: '17px' }}>→</span>
                    </>
                  )}
                </button>
              </form>

              {/* 5. Card Footer Branding */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '24px',
                color: '#1e293b',
                fontSize: '11.5px',
                fontWeight: 700,
              }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.7)',
                  border: '1px solid rgba(147, 197, 253, 0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <span>DLL Inventory Management System</span>
              </div>

            </div>

          </div>

        </div>

        {/* ── Bottom Status Bar ── */}
        <div style={{
          position: 'relative',
          zIndex: 10,
          background: 'linear-gradient(90deg, #071533 0%, #0c2356 50%, #071533 100%)',
          padding: '11px 80px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid rgba(255, 255, 255, 0.12)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#bfdbfe',
            fontSize: '12px',
            fontWeight: 500,
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#38bdf8',
              display: 'inline-block',
              animation: 'pulseDot 2s infinite',
              boxShadow: '0 0 8px #38bdf8',
            }} />
            <span>Dalubhasaan ng Lungsod ng Lucena &nbsp;|&nbsp; IT Department</span>
          </div>

          <div style={{
            color: '#94a3b8',
            fontSize: '12px',
            fontStyle: 'italic',
            letterSpacing: '0.3px',
          }}>
            Building a Smarter, More Efficient DLL
          </div>
        </div>

      </div>
    </>
  )
}