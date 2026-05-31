import { useEffect, useRef, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

type RecState = 'idle' | 'recording' | 'uploading' | 'done' | 'error'

function pickMimeType(): string | undefined {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ]
  for (const mt of candidates) {
    if (MediaRecorder.isTypeSupported(mt)) return mt
  }
  return undefined
}

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60).toString().padStart(2, '0')
  const s = Math.floor(secs % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function App() {
  const [state, setState] = useState<RecState>('idle')
  const [statusMsg, setStatusMsg] = useState('Listo para grabar.')
  const [language, setLanguage] = useState('')
  const [transcript, setTranscript] = useState('')
  const [detectedLang, setDetectedLang] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      stopTimer()
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function startTimer() {
    setElapsed(0)
    const start = Date.now()
    timerRef.current = window.setInterval(() => {
      setElapsed((Date.now() - start) / 1000)
    }, 250)
  }

  function stopTimer() {
    if (timerRef.current != null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  async function startRecording() {
    setTranscript('')
    setDetectedLang(null)
    setStatusMsg('Solicitando permiso de micrófono…')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mimeType = pickMimeType()
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      recorderRef.current = rec
      chunksRef.current = []

      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      rec.onstop = handleStop
      rec.start()

      setState('recording')
      setStatusMsg('Grabando…')
      startTimer()
    } catch (err) {
      console.error(err)
      setState('error')
      setStatusMsg(
        'No se pudo acceder al micrófono. Revisa los permisos del navegador.'
      )
    }
  }

  function stopRecording() {
    const rec = recorderRef.current
    if (rec && rec.state !== 'inactive') {
      rec.stop()
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    stopTimer()
  }

  async function handleStop() {
    const mimeType = recorderRef.current?.mimeType || 'audio/webm'
    const blob = new Blob(chunksRef.current, { type: mimeType })
    const url = URL.createObjectURL(blob)
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(url)

    setState('uploading')
    setStatusMsg('Enviando a la API…')

    const form = new FormData()
    const ext = mimeType.includes('mp4') ? 'm4a' : mimeType.includes('ogg') ? 'ogg' : 'webm'
    form.append('file', blob, `recording.${ext}`)

    const qs = language.trim() ? `?language=${encodeURIComponent(language.trim())}` : ''

    try {
      const res = await fetch(`${API_URL}/transcribe${qs}`, {
        method: 'POST',
        body: form,
      })
      if (!res.ok) {
        const detail = await res.text()
        throw new Error(`HTTP ${res.status}: ${detail}`)
      }
      const data = (await res.json()) as { text: string; language?: string | null }
      setTranscript(data.text || '(sin texto)')
      setDetectedLang(data.language ?? null)
      setState('done')
      setStatusMsg('Transcripción completada.')
    } catch (err) {
      console.error(err)
      setState('error')
      setStatusMsg(`Error al transcribir: ${(err as Error).message}`)
    }
  }

  const recording = state === 'recording'
  const busy = state === 'uploading'

  return (
    <main className="recorder">
      <h1>Grabar voz y transcribir</h1>

      <div className="config">
        <label>
          API URL
          <input type="text" value={API_URL} readOnly />
        </label>
        <label>
          Idioma (opcional)
          <input
            type="text"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            placeholder="es, en, fr… (vacío = autodetect)"
            disabled={recording || busy}
          />
        </label>
      </div>

      <div className="controls">
        <button
          type="button"
          className="primary"
          onClick={startRecording}
          disabled={recording || busy}
        >
          {recording ? 'Grabando…' : 'Grabar'}
        </button>
        <button
          type="button"
          onClick={stopRecording}
          disabled={!recording}
        >
          Detener
        </button>
        <div className="status-container">
          <div className='status-timer'>
            <span className={`status status-${state}`}>{statusMsg}</span>
            <span className="timer">{formatTime(elapsed)}</span>
          </div>
          {audioUrl && (
            <audio className="player" src={audioUrl} controls />
          )}
        </div>
      </div>


      <section className="result">
        <h2>Transcripción</h2>
        <pre className="transcript">{transcript || 'Esperando escuchar tu voz ;) ...'}</pre>
        {detectedLang && (
          <p className="detected-lang">Idioma detectado: <strong>{detectedLang}</strong></p>
        )}
      </section>
    </main>
  )
}

export default App
