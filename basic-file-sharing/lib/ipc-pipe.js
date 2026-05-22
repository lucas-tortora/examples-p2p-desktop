import { Duplex } from 'streamx'

const SPECIFIER = '/workers/index.js'

class IPCDuplex extends Duplex {
  constructor () {
    super()
    this._offData = window.bridge.onWorkerIPC(SPECIFIER, (data) => {
      this.push(data)
    })
    this._offExit = window.bridge.onWorkerExit(SPECIFIER, () => {
      this.push(null)
    })
  }

  _write (chunk, cb) {
    window.bridge.writeWorkerIPC(SPECIFIER, chunk).then(() => cb(), cb)
  }

  _destroy (cb) {
    this._offData?.()
    this._offExit?.()
    cb(null)
  }
}

let started = false

export default function ipcPipe () {
  const pipe = new IPCDuplex()
  if (!started) {
    started = true
    window.bridge.startWorker(SPECIFIER)
  }
  return pipe
}
