import { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'

import useWorker from '../lib/use-worker'

// WebM/VP8 is the only format Chromium's MediaRecorder reliably encodes today.
// MP4/H.264 reports isTypeSupported=true but emits empty chunks.
const RECORDER_MIME = 'video/webm; codecs="vp8"'
const TIMESLICE_MS = 1000

function App () {
  const { invite, role, videos, messages, addMessage, addFragment } = useWorker()
  const videoRef = useRef(null)
  const videosRef = useRef(videos)
  const recorderRef = useRef(null)
  const previewRef = useRef(null)

  const [input, setInput] = useState('')
  const [inviteCopied, setInviteCopied] = useState(false)
  const [captureError, setCaptureError] = useState(null)

  useEffect(() => {
    videosRef.current = videos
  }, [videos])

  // Capture: only the creator records and uploads fragments to the autobase.
  useEffect(() => {
    if (role !== 'creator') return
    let stream
    let stopped = false
    ;(async () => {
      try {
        if (!window.MediaRecorder || !window.MediaRecorder.isTypeSupported(RECORDER_MIME)) {
          throw new Error('MediaRecorder does not support ' + RECORDER_MIME)
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        if (stopped) {
          stream.getTracks().forEach(t => t.stop())
          return
        }
        // Hidden preview keeps Chromium pumping frames into the stream.
        if (previewRef.current) {
          previewRef.current.srcObject = stream
          previewRef.current.play().catch(() => {})
        }
        const recorder = new window.MediaRecorder(stream, { mimeType: RECORDER_MIME })
        recorderRef.current = recorder
        let firstUpload = false
        recorder.ondataavailable = async (e) => {
          if (!e.data || e.data.size === 0) return
          if (!firstUpload) {
            console.log('[live-cam] first chunk encoded, ' + e.data.size + ' bytes')
            firstUpload = true
          }
          const buf = new Uint8Array(await e.data.arrayBuffer())
          addFragment(buf)
        }
        recorder.onerror = (e) => {
          console.error('[live-cam] recorder error:', e?.error?.message || e)
          setCaptureError(e?.error?.message || 'recorder error')
        }
        recorder.start(TIMESLICE_MS)
      } catch (err) {
        console.error('[live-cam] capture error:', err.message)
        setCaptureError(err.message)
      }
    })()
    return () => {
      stopped = true
      try { recorderRef.current?.stop() } catch {}
      recorderRef.current = null
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [role])

  // Playback: append replicated fragments to the MediaSource in order.
  useEffect(() => {
    let stop = false
    const video = videoRef.current
    if (!video) return
    const mediaSource = new window.MediaSource()
    video.src = URL.createObjectURL(mediaSource)

    mediaSource.addEventListener('sourceopen', async () => {
      if (!window.MediaSource.isTypeSupported(RECORDER_MIME)) {
        console.error('[playback] MediaSource cannot decode ' + RECORDER_MIME)
        return
      }
      const sb = mediaSource.addSourceBuffer(RECORDER_MIME)
      let fragIdx = 0
      while (!stop) {
        const fragment = videosRef.current?.[fragIdx]
        if (!fragment) {
          await new Promise(resolve => setTimeout(resolve, 100))
          continue
        }
        try {
          const res = await fetch(fragment.info.link)
          const data = await res.arrayBuffer()
          sb.appendBuffer(data)
          await new Promise(resolve => sb.addEventListener('updateend', resolve, { once: true }))
          video.play().catch(() => {})
          fragIdx += 1
        } catch (err) {
          console.warn('playback fragment failed:', err.message)
          await new Promise(resolve => setTimeout(resolve, 250))
        }
      }
    })
    return () => {
      stop = true
    }
  }, [])

  const onSend = () => {
    const value = input.trim()
    if (!value) return
    addMessage(value)
    setInput('')
  }

  const onCopyInvite = () => {
    if (!invite) return
    window.bridge.writeClipboard(invite)
    setInviteCopied(true)
    setTimeout(() => setInviteCopied(false), 1500)
  }

  return (
    <div className='bg-neutral-950 text-neutral-100 min-h-screen font-sans antialiased'>
      <header className='px-6 py-4 border-b border-neutral-900 flex items-center gap-3'>
        <h1 className='text-base font-medium tracking-tight'>Live Cam</h1>
        {role && (
          <span className='rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] uppercase tracking-wider text-neutral-400'>
            {role}
          </span>
        )}
        {role === 'creator' && !captureError && (
          <span className='ml-auto inline-flex items-center gap-1.5 text-xs text-neutral-400'>
            <span className='inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse' />
            Recording
          </span>
        )}
      </header>
      {invite && (
        <div className='px-6 py-3 border-b border-neutral-900 bg-neutral-900/30'>
          <div className='flex items-center justify-between mb-1.5'>
            <div className='text-[10px] uppercase tracking-wider text-neutral-500'>Invite</div>
            <button
              onClick={onCopyInvite}
              className='inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-100 transition'
            >
              {inviteCopied ? (
                <>
                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                    <polyline points='20 6 9 17 4 12'/>
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                    <rect x='9' y='9' width='13' height='13' rx='2' ry='2'/>
                    <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'/>
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
          <code className='block font-mono text-xs text-neutral-300 break-all leading-relaxed select-all'>{invite}</code>
        </div>
      )}
      {captureError && (
        <div className='px-6 py-2 border-b border-rose-900/50 bg-rose-950/40 text-xs text-rose-300'>
          Capture failed: {captureError}
        </div>
      )}
      {/* Off-screen preview keeps the camera stream actively decoded so MediaRecorder gets frames. */}
      <video ref={previewRef} autoPlay muted playsInline style={{ position: 'absolute', left: -9999, top: -9999, width: 1, height: 1 }} />
      <div className='max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2'>
          <div className='rounded-2xl border border-neutral-800 bg-neutral-900 overflow-hidden'>
            <video ref={videoRef} controls autoPlay muted className='w-full aspect-video bg-black' />
          </div>
        </div>
        <aside className='rounded-2xl border border-neutral-800 bg-neutral-900 p-4 flex flex-col gap-3 max-h-[80vh]'>
          <div className='flex items-center justify-between'>
            <h2 className='text-sm font-medium text-neutral-200'>Chat</h2>
            <span className='text-xs text-neutral-500'>{messages.length}</span>
          </div>
          <div className='flex-1 overflow-y-auto space-y-2 min-h-0'>
            {messages.length === 0 ? (
              <div className='text-xs text-neutral-500 text-center py-8'>No messages yet.</div>
            ) : messages.map(msg => (
              <div key={msg.id} className='rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2'>
                <div className='flex items-baseline gap-2'>
                  <span className='text-sm font-medium text-neutral-200'>{msg.info.name}</span>
                  <span className='text-xs text-neutral-500'>{new Date(msg.info.at).toLocaleTimeString()}</span>
                </div>
                <p className='text-sm text-neutral-100 break-words'>{msg.text}</p>
              </div>
            ))}
          </div>
          <form onSubmit={e => { e.preventDefault(); onSend() }} className='flex gap-2'>
            <input
              type='text'
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder='Type a comment...'
              className='flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none transition'
            />
            <button
              type='submit'
              disabled={!input.trim()}
              className='rounded-xl bg-white px-4 py-2 text-sm font-medium text-black hover:bg-neutral-200 disabled:opacity-30 transition'
            >
              Send
            </button>
          </form>
        </aside>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
