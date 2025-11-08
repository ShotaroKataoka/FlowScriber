import { useState, useEffect } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { startRecording as startMicRecording, stopRecording as stopMicRecording } from 'tauri-plugin-mic-recorder-api'
import './App.css'

interface SessionResult {
  session_id: string  // SessionIdは文字列としてシリアライズされる
  video_path: string
  clicks_path: string
  audio_path: string | null
  click_count: number
}

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<SessionResult | null>(null)
  const [micEnabled, setMicEnabled] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let interval: number | undefined
    
    if (isRecording) {
      interval = setInterval(() => {
        setDuration(prev => prev + 1)
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRecording])

  const startRecording = async () => {
    try {
      setError(null)
      
      // Start session (includes screen recording and click detection)
      const result = await invoke<{ 0: string }>('start_session')
      console.log('Session started:', result)
      setSessionId(result[0])
      
      if (micEnabled) {
        await startMicRecording()
        console.log('Mic recording started')
      }
      
      setIsRecording(true)
      setDuration(0)
    } catch (err) {
      console.error('Failed to start recording:', err)
      setError(String(err))
    }
  }

  const stopRecording = async () => {
    try {
      setError(null)
      
      // Stop session
      const result = await invoke<SessionResult>('stop_session')
      console.log('Session stopped:', result)
      setLastResult(result)
      
      if (micEnabled) {
        await stopMicRecording()
        console.log('Mic recording stopped')
      }
      
      setIsRecording(false)
      setSessionId(null)
    } catch (err) {
      console.error('Failed to stop recording:', err)
      setError(String(err))
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="container">
      <h1>FlowScriber PoC</h1>
      
      <div className="card">
        <div className="status">
          <div className={`indicator ${isRecording ? 'recording' : ''}`} />
          <span>{isRecording ? 'Recording' : 'Ready'}</span>
        </div>
        
        {isRecording && (
          <div className="timer">
            {formatTime(duration)}
          </div>
        )}
        
        {sessionId && (
          <div className="session-info">
            Session: {sessionId}
          </div>
        )}
        
        <div className="controls">
          {!isRecording ? (
            <button onClick={startRecording} className="start-btn">
              Start Recording
            </button>
          ) : (
            <button onClick={stopRecording} className="stop-btn">
              Stop Recording
            </button>
          )}
        </div>
        
        <div className="settings">
          <label>
            <input
              type="checkbox"
              checked={micEnabled}
              onChange={(e) => setMicEnabled(e.target.checked)}
              disabled={isRecording}
            />
            Enable Microphone
          </label>
        </div>
        
        {error && (
          <div className="error">
            Error: {error}
          </div>
        )}
        
        {lastResult && (
          <div className="result">
            <h3>Last Session Result</h3>
            <p>Session ID: {lastResult.session_id}</p>
            <p>Clicks: {lastResult.click_count}</p>
            <p>Video: {lastResult.video_path}</p>
            <p>Clicks Data: {lastResult.clicks_path}</p>
            <button 
              onClick={async () => {
                try {
                  setError(null);
                  console.log('Processing frames for session:', lastResult.session_id);
                  const frames = await invoke<any[]>('process_session_frames', { 
                    sessionId: lastResult.session_id
                  });
                  console.log('Frames processed:', frames);
                  alert(`Processed ${frames.length} frames!`);
                } catch (err) {
                  console.error('Failed to process frames:', err);
                  setError('Failed to process frames: ' + String(err));
                }
              }}
            >
              Process Frames
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
