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

  const renderPlayer = () => {
    const video = videos.find(v => v.id === playerId)
    if (!video) return null
    const comments = messages.filter(msg => msg.info.videoId === video.id)
    return (
      <div className='space-y-4'>
        <button
          onClick={() => setPlayerId()}
          className='rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800 transition'
        >
          ← Back to gallery
        </button>
        <div className='rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800'>
          {video.type.startsWith('image/') ? (
            <img src={video.info.link} alt={video.name} className='w-full' />
          ) : (
            <video src={video.info.link} controls autoPlay className='w-full bg-black' />
          )}
        </div>
        <form onSubmit={e => { e.preventDefault(); onSend(video.id) }} className='flex gap-2'>
          <input
            type='text'
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder='Type a comment...'
            className='flex-1 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none transition'
          />
          <button
            type='submit'
            disabled={!input.trim()}
            className='rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-neutral-200 disabled:opacity-30 transition'
          >
            Send
          </button>
        </form>
        <div className='space-y-2'>
          <div className='text-xs text-neutral-500'>{comments.length} comment{comments.length === 1 ? '' : 's'}</div>
          {comments.map(msg => (
            <div key={msg.id} className='rounded-xl bg-neutral-900 border border-neutral-800 px-4 py-3'>
              <div className='flex items-baseline gap-2 mb-1'>
                <span className='text-sm font-medium text-neutral-200'>{msg.info.name}</span>
                <span className='text-xs text-neutral-500'>{new Date(msg.info.at).toLocaleTimeString()}</span>
              </div>
              <p className='text-sm text-neutral-100 break-words'>{msg.text}</p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderGallery = () => {
    if (videos.length === 0) {
      return <div className='text-sm text-neutral-500 text-center py-12'>No items yet.</div>
    }
    return (
      <div className='grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3'>
        {videos.map(video => (
          <button
            key={video.id}
            onClick={() => setPlayerId(video.id)}
            className='aspect-square overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 hover:border-neutral-600 transition group'
          >
            {video.type.startsWith('image/') ? (
              <img
                src={video.info.preview || video.info.link}
                alt={video.name}
                className='h-full w-full object-cover group-hover:scale-105 transition-transform'
              />
            ) : (
              <video src={video.info.link} className='h-full w-full object-cover' muted preload='metadata' />
            )}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className='bg-neutral-950 text-neutral-100 min-h-screen font-sans antialiased'>
      <header className='px-6 py-4 border-b border-neutral-900 flex items-center justify-between'>
        <h1 className='text-base font-medium tracking-tight'>Photo Backup</h1>
        <span className='text-xs text-neutral-500'>{videos.length} item{videos.length === 1 ? '' : 's'}</span>
      </header>
      <div className='max-w-5xl mx-auto p-6 space-y-6'>
        {!playerId && (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${dragging ? 'border-neutral-600 bg-neutral-900' : 'border-neutral-800 bg-neutral-900/50 hover:border-neutral-700'}`}
          >
            <p className='text-sm text-neutral-400'>
              Drop photos or videos here, or <label htmlFor='fileInput' className='cursor-pointer text-neutral-100 underline'>browse</label>
            </p>
            <input
              type='file'
              multiple
              className='hidden'
              id='fileInput'
              onChange={handleSelect}
            />
          </div>
        )}

        {playerId ? renderPlayer() : renderGallery()}
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
