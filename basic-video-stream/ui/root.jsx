import { useState } from 'react'
import { createRoot } from 'react-dom/client'

import useWorker from '../lib/use-worker'

const getPathForFile = (file) => window.bridge.getPathForFile(file)

function App () {
  const { videos, messages, addVideo, addMessage } = useWorker()

  const [input, setInput] = useState('')
  const [playerId, setPlayerId] = useState()
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    onAddFiles(e.dataTransfer.files)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = () => setDragging(false)

  const handleSelect = (e) => {
    for (const file of e.target.files) {
      const filePath = getPathForFile(file)
      addVideo(filePath)
    }
  }

  const onAddFiles = (files) => {
    for (const file of files) {
      const filePath = getPathForFile(file)
      addVideo(filePath)
    }
  }

  const onSend = (videoId) => {
    const value = input.trim()
    if (!value) return
    addMessage({ text: value, info: { videoId } })
    setInput('')
  }

  return (
    <div className='bg-neutral-950 text-neutral-100 min-h-screen font-sans antialiased'>
      <header className='px-6 py-4 border-b border-neutral-900 flex items-center justify-between'>
        <h1 className='text-base font-medium tracking-tight'>Video Stream</h1>
        <span className='text-xs text-neutral-500'>{videos.length} video{videos.length === 1 ? '' : 's'}</span>
      </header>
      <div className='max-w-4xl mx-auto p-6 space-y-6'>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${dragging ? 'border-neutral-600 bg-neutral-900' : 'border-neutral-800 bg-neutral-900/50 hover:border-neutral-700'}`}
        >
          <p className='text-sm text-neutral-400'>
            Drop videos here, or <label htmlFor='fileInput' className='cursor-pointer text-neutral-100 underline'>browse</label>
          </p>
          <input
            type='file'
            multiple
            className='hidden'
            id='fileInput'
            onChange={handleSelect}
          />
        </div>

        <div className='space-y-3'>
          {videos.length === 0 ? (
            <div className='text-sm text-neutral-500 text-center py-12'>No videos yet.</div>
          ) : videos.map(video => {
            const comments = messages.filter(msg => msg.info.videoId === video.id)
            const isPlaying = playerId === video.id
            return (
              <div key={video.id} className='rounded-2xl border border-neutral-800 bg-neutral-900 overflow-hidden'>
                <div className='flex items-center justify-between px-4 py-3'>
                  <span className='text-sm text-neutral-200 truncate'>{video.name}</span>
                  <button
                    onClick={() => setPlayerId(prev => prev === video.id ? undefined : video.id)}
                    className='rounded-lg bg-neutral-800 text-neutral-200 px-3 py-1.5 text-xs font-medium hover:bg-neutral-700 transition'
                  >
                    {isPlaying ? 'Hide' : 'Play'}
                  </button>
                </div>
                {isPlaying && (
                  <div className='border-t border-neutral-800 px-4 py-4 space-y-4'>
                    <video className='w-full rounded-xl bg-black' controls src={video.info.link} autoPlay />
                    <form onSubmit={e => { e.preventDefault(); onSend(video.id) }} className='flex gap-2'>
                      <input
                        type='text'
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder='Type a comment...'
                        className='flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none transition'
                      />
                      <button
                        type='submit'
                        disabled={!input.trim()}
                        className='rounded-xl bg-white px-4 py-2 text-sm font-medium text-black hover:bg-neutral-200 disabled:opacity-30 transition'
                      >
                        Send
                      </button>
                    </form>
                    <div className='space-y-2'>
                      <div className='text-xs text-neutral-500'>{comments.length} comment{comments.length === 1 ? '' : 's'}</div>
                      {comments.map(msg => (
                        <div key={msg.id} className='rounded-xl bg-neutral-950 border border-neutral-800 px-3 py-2'>
                          <div className='flex items-baseline gap-2'>
                            <span className='text-sm font-medium text-neutral-200'>{msg.info.name}</span>
                            <span className='text-xs text-neutral-500'>{new Date(msg.info.at).toLocaleTimeString()}</span>
                          </div>
                          <p className='text-sm text-neutral-100 break-words'>{msg.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
