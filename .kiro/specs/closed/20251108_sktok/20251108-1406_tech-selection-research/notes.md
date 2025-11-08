# Notes: 技術選定調査

**Parent SPEC**: 20251108-1404_migration-master-plan

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 14:06] 小SPEC-1作成

技術選定調査のSPECを作成。

**調査対象**:
1. Tauri (Rust + Web)
2. Flutter (Dart)
3. Electron (再検討)

**調査項目**:
- 画面録画（Mac/Windows）
- クリック検知（Mac/Windows）
- マイク録音（Mac/Windows）
- UI/UXの柔軟性
- パフォーマンス
- コミュニティ・将来性

**次のステップ**:
Tauriから調査開始

---
**Created**: 2025-11-08


### [2025-11-08 14:08] Tauri調査完了

**画面録画**:
- ✅ 実現可能（Mac/Windows）
- 実績: Cap (14.5k stars) - Loom代替のオープンソースプロジェクト
- Tauriで画面録画を実装済み
- `scap-*` cratesファミリーを使用（MIT License）

**クリック検知**:
- ✅ 実現可能（Mac/Windows）
- `rdev` Rustライブラリでグローバルキーボード・マウスイベント取得
- システムレベルのイベント監視が可能
- タイムスタンプ付きイベント記録可能

**マイク録音**:
- ✅ 実現可能（Mac/Windows）
- `tauri-plugin-mic-recorder` 公式プラグイン
- Tauri v2対応
- マイク録音とファイル保存をサポート

**UI/UX**:
- Web技術（React/Vue/Svelte/SolidJS）で柔軟なUI構築
- Capの実装例: SolidStart使用
- モダンなUIが実現可能

**パフォーマンス**:
- Rustベースで高速
- Electronより軽量（バイナリサイズ小）
- メモリ使用量も少ない

**コミュニティ・将来性**:
- GitHub: 82k+ stars（tauri-apps/tauri）
- 活発な開発（最新リリース: 2025年11月）
- 大規模プロジェクト（Cap等）での実績

**懸念点**:
- Rust学習コスト（ただしAI開発なので問題なし）
- 比較的新しい技術（2019年〜）

**総合評価**: ⭐⭐⭐⭐⭐
全ての必須機能が実現可能。実績もあり、最有力候補。


### [2025-11-08 14:10] Flutter調査完了

**画面録画**:
- ⚠️ 限定的に実現可能
- `desktop_screen_recorder` パッケージ（0.0.1、8ヶ月前公開）
- Mac/Windows/Linux対応
- H.264エンコード
- ⚠️ 懸念: バージョン0.0.1、ダウンロード数24、unverified uploader
- ⚠️ 成熟度が低い

**クリック検知**:
- ⚠️ Windows のみ実現可能
- `mouse_event` パッケージ（Windows専用）
- `keyboard_event` パッケージ（Windows専用）
- Windows SetWindowsHookEx API使用
- ❌ Mac対応のパッケージが見つからない

**マイク録音**:
- ✅ 実現可能（Mac/Windows）
- `record` パッケージ（人気パッケージ）
- `flutter_desktop_audio_recorder` パッケージ
- 複数のコーデック、ビットレート、サンプリングレート対応

**UI/UX**:
- Flutterウィジェットで柔軟なUI構築
- モダンなUIが実現可能
- 大量画像表示も得意

**パフォーマンス**:
- 高速なレンダリング
- メモリ管理も優秀

**コミュニティ・将来性**:
- GitHub: 165k+ stars（flutter/flutter）
- デスクトップ対応は比較的新しい（Stable: 2021年〜）
- モバイル中心、デスクトップはまだ成熟途上

**懸念点**:
- ❌ クリック検知がMacで実現不可能（致命的）
- ⚠️ 画面録画パッケージの成熟度が低い
- デスクトップ対応がまだ発展途上

**総合評価**: ⭐⭐
クリック検知がMacで実現できないため、要件を満たさない。


### [2025-11-08 14:11] Electron再調査完了

**画面録画**:
- ✅ 実現可能（Mac/Windows）
- `desktopCapturer` API（公式）
- navigator.mediaDevices.getUserMedia と組み合わせ
- 実績: 多数のスクリーンレコーダーアプリ
- ⚠️ Mac M1での不具合報告あり（Electron 32）

**クリック検知**:
- ⚠️ ネイティブモジュール問題が継続
- `robotjs`: ビルド問題が多数報告（2024年も継続）
- `iohook`: electron-rebuildで解決可能だが手間
- ⚠️ 一劳永逸の解決策がない（中国語記事でも指摘）
- 代替案: Web APIのみ使用（アプリ内イベントのみ）

**マイク録音**:
- ✅ 実現可能（Mac/Windows）
- navigator.mediaDevices.getUserMedia（Web API）
- `electron-audio-loopback` プラグイン
- 権限管理が必要（macOS）

**UI/UX**:
- Web技術（React/Vue/Svelte）で柔軟なUI構築
- モダンなUIが実現可能
- 豊富なライブラリ

**パフォーマンス**:
- ⚠️ メモリ使用量が大きい（Chromiumベース）
- ⚠️ バイナリサイズが大きい（100MB+）
- 起動速度は遅め

**コミュニティ・将来性**:
- GitHub: 114k+ stars（electron/electron）
- 非常に成熟した技術
- 多数の実績（VS Code、Slack、Discord等）

**懸念点**:
- ⚠️ ネイティブモジュール（robotjs/iohook）のビルド問題が未解決
- ⚠️ メモリ・バイナリサイズが大きい
- 以前の移行理由（ネイティブモジュール問題）が解決していない

**総合評価**: ⭐⭐⭐
画面録画・マイク録音は問題ないが、クリック検知のネイティブモジュール問題が依然として存在。
以前Pythonに移行した理由が解決されていない。


### [2025-11-08 14:11] 技術比較表と推薦

## 技術比較表

| 評価軸 | 重要度 | Tauri | Flutter | Electron |
|--------|--------|-------|---------|----------|
| **必須機能** |
| 画面録画（Mac） | 必須 | ✅ Cap実績 | ⚠️ 0.0.1パッケージ | ✅ 公式API |
| 画面録画（Windows） | 必須 | ✅ Cap実績 | ⚠️ 0.0.1パッケージ | ✅ 公式API |
| クリック検知（Mac） | 必須 | ✅ rdev | ❌ パッケージなし | ⚠️ ビルド問題 |
| クリック検知（Windows） | 必須 | ✅ rdev | ✅ パッケージあり | ⚠️ ビルド問題 |
| マイク録音（Mac） | 必須 | ✅ 公式プラグイン | ✅ パッケージあり | ✅ Web API |
| マイク録音（Windows） | 必須 | ✅ 公式プラグイン | ✅ パッケージあり | ✅ Web API |
| **UI/UX** |
| UI柔軟性 | 高 | ⭐⭐⭐⭐⭐ Web技術 | ⭐⭐⭐⭐ Flutter | ⭐⭐⭐⭐⭐ Web技術 |
| モダンなルック | 高 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **パフォーマンス** |
| メモリ使用量 | 高 | ⭐⭐⭐⭐⭐ 軽量 | ⭐⭐⭐⭐ | ⭐⭐ 重い |
| バイナリサイズ | 中 | ⭐⭐⭐⭐⭐ 小 | ⭐⭐⭐⭐ | ⭐⭐ 100MB+ |
| 起動速度 | 中 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **開発体験** |
| 学習コスト | 低（AI） | - | - | - |
| 実装の容易さ | 中 | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **エコシステム** |
| コミュニティ | 高 | ⭐⭐⭐⭐ 82k stars | ⭐⭐⭐⭐⭐ 165k stars | ⭐⭐⭐⭐⭐ 114k stars |
| 成熟度 | 高 | ⭐⭐⭐ 2019〜 | ⭐⭐⭐ Desktop新しい | ⭐⭐⭐⭐⭐ 非常に成熟 |
| 実績 | 高 | ⭐⭐⭐⭐ Cap等 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ VS Code等 |
| **総合評価** | - | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ |

## 推薦: Tauri

### 推薦理由

**1. 全ての必須機能が確実に実現可能**
- 画面録画: Cap（14.5k stars）で実証済み
- クリック検知: rdevでMac/Windows両対応
- マイク録音: 公式プラグインで安定

**2. Flutterは要件を満たさない**
- ❌ クリック検知がMacで実現不可能（致命的）
- 画面録画パッケージも未成熟

**3. Electronは以前の問題が未解決**
- ネイティブモジュール（robotjs/iohook）のビルド問題が継続
- 以前Pythonに移行した理由が解決されていない
- メモリ・バイナリサイズも大きい

**4. Tauriの優位性**
- Rustベースで高速・軽量
- Web技術でモダンなUI
- 実績あり（Cap等の大規模プロジェクト）
- クロスプラットフォーム対応
- CustomTkinterの制限を完全に回避

### 次のステップ

小SPEC-2でTauriのPoC実装を推奨。
- 画面録画の基本機能
- クリック検知（rdev）
- マイク録音（公式プラグイン）
- 簡易UI

これで実現可能性を最終確認。


### [2025-11-08 14:14] Tauri実装方針の深掘り調査

現在のPython実装とproduct.mdの将来構想を踏まえて、Tauriでの実装方針を検討。

## 現在の実装構造（Python）

**アーキテクチャ**:
- GUI層: CustomTkinter
- 録画層: mss + cv2 + pynput + pyaudio
- 処理層: cv2 + PIL + python-pptx
- ストレージ層: JSON + ファイルシステム
- サービス層: boto3（AWS Transcribe）

**データフロー**:
1. 録画開始 → 画面キャプチャ + 音声録音 + イベント記録
2. 録画停止 → 動画保存 + events.json保存
3. 編集 → 動画プレビュー + 画像一覧表示
4. PowerPoint生成 → 選択画像からPPTX生成

## Tauriでの実装方針を調査

次の観点で深掘り:
1. アーキテクチャ設計（Rust backend + Web frontend）
2. 各機能の実装方法
3. データ管理
4. 将来拡張性（AI機能、クラウド同期等）


## Tauri実装方針の詳細

### アーキテクチャ設計

**基本構成**:
```
Frontend (Web)          Backend (Rust)
├─ React/Vue/Svelte    ├─ Tauri Commands (IPC)
├─ UI Components       ├─ Screen Recorder
├─ State Management    ├─ Event Capture (rdev)
└─ Video Player        ├─ Audio Recorder
                       ├─ Frame Extractor
                       ├─ PPTX Generator
                       └─ Session Manager
```

**通信方式**:
1. **Command**: Frontend → Backend（リクエスト/レスポンス）
   - 例: `start_recording()`, `stop_recording()`, `generate_pptx()`
2. **Event**: Backend → Frontend（Pub/Sub）
   - 例: `recording_progress`, `frame_extracted`, `pptx_generated`
3. **Channel**: ストリーミングデータ
   - 例: リアルタイム録画状態

### 各機能の実装方法

#### 1. 画面録画
**Rust Backend**:
- Capの`scap-*` cratesを参考（MIT License）
- または独自実装（Mac: ScreenCaptureKit、Windows: DXGI）
- 録画スレッドで非同期処理
- 進捗をEventで通知

**Frontend**:
- 録画開始/停止ボタン
- 経過時間表示（Eventで更新）
- 録画状態インジケーター

#### 2. クリック検知
**Rust Backend**:
- `rdev` crateでグローバルイベント監視
- タイムスタンプ付きでJSON保存
- 録画と同期

**Frontend**:
- 検知したイベント数を表示（オプション）

#### 3. マイク録音
**Rust Backend**:
- `tauri-plugin-mic-recorder`使用
- 録画と同期して開始/停止
- 音声ファイル保存

**Frontend**:
- 録音ON/OFFトグル

#### 4. 動画処理
**Rust Backend**:
- `ffmpeg-next` crateでフレーム抽出
- または`opencv` crateを使用
- 並列処理で高速化

**Frontend**:
- 進捗バー表示

#### 5. 動画プレビュー
**Frontend**:
- HTML5 `<video>`タグ
- カスタムコントロール（再生/一時停止/シーク）
- Tauri File System APIでローカル動画読み込み

#### 6. 画像一覧表示
**Frontend**:
- React/Vue/Svelteで画像グリッド
- ページング（50枚/ページ）
- 仮想スクロール（将来的に）
- チェックボックスで選択

#### 7. PowerPoint生成
**Rust Backend**:
- `msoffice_pptx` crate（読み込みのみ）
- または`openxml-office`（C#だが参考に）
- ⚠️ Rustの成熟したPPTX生成ライブラリが少ない
- **代替案**: Python scriptをsidecarとして呼び出し

### データ管理

**セッションデータ**:
```rust
struct Session {
    id: String,
    start_time: DateTime<Utc>,
    end_time: Option<DateTime<Utc>>,
    video_path: PathBuf,
    audio_path: Option<PathBuf>,
    events: Vec<ClickEvent>,
    screenshots: Vec<Screenshot>,
}
```

**保存形式**:
- JSON（メタデータ）
- MP4（動画）
- WAV/MP3（音声）
- PNG（スクリーンショット）

**ストレージ**:
- Tauri File System API
- `data/sessions/` ディレクトリ
- SQLite（将来的に、複雑なクエリ用）

### 将来拡張性

#### AI機能
**音声文字起こし**:
- Rust Backend: AWS SDK for Rust (`aws-sdk-transcribe`)
- または OpenAI Whisper API
- 非同期処理

**自動説明文生成**:
- OpenAI API / Claude API
- スクリーンショット + 音声テキスト → 説明文

#### クラウド同期
- Tauri HTTP Client
- REST API / GraphQL
- セッションデータのアップロード/ダウンロード

#### プラグインシステム
- Tauri Plugin API
- カスタム処理の追加

### 技術スタック推奨

**Frontend**:
- **React** + TypeScript（Capと同じ、実績あり）
- または **SolidJS**（Capのdesktopアプリで使用、軽量）
- TailwindCSS（スタイリング）
- Zustand / Jotai（状態管理）

**Backend (Rust)**:
- `tauri` 2.0
- `scap` or 独自実装（画面録画）
- `rdev`（クリック検知）
- `tauri-plugin-mic-recorder`（マイク録音）
- `ffmpeg-next` or `opencv`（動画処理）
- `serde` + `serde_json`（データシリアライズ）
- `tokio`（非同期ランタイム）

**PowerPoint生成の課題**:
- Rustの成熟したライブラリが少ない
- **推奨**: Python scriptをTauri sidecarとして実行
  - `python-pptx`を使用
  - Tauri Command経由で呼び出し

### Capとの違い

**Cap**:
- Loom代替（動画共有プラットフォーム）
- Web版 + Desktop版
- クラウド中心

**FlowScriber**:
- 操作手順書作成ツール
- Desktop専用
- ローカル完結（クラウドは将来的）
- PowerPoint生成が必須

### 実装の優先順位

**Phase 1 (PoC)**:
1. 画面録画（基本機能）
2. クリック検知
3. マイク録音
4. 簡易UI

**Phase 2 (MVP)**:
5. 動画プレビュー
6. フレーム抽出
7. 画像一覧表示
8. PowerPoint生成

**Phase 3 (拡張)**:
9. プロジェクト管理
10. 設定管理
11. AI機能

### 懸念点と対策

**懸念1: PowerPoint生成**
- Rustライブラリが未成熟
- 対策: Python sidecar使用

**懸念2: 動画処理の複雑さ**
- FFmpegの依存関係
- 対策: Capの実装を参考、または静的リンク

**懸念3: クロスプラットフォーム対応**
- Mac/Windowsで異なるAPI
- 対策: 条件付きコンパイル、プラットフォーム別実装

**懸念4: 学習コスト**
- Rust + Tauri
- 対策: AI開発なので問題なし、Capを参考に
