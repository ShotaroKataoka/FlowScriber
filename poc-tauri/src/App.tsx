import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { startRecording as startMicRecording, stopRecording as stopMicRecording } from 'tauri-plugin-mic-recorder-api'
import './App.css'

interface ClickEvent {
  timestamp: number
  x: number
  y: number
}

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const [clickCount, setClickCount] = useState(0)
  const [micEnabled, setMicEnabled] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let interval: number | undefined
    
    if (isRecording) {
      interval = setInterval(async () => {
        setDuration(prev => prev + 1)
        
        // Get click count
        try {
          const count = await invoke<number>('get_click_count')
          setClickCount(count)
        } catch (err) {
          console.error('Failed to get click count:', err)
        }
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRecording])

  const startRecording = async () => {
    try {
      // Start screen recording
      await invoke('start_screen_recording')
      console.log('Screen recording started')
      
      // Start click detection
      await invoke('start_recording')
      
      if (micEnabled) {
        await startMicRecording()
        console.log('Microphone recording started')
      }
      
      setIsRecording(true)
      setClickCount(0)
      setError(null)
      console.log('Recording started')
    } catch (err) {
      setError(String(err))
      console.error('Failed to start recording:', err)
    }
  }

  const stopRecording = async () => {
    try {
      // Stop screen recording
      const screenResult = await invoke<string>('stop_screen_recording')
      console.log('Screen recording stopped:', screenResult)
      
      // Stop click detection
      const clicks = await invoke<ClickEvent[]>('stop_recording')
      
      if (micEnabled) {
        const audioPath = await stopMicRecording()
        console.log('Microphone recording stopped. Audio saved to:', audioPath)
      }
      
      setIsRecording(false)
      setDuration(0)
      setError(null)
      console.log('Recording stopped. Clicks:', clicks)
      console.log(`Total clicks: ${clicks.length}`)
    } catch (err) {
      setError(String(err))
      console.error('Failed to stop recording:', err)
    }
  }

  return (
    <div className="container">
      <h1>FlowScriber PoC</h1>
      
      <div className="card">
        <div className="status">
          {isRecording ? (
            <div className="recording-indicator">
              <span className="dot"></span>
              Recording... {duration}s
            </div>
          ) : (
            <div>Ready to record</div>
          )}
        </div>

        {isRecording && (
          <div className="stats">
            <div className="stat">
              <span className="stat-label">Clicks detected:</span>
              <span className="stat-value">{clickCount}</span>
            </div>
            {micEnabled && (
              <div className="stat">
                <span className="stat-label">Microphone:</span>
                <span className="stat-value mic-active">🎤 Active</span>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="error">
            Error: {error}
          </div>
        )}

        <div className="controls">
          {!isRecording ? (
            <>
              <label className="mic-toggle">
                <input
                  type="checkbox"
                  checked={micEnabled}
                  onChange={(e) => setMicEnabled(e.target.checked)}
                />
                <span>Enable Microphone</span>
              </label>
              <button onClick={startRecording} className="btn-start">
                Start Recording
              </button>
            </>
          ) : (
            <button onClick={stopRecording} className="btn-stop">
              Stop Recording
            </button>
          )}
        </div>
      </div>

      <div className="info">
        <h3>PoC Features:</h3>
        <ul>
          <li>Screen Recording ✓ (ffmpeg)</li>
          <li>Click Detection ✓</li>
          <li>Microphone Recording ✓</li>
        </ul>
      </div>
    </div>
  )
}

export default App
