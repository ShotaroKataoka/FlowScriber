import { useState } from 'react'
import './App.css'

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [duration, setDuration] = useState(0)

  const startRecording = async () => {
    setIsRecording(true)
    // TODO: Tauri command to start recording
    console.log('Recording started')
  }

  const stopRecording = async () => {
    setIsRecording(false)
    setDuration(0)
    // TODO: Tauri command to stop recording
    console.log('Recording stopped')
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

        <div className="controls">
          {!isRecording ? (
            <button onClick={startRecording} className="btn-start">
              Start Recording
            </button>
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
          <li>Screen Recording</li>
          <li>Click Detection</li>
          <li>Microphone Recording</li>
        </ul>
      </div>
    </div>
  )
}

export default App
