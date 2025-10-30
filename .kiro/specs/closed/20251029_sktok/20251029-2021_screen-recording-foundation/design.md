# Design: 画面録画とクリック記録の基盤

## Architecture

```
Main Process
├── ScreenRecorder (画面録画)
├── EventCapture (クリック・キーボード検知)
└── SessionManager (セッション管理)
    ↕ IPC
Renderer Process
├── RecordPage (メイン画面)
└── FloatingWindow (録画中UI)
```

## Component Design

### ScreenRecorder (`src/main/recorder/screenRecorder.ts`)
```typescript
class ScreenRecorder {
  async startRecording(sessionId: string): Promise<void>
  async stopRecording(): Promise<string>
  isRecording(): boolean
  getRecordingDuration(): number
}
```
- `desktopCapturer` + `MediaRecorder` で実装
- H.264、30fps

### EventCapture (`src/main/recorder/eventCapture.ts`)
```typescript
class EventCapture {
  startCapture(sessionId: string): void
  stopCapture(): CaptureEvent[]
}
```
- `robotjs` でグローバルイベント監視
- ダブルクリック判定: 300ms以内は無視

### SessionManager (`src/main/storage/sessionManager.ts`)
```typescript
class SessionManager {
  createSession(): Session
  saveSession(session: Session): Promise<void>
  saveEvents(sessionId: string, events: CaptureEvent[]): Promise<void>
}
```
- セッションID: `YYYYMMDD-HHMMSS`
- ディレクトリ: `data/sessions/{sessionId}/`

## UI Design

### RecordPage
- 中央に「録画開始」ボタン
- アプリ名とバージョン表示

### FloatingWindow
- サイズ: 200x80px
- 常に最前面、半透明
- 録画時間（MM:SS）と停止ボタン

## IPC Channels
- `recorder:start` / `recorder:stop`
- `recording:started` / `recording:stopped`
- `recording:duration` (1秒ごと)

## Data Flow

### 録画開始
1. RecordPage → `recorder:start`
2. SessionManager.createSession()
3. ScreenRecorder.startRecording()
4. EventCapture.startCapture()
5. → `recording:started`
6. FloatingWindow表示

### 録画停止
1. FloatingWindow → `recorder:stop`
2. ScreenRecorder.stopRecording()
3. EventCapture.stopCapture()
4. SessionManager.saveEvents()
5. → `recording:stopped`
6. 「録画完了」表示
