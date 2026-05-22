import FramedStream from 'framed-stream'
import ipcPipe from './ipc-pipe.js'
import { useEffect, useState } from 'react'

import HRPC from '../spec/hrpc/index.js'

const pipe = ipcPipe()
const stream = new FramedStream(pipe)
const rpc = new HRPC(stream)
stream.pause()

export default function useWorker () {
  const [drives, setDrives] = useState([])

  useEffect(() => {
    rpc.onDrives((data) => setDrives(data))
    stream.resume()
    return () => pipe.end()
  }, [])

  return {
    drives,
    addFile: (file) => rpc.addFile(file)
  }
}
