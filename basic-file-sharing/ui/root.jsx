import { useState } from 'react'
import { createRoot } from 'react-dom/client'

import useWorker from '../lib/use-worker'

const getPathForFile = (file) => window.bridge.getPathForFile(file)

function App () {
  const { drives, addFile } = useWorker()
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
      addFile({ name: file.name, uri: filePath })
    }
  }

  const onAddFiles = (files) => {
    for (const file of files) {
      const filePath = getPathForFile(file)
      addFile({ name: file.name, uri: filePath })
    }
  }

  const totalFiles = drives.reduce((sum, d) => sum + d.info.files.length, 0)

  return (
    <div className='bg-neutral-950 text-neutral-100 min-h-screen font-sans antialiased'>
      <header className='px-6 py-4 border-b border-neutral-900 flex items-center justify-between'>
        <h1 className='text-base font-medium tracking-tight'>File Sharing</h1>
        <span className='text-xs text-neutral-500'>{drives.length} drive{drives.length === 1 ? '' : 's'} · {totalFiles} file{totalFiles === 1 ? '' : 's'}</span>
      </header>
      <div className='max-w-3xl mx-auto p-6 space-y-6'>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${dragging ? 'border-neutral-600 bg-neutral-900' : 'border-neutral-800 bg-neutral-900/50 hover:border-neutral-700'}`}
        >
          <p className='text-sm text-neutral-400'>
            Drop files into your drive, or <label htmlFor='fileInput' className='cursor-pointer text-neutral-100 underline'>browse</label>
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
          {drives.length === 0 ? (
            <div className='text-sm text-neutral-500 text-center py-12'>No drives yet.</div>
          ) : drives.map((drive, idx) => (
            <div key={idx} className='rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3'>
              <div className='flex items-center gap-2 mb-2'>
                <a className='text-sm font-medium text-neutral-100 hover:text-white hover:underline truncate' href={drive.info.uri}>
                  {drive.info.name}
                </a>
                {drive.info.isMyDrive && (
                  <span className='rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] uppercase tracking-wider text-neutral-400'>You</span>
                )}
              </div>
              {drive.info.files.length === 0 ? (
                <div className='text-xs text-neutral-500'>Empty drive.</div>
              ) : (
                <ul className='space-y-1'>
                  {drive.info.files.map((file, idx) => (
                    <li key={idx} className='text-sm'>
                      <a className='text-neutral-300 hover:text-neutral-100 hover:underline break-all' href={file.uri}>
                        {file.name}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
