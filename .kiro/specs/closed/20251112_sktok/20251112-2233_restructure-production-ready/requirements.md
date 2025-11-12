# Requirements: プロダクションレベルのディレクトリ構造への再編成
**Related SPECs**: restructure-production-ready

## Background & Context

### User Problems

FlowScriberはPOC（poc-tauri）として開発を開始し、継続的な実装により現在はプロダクトレベルの機能を持つアプリケーションに成長した。しかし、ディレクトリ構造がPOC時代のまま残っており、以下の問題が発生している：

1. **プロジェクト名の不一致**: ディレクトリ名が`poc-tauri`のままで、プロダクト名`FlowScriber`と乖離
2. **React側の構造問題**: 
   - `components/`が肥大化（27ファイル、5サブディレクトリ）
   - 機能別の整理が不十分で、関連ファイルが分散
   - 新機能追加時にどこに配置すべきか不明確
3. **不要ファイルの散在**: POC時代のテストファイル、ログファイル、poc-pptxディレクトリなどが残存
4. **保守性の低下**: ファイル数の増加により、目的のファイルを見つけにくい

### 現在のプロジェクト構造

```
.
├── poc-tauri/                    # ← プロダクト名と不一致
│   ├── src/                      # React側（43ファイル）
│   │   ├── components/           # 27ファイル、肥大化
│   │   │   ├── CommandPalette/   # 4ファイル
│   │   │   ├── common/           # 11ファイル
│   │   │   ├── layout/           # 2ファイル
│   │   │   ├── onboarding/       # 6ファイル
│   │   │   └── pages/            # 4ファイル
│   │   ├── hooks/                # 9ファイル
│   │   ├── types/                # 1ファイル
│   │   ├── utils/                # 3ファイル
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── src-tauri/src/            # Rust側（29ファイル）
│       ├── commands/             # 8ファイル（良好）
│       ├── core/                 # 13ファイル（良好）
│       ├── models/               # 7ファイル（良好）
│       └── swift/                # 4ファイル（良好）
├── poc-pptx/                     # ← POC時代の残骸
└── *.log, test_*.sh, test_*.rs   # ← 不要ファイル
```

### Related Issues

- 新機能追加時の配置場所の迷い
- コードレビュー時のファイル探索コスト
- 新規開発者のオンボーディング時の混乱

## Objectives

プロダクションレベルの保守性と拡張性を持つディレクトリ構造に再編成し、以下を実現する：

1. **明確な構造**: 機能別に整理され、ファイルの配置場所が自明
2. **高い保守性**: 関連ファイルが近接し、変更時の影響範囲が明確
3. **拡張性**: 新機能追加時の配置ルールが明確
4. **プロダクト名の一致**: ディレクトリ名がFlowScriberと一致

## Scope

### In Scope

1. **プロジェクトルート名変更**
   - `poc-tauri/` → `flowscriber/`（またはルート直下に展開）

2. **React側ディレクトリ構造の再編成**
   - features/ベースの構造に変更
   - 機能ごとにコンポーネント、フック、型を集約
   - 共通要素はshared/に配置

3. **不要ファイル・ディレクトリの削除**
   - `poc-pptx/`ディレクトリ
   - ルートレベルのテストファイル（`test_*.sh`, `test_*.rs`）
   - ログファイル（`*.log`）
   - POC時代の一時ファイル

4. **import文の一括更新**
   - 移動したファイルへのimport文を全て更新
   - ビルドエラーが発生しないことを確認

### Out of Scope

1. **コードロジックの変更**: ファイル内容は変更しない
2. **依存関係の変更**: package.json、Cargo.tomlは変更しない
3. **機能追加・削除**: 既存機能の追加・削除は行わない
4. **Rust側の構造変更**: 既に良好な構造のため変更不要
5. **設定ファイルの変更**: tauri.conf.json、vite.config.ts等は必要最小限のみ

## Detailed Requirements

### R1: プロジェクトルート名変更

**背景**: 現在のディレクトリ名`poc-tauri`はPOC時代の名残で、プロダクト名`FlowScriber`と乖離している。

**要件**:
- 現在のプロジェクト構造を確認し、以下のいずれかを選択：
  - Option A: `poc-tauri/` → `flowscriber/`にリネーム
  - Option B: `poc-tauri/`の内容をルート直下に展開（推奨）
- Option Bの場合、以下を実施：
  - `poc-tauri/src/` → `src/`
  - `poc-tauri/src-tauri/` → `src-tauri/`
  - `poc-tauri/package.json` → `package.json`
  - その他設定ファイルも同様に移動

**理由**: ルート直下に展開することで、標準的なTauriプロジェクト構造に準拠し、パス指定がシンプルになる。

### R2: React側ディレクトリ構造の再編成

**背景**: 現在の`components/`中心の構造は、機能が増えるにつれて関連ファイルが分散し、保守性が低下している。

**要件**: features/ベースの構造に再編成

#### 目標構造

```
src/
├── features/                    # 機能別ディレクトリ
│   ├── recording/              # 録画機能
│   │   ├── components/
│   │   │   ├── RecordingScreen.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── hooks/
│   │   │   └── useSession.ts
│   │   └── types/
│   │       └── recording.ts
│   │
│   ├── timeline/               # タイムライン編集機能
│   │   ├── components/
│   │   │   ├── TimelineCanvas.tsx
│   │   │   └── TimelineHeader.tsx
│   │   ├── hooks/
│   │   │   ├── useFrames.ts
│   │   │   ├── useEdits.ts
│   │   │   ├── useKeyboardNavigation.ts
│   │   │   └── useNavigation.ts
│   │   └── types/
│   │       └── timeline.ts
│   │
│   ├── projects/               # プロジェクト管理機能
│   │   ├── components/
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── ProjectSwitcher.tsx
│   │   │   └── SearchProjectsModal.tsx
│   │   ├── hooks/
│   │   │   ├── useProject.ts
│   │   │   └── useProjects.ts
│   │   └── types/
│   │       └── project.ts
│   │
│   ├── export/                 # エクスポート機能
│   │   └── hooks/
│   │       └── useExport.ts
│   │
│   ├── onboarding/             # オンボーディング機能
│   │   └── components/
│   │       ├── Onboarding.tsx
│   │       ├── WelcomeStep.tsx
│   │       ├── PermissionsStep.tsx
│   │       ├── PermissionStep.tsx
│   │       ├── CompletionStep.tsx
│   │       └── ProgressDots.tsx
│   │
│   ├── settings/               # 設定機能
│   │   └── components/
│   │       └── SettingsModal.tsx
│   │
│   └── command-palette/        # コマンドパレット機能
│       ├── components/
│       │   └── CommandPalette.tsx
│       ├── hooks/
│       │   └── useCommandPalette.ts
│       └── commands.ts
│
├── shared/                     # 共通要素
│   ├── components/             # 共通コンポーネント
│   │   ├── ui/                 # UIプリミティブ
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Checkbox.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Spinner.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   └── HighlightedText.tsx
│   │   └── layout/             # レイアウトコンポーネント
│   │       ├── AppLayout.tsx
│   │       ├── TabNavigation.tsx
│   │       ├── Background.tsx
│   │       └── CommandPalette.tsx
│   ├── hooks/                  # 共通フック
│   │   └── useDebounce.ts
│   └── utils/                  # ユーティリティ
│       ├── format.ts
│       ├── media.ts
│       └── store.ts
│
├── types/                      # グローバル型定義
│   └── index.ts
│
├── App.tsx
└── main.tsx
```

#### 移動マッピング

**recording機能**:
- `components/pages/RecordingScreen.tsx` → `features/recording/components/RecordingScreen.tsx`
- `components/pages/EmptyState.tsx` → `features/recording/components/EmptyState.tsx`
- `hooks/useSession.ts` → `features/recording/hooks/useSession.ts`

**timeline機能**:
- `components/pages/TimelineCanvas.tsx` → `features/timeline/components/TimelineCanvas.tsx`
- `components/pages/TimelineHeader.tsx` → `features/timeline/components/TimelineHeader.tsx`
- `hooks/useFrames.ts` → `features/timeline/hooks/useFrames.ts`
- `hooks/useEdits.ts` → `features/timeline/hooks/useEdits.ts`
- `hooks/useKeyboardNavigation.ts` → `features/timeline/hooks/useKeyboardNavigation.ts`
- `hooks/useNavigation.ts` → `features/timeline/hooks/useNavigation.ts`

**projects機能**:
- `components/common/ProjectCard.tsx` → `features/projects/components/ProjectCard.tsx`
- `components/common/ProjectSwitcher.tsx` → `features/projects/components/ProjectSwitcher.tsx`
- `components/CommandPalette/SearchProjectsModal.tsx` → `features/projects/components/SearchProjectsModal.tsx`
- `hooks/useProject.ts` → `features/projects/hooks/useProject.ts`
- `hooks/useProjects.ts` → `features/projects/hooks/useProjects.ts`
- `types/project.ts` → `features/projects/types/project.ts`

**export機能**:
- `hooks/useExport.ts` → `features/export/hooks/useExport.ts`

**onboarding機能**:
- `components/onboarding/*` → `features/onboarding/components/*`（6ファイル）

**settings機能**:
- `components/SettingsModal.tsx` → `features/settings/components/SettingsModal.tsx`

**command-palette機能**:
- `components/CommandPalette/CommandPalette.tsx` → `features/command-palette/components/CommandPalette.tsx`
- `components/CommandPalette/useCommandPalette.ts` → `features/command-palette/hooks/useCommandPalette.ts`
- `components/CommandPalette/commands.ts` → `features/command-palette/commands.ts`

**shared/components/ui/**:
- `components/common/Button.tsx` → `shared/components/ui/Button.tsx`
- `components/common/Card.tsx` → `shared/components/ui/Card.tsx`
- `components/common/Checkbox.tsx` → `shared/components/ui/Checkbox.tsx`
- `components/common/Modal.tsx` → `shared/components/ui/Modal.tsx`
- `components/common/Spinner.tsx` → `shared/components/ui/Spinner.tsx`
- `components/common/Toast.tsx` → `shared/components/ui/Toast.tsx`
- `components/common/ConfirmDialog.tsx` → `shared/components/ui/ConfirmDialog.tsx`
- `components/common/HighlightedText.tsx` → `shared/components/ui/HighlightedText.tsx`

**shared/components/layout/**:
- `components/layout/AppLayout.tsx` → `shared/components/layout/AppLayout.tsx`
- `components/layout/TabNavigation.tsx` → `shared/components/layout/TabNavigation.tsx`
- `components/common/Background.tsx` → `shared/components/layout/Background.tsx`
- `components/common/CommandPalette.tsx` → `shared/components/layout/CommandPalette.tsx`

**shared/hooks/**:
- `hooks/useDebounce.ts` → `shared/hooks/useDebounce.ts`

**shared/utils/**:
- `utils/*` → `shared/utils/*`（3ファイル）

**理由**: 
- 機能ごとに関連ファイルを集約することで、変更時の影響範囲が明確になる
- 新機能追加時の配置ルールが自明になる
- 機能の削除・移動が容易になる

### R3: 不要ファイル・ディレクトリの削除

**背景**: POC時代の残骸が散在し、プロジェクトの見通しを悪化させている。

**要件**: 以下を削除

1. **poc-pptxディレクトリ**: POC時代のPowerPoint生成実験用ディレクトリ
2. **テストファイル**: 
   - `poc-tauri/test_export_simple.sh`
   - `poc-tauri/test_export.rs`
   - `poc-tauri/test_video_processing.js`
   - `poc-tauri/src-tauri/test_frame_extraction.sh`
3. **ログファイル**:
   - `poc-tauri/outlook_mcp.log`
   - `outlook_mcp.log`（ルート）
4. **一時ディレクトリ**:
   - `poc-tauri/recordings/`（空の場合）
   - `poc-tauri/src-tauri/recordings/`（空の場合）

**理由**: 不要ファイルを削除することで、プロジェクトの見通しが改善され、誤って古いコードを参照するリスクが減少する。

### R4: import文の一括更新

**背景**: ファイル移動に伴い、全てのimport文を更新する必要がある。

**要件**:
1. 移動したファイルへのimport文を全て検索・更新
2. TypeScriptコンパイルエラーが発生しないことを確認
3. 相対パスから絶対パス（`@/`エイリアス）への変更を検討

**更新パターン例**:
```typescript
// Before
import { RecordingScreen } from './components/pages/RecordingScreen';
import { Button } from './components/common/Button';
import { useSession } from './hooks/useSession';

// After
import { RecordingScreen } from '@/features/recording/components/RecordingScreen';
import { Button } from '@/shared/components/ui/Button';
import { useSession } from '@/features/recording/hooks/useSession';
```

**理由**: import文の更新漏れはビルドエラーの原因となるため、慎重に実施する必要がある。

### R5: ビルド・動作確認

**背景**: ディレクトリ構造変更後、アプリケーションが正常に動作することを確認する必要がある。

**要件**:
1. TypeScriptコンパイルエラーがないことを確認（`npm run build`）
2. 開発サーバーが起動することを確認（`npm run tauri dev`）
3. 主要機能が動作することを確認：
   - 録画開始・停止
   - タイムライン表示
   - フレーム編集
   - エクスポート

**理由**: 構造変更がアプリケーションの動作に影響を与えないことを保証する。

## Non-Functional Requirements

### NFR1: 後方互換性

既存の機能は全て動作し続けること。ディレクトリ構造の変更のみで、ロジックは変更しない。

### NFR2: 段階的移行

一度に全てを変更せず、以下の順序で段階的に実施：
1. 不要ファイル削除
2. プロジェクトルート名変更
3. React側構造変更（機能単位で段階的に）
4. import文更新
5. ビルド・動作確認

### NFR3: Git履歴の保持

`git mv`コマンドを使用し、ファイルの移動履歴を保持すること。

---
**Created**: 2025-11-12
