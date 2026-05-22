import { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'

import useWorker from '../lib/use-worker'

function App () {
  const { invite, videos, messages, addMessage } = useWorker()
  const videoRef = useRef(null)
  const videosRef = useRef(videos)

  const [input, setInput] = useState('')
  const [inviteCopied, setInviteCopied] = useState(false)

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: true, audio: true })
      .then(stream => stream.getTracks().forEach(t => t.stop()))
      .catch(err => console.warn('camera/mic permission denied or unavailable:', err.message))
  }, [])

  useEffect(() => {
    videosRef.current = videos
  }, [videos])

  useEffect(() => {
    let stop = false
    const video = videoRef.current
    if (!video) return
    const mediaSource = new window.MediaSource()
    video.src = URL.createObjectURL(mediaSource)

    mediaSource.addEventListener('sourceopen', async () => {
      const sb = mediaSource.addSourceBuffer('video/mp4; codecs="avc1.640028"')
      let fragIdx = 0
      while (!stop) {
        const fragment = videosRef.current?.[fragIdx]
        if (!fragment) {
          await new Promise(resolve => setTimeout(resolve, 100))
          continue
        }
        const res = await fetch(fragment.info.link)
        const data = await res.arrayBuffer()
        sb.appendBuffer(data)
        await new Promise(resolve => sb.addEventListener('updateend', resolve, { once: true }))
        video.play()
        fragIdx += 1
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

  const onCopyInvite = async () => {
    if (!invite) return
    try {
      await navigator.clipboard.writeText(invite)
      setInviteCopied(true)
      setTimeout(() => setInviteCopied(false), 1500)
    } catch {}
  }

  return (
    <div className='bg-neutral-950 text-neutral-100 min-h-screen font-sans antialiased'>
      <header className='px-6 py-4 border-b border-neutral-900 flex items-center justify-between gap-4'>
        <h1 className='text-base font-medium tracking-tight'>Live Cam</h1>
        {invite && (
          <button
            onClick={onCopyInvite}
            title='Click to copy'
            className='rounded-full bg-neutral-900 border border-neutral-800 px-3 py-1 text-[11px] font-mono text-neutral-400 hover:text-neutral-100 hover:border-neutral-700 transition truncate max-w-md'
          >
            {inviteCopied ? 'Copied!' : `Invite: ${invite.slice(0, 16)}…`}
          </button>
        )}
      </header>
      <div className='max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2'>
          <div className='rounded-2xl border border-neutral-800 bg-neutral-900 overflow-hidden'>
            <video ref={videoRef} controls autoPlay className='w-full aspect-video bg-black' />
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
