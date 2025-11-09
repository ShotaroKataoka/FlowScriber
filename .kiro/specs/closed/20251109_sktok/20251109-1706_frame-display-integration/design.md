# PowerPoint Generation - 詳細統合プラン

## 現状分析

### バックエンド（Rust/Tauri）
**実装済み**:
- ✅ SessionManager（録画・クリック検知統合）
- ✅ ScreenRecorder（ffmpeg経由）
- ✅ ClickDetector（rdev）
- ✅ VideoProcessor（フレーム抽出）
- ✅ Tauriコマンド（session, video）

**未実装**:
- ❌ PowerPointGenerator
- ❌ Exportコマンド

### フロントエンド（React/TypeScript）
**実装済み**:
- ✅ UI（世界トップクラスデザイン）
- ✅ TimelineCanvas（モックデータ）
- ✅ EmptyState

**未実装**:
- ❌ バックエンド連携（すべてモック）
- ❌ セッション管理
- ❌ フレーム表示
- ❌ Export機能

---

## 統合プラン

### Phase 1: バックエンド完成（PowerPoint生成）

#### 1.1 PowerPointGenerator実装
**ファイル**: `poc-tauri/src-tauri/src/core/pptx_generator.rs`

**実装内容**:
- PoCコードをベースに実装
- テンプレートPPTX展開
- スライド生成
- ZIP圧縮

**依存関係追加**:
```toml
# poc-tauri/src-tauri/Cargo.toml
zip = "0.6"
walkdir = "2.3"
```

#### 1.2 Exportコマンド実装
**ファイル**: `poc-tauri/src-tauri/src/commands/export.rs`

**実装内容**:
```rust
#[tauri::command]
pub async fn export_to_powerpoint(
    session_id: String,
    output_path: String,
) -> Result<String, String>
```

**処理フロー**:
1. セッションIDからフレーム情報取得
2. サムネイル画像パス取得
3. PowerPointGenerator呼び出し
4. 成功/失敗を返す

#### 1.3 テンプレート配置
**場所**: `poc-tauri/src-tauri/templates/dark_theme.pptx`

**実装**:
- powerpoint-agentのテンプレートをコピー
- ビルド時に含める設定

---

### Phase 2: フロントエンド統合（セッション管理）

#### 2.1 セッション管理Hook
**ファイル**: `poc-tauri/src/hooks/useSession.ts`

**実装内容**:
```typescript
export function useSession() {
  const startSession = async () => {
    await invoke('start_session');
  };
  
  const stopSession = async () => {
    const sessionId = await invoke('stop_session');
    return sessionId;
  };
  
  const getStatus = async () => {
    return await invoke('get_session_status');
  };
  
  return { startSession, stopSession, getStatus };
}
```

#### 2.2 フレーム取得Hook
**ファイル**: `poc-tauri/src/hooks/useFrames.ts`

**実装内容**:
```typescript
export function useFrames(sessionId: string | null) {
  const [frames, setFrames] = useState<Frame[]>([]);
  
  const loadFrames = async () => {
    if (!sessionId) return;
    const result = await invoke('process_session_frames', { sessionId });
    setFrames(result.frames);
  };
  
  return { frames, loadFrames };
}
```

#### 2.3 Export Hook
**ファイル**: `poc-tauri/src/hooks/useExport.ts`

**実装内容**:
```typescript
export function useExport() {
  const exportToPowerPoint = async (sessionId: string) => {
    const path = await save({
      defaultPath: 'presentation.pptx',
      filters: [{ name: 'PowerPoint', extensions: ['pptx'] }]
    });
    
    if (path) {
      await invoke('export_to_powerpoint', { sessionId, outputPath: path });
    }
  };
  
  return { exportToPowerPoint };
}
```

---

### Phase 3: UI統合

#### 3.1 EmptyState更新
**ファイル**: `poc-tauri/src/components/pages/EmptyState.tsx`

**変更内容**:
- モック削除
- `useSession`統合
- 実際の録画開始

#### 3.2 TimelineCanvas更新
**ファイル**: `poc-tauri/src/components/pages/TimelineCanvas.tsx`

**変更内容**:
- モックデータ削除
- `useFrames`統合
- 実際のフレーム表示
- `useExport`統合
- Exportボタン追加

#### 3.3 App.tsx更新
**ファイル**: `poc-tauri/src/App.tsx`

**変更内容**:
- セッション状態管理
- EmptyState ⇔ TimelineCanvas切り替え

---

## 実装順序

### Step 1: バックエンド（1-2時間）
1. ✅ 依存関係追加
2. ✅ PowerPointGenerator実装
3. ✅ Exportコマンド実装
4. ✅ テンプレート配置
5. ✅ ビルド確認

### Step 2: Hooks作成（30分）
1. ✅ useSession実装
2. ✅ useFrames実装
3. ✅ useExport実装

### Step 3: UI統合（1時間）
1. ✅ EmptyState更新
2. ✅ TimelineCanvas更新
3. ✅ App.tsx更新

### Step 4: E2Eテスト（30分）
1. ✅ 録画開始
2. ✅ クリック検知
3. ✅ フレーム表示
4. ✅ Export実行
5. ✅ PowerPoint確認

---

## 成功基準

- [ ] 録画開始→停止が動作
- [ ] フレームがUIに表示される
- [ ] Exportボタンでファイル保存ダイアログ
- [ ] PowerPointファイルが生成される
- [ ] PowerPointで正常に開ける
- [ ] 各スライドに画像が表示される

---

## リスク

### 高リスク
- **rdevのクラッシュ**: 既知の問題、データは保存される
- **パス解決**: テンプレートファイルのパス

### 中リスク
- **フレーム処理時間**: 大量のフレームで遅延
- **メモリ使用量**: 画像データの保持

### 対策
- エラーハンドリング強化
- ローディング表示
- 進行状況フィードバック

---
**Created**: 2025-11-09
