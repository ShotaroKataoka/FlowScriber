# Design: プロダクションレベルのディレクトリ構造への再編成
**Related SPECs**: restructure-production-ready

## Overview

FlowScriberのディレクトリ構造をPOCレベルからプロダクションレベルに再編成する。主な変更点は以下：

1. プロジェクトルートを`poc-tauri/`からルート直下に展開
2. React側をfeatures/ベースの構造に変更
3. 不要ファイル・ディレクトリの削除
4. import文の一括更新

## Architecture Decision

### AD1: Features-Based Structure for React

**Decision**: React側をfeatures/ベースの構造に変更

**Rationale**:
- **Colocation**: 関連ファイル（コンポーネント、フック、型）を機能ごとに集約
- **Scalability**: 新機能追加時の配置ルールが明確
- **Maintainability**: 機能単位での変更・削除が容易
- **Team Collaboration**: 機能ごとに担当を分けやすい

**Alternatives Considered**:
1. **Component-Based Structure**: 現状維持
   - ❌ ファイル数増加で保守性低下
   - ❌ 関連ファイルが分散
2. **Atomic Design**: atoms/molecules/organisms/templates/pages
   - ❌ FlowScriberの規模には過剰
   - ❌ 抽象度の判断が難しい

**Trade-offs**:
- ✅ 機能ごとの凝集度が高い
- ✅ 新機能追加が容易
- ⚠️ 共通コンポーネントの判断が必要（shared/に配置）

### AD2: Project Root Flattening

**Decision**: `poc-tauri/`の内容をルート直下に展開

**Rationale**:
- **Standard Structure**: Tauri公式の標準構造に準拠
- **Simpler Paths**: パス指定がシンプルになる
- **Product Name Alignment**: POC名残を排除

**Alternatives Considered**:
1. **Rename to flowscriber/**: `poc-tauri/` → `flowscriber/`
   - ❌ 標準構造から逸脱
   - ❌ パスが1階層深くなる

**Trade-offs**:
- ✅ 標準的な構造
- ✅ パスがシンプル
- ⚠️ ルート直下のファイル数が増加（設定ファイル等）

### AD3: Absolute Imports with @ Alias

**Decision**: 相対パスから絶対パス（`@/`エイリアス）に変更

**Rationale**:
- **Readability**: import文が読みやすい
- **Refactoring**: ファイル移動時のimport更新が不要
- **IDE Support**: 補完が効きやすい

**Configuration**:
```json
// tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

```typescript
// vite.config.ts
import path from 'path';

export default {
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
}
```

**Trade-offs**:
- ✅ import文が明確
- ✅ リファクタリングが容易
- ⚠️ 設定ファイルの変更が必要

## Directory Structure Design

### Final Structure

```
flowscriber/                      # プロジェクトルート
├── .kiro/                        # SPEC管理
├── src/                          # React側
│   ├── features/                 # 機能別ディレクトリ
│   │   ├── recording/           # 録画機能
│   │   │   ├── components/
│   │   │   │   ├── RecordingScreen.tsx
│   │   │   │   └── EmptyState.tsx
│   │   │   └── hooks/
│   │   │       └── useSession.ts
│   │   │
│   │   ├── timeline/            # タイムライン編集機能
│   │   │   ├── components/
│   │   │   │   ├── TimelineCanvas.tsx
│   │   │   │   └── TimelineHeader.tsx
│   │   │   └── hooks/
│   │   │       ├── useFrames.ts
│   │   │       ├── useEdits.ts
│   │   │       ├── useKeyboardNavigation.ts
│   │   │       └── useNavigation.ts
│   │   │
│   │   ├── projects/            # プロジェクト管理機能
│   │   │   ├── components/
│   │   │   │   ├── ProjectCard.tsx
│   │   │   │   ├── ProjectSwitcher.tsx
│   │   │   │   └── SearchProjectsModal.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useProject.ts
│   │   │   │   └── useProjects.ts
│   │   │   └── types/
│   │   │       └── project.ts
│   │   │
│   │   ├── export/              # エクスポート機能
│   │   │   └── hooks/
│   │   │       └── useExport.ts
│   │   │
│   │   ├── onboarding/          # オンボーディング機能
│   │   │   └── components/
│   │   │       ├── Onboarding.tsx
│   │   │       ├── WelcomeStep.tsx
│   │   │       ├── PermissionsStep.tsx
│   │   │       ├── PermissionStep.tsx
│   │   │       ├── CompletionStep.tsx
│   │   │       └── ProgressDots.tsx
│   │   │
│   │   ├── settings/            # 設定機能
│   │   │   └── components/
│   │   │       └── SettingsModal.tsx
│   │   │
│   │   └── command-palette/     # コマンドパレット機能
│   │       ├── components/
│   │       │   └── CommandPalette.tsx
│   │       ├── hooks/
│   │       │   └── useCommandPalette.ts
│   │       └── commands.ts
│   │
│   ├── shared/                  # 共通要素
│   │   ├── components/
│   │   │   ├── ui/              # UIプリミティブ
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Checkbox.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Spinner.tsx
│   │   │   │   ├── Toast.tsx
│   │   │   │   ├── ConfirmDialog.tsx
│   │   │   │   └── HighlightedText.tsx
│   │   │   └── layout/          # レイアウトコンポーネント
│   │   │       ├── AppLayout.tsx
│   │   │       ├── TabNavigation.tsx
│   │   │       ├── Background.tsx
│   │   │       └── CommandPalette.tsx
│   │   ├── hooks/
│   │   │   └── useDebounce.ts
│   │   └── utils/
│   │       ├── format.ts
│   │       ├── media.ts
│   │       └── store.ts
│   │
│   ├── types/                   # グローバル型定義
│   │   └── index.ts
│   │
│   ├── assets/                  # 静的アセット
│   ├── App.tsx
│   ├── main.tsx
│   ├── App.css
│   └── index.css
│
├── src-tauri/                   # Rust側（変更なし）
│   ├── src/
│   │   ├── commands/            # Tauriコマンド
│   │   ├── core/                # ビジネスロジック
│   │   ├── models/              # データ構造
│   │   ├── swift/               # Swift連携
│   │   ├── lib.rs
│   │   └── main.rs
│   ├── capabilities/
│   ├── icons/
│   ├── resources/
│   ├── templates/
│   ├── build.rs
│   ├── Cargo.toml
│   ├── Cargo.lock
│   └── tauri.conf.json
│
├── public/                      # 公開アセット
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── index.html
├── README.md
├── LICENSE
├── CHANGELOG.md
├── CONTRIBUTING.md
├── SECURITY.md
└── deny.toml
```

### Feature Directory Pattern

各feature配下は以下のパターンに従う：

```
features/{feature-name}/
├── components/          # 機能固有のコンポーネント
│   └── *.tsx
├── hooks/              # 機能固有のフック
│   └── *.ts
├── types/              # 機能固有の型定義（オプション）
│   └── *.ts
└── utils/              # 機能固有のユーティリティ（オプション）
    └── *.ts
```

**ルール**:
- 他のfeatureから直接importしない（shared/経由）
- 機能内で完結する要素のみ配置
- 再利用可能な要素はshared/に移動

### Shared Directory Pattern

```
shared/
├── components/
│   ├── ui/             # UIプリミティブ（Button, Modal等）
│   └── layout/         # レイアウトコンポーネント（AppLayout等）
├── hooks/              # 共通フック
├── utils/              # 共通ユーティリティ
└── types/              # 共通型定義（オプション）
```

**ルール**:
- 2つ以上のfeatureで使用される要素を配置
- 汎用的で再利用可能な要素のみ
- feature固有のロジックは含まない

## Migration Strategy

### Phase 1: Preparation（準備）

1. **現状確認**
   - 全ファイルのリストアップ
   - import関係の把握
   - ビルドが通ることを確認

2. **バックアップ**
   - Gitコミット（現状を保存）
   - ブランチ作成（`feature/restructure-production-ready`）

### Phase 2: Cleanup（不要ファイル削除）

1. **削除対象の確認**
   ```bash
   # 削除対象リスト
   poc-pptx/
   poc-tauri/test_export_simple.sh
   poc-tauri/test_export.rs
   poc-tauri/test_video_processing.js
   poc-tauri/src-tauri/test_frame_extraction.sh
   poc-tauri/outlook_mcp.log
   outlook_mcp.log
   ```

2. **削除実行**
   ```bash
   rm -rf poc-pptx/
   rm poc-tauri/test_*.sh poc-tauri/test_*.rs poc-tauri/test_*.js
   rm poc-tauri/src-tauri/test_*.sh
   rm poc-tauri/outlook_mcp.log outlook_mcp.log
   ```

3. **コミット**
   ```bash
   git add -A
   git commit -m "🧹 cleanup(restructure): remove POC artifacts and test files"
   ```

### Phase 3: Root Flattening（ルート展開）

1. **poc-tauriの内容をルート直下に移動**
   ```bash
   # poc-tauri/の内容を一時ディレクトリに移動
   mv poc-tauri temp_poc
   
   # ルート直下に展開
   mv temp_poc/* .
   mv temp_poc/.* . 2>/dev/null || true
   
   # 一時ディレクトリ削除
   rmdir temp_poc
   ```

2. **コミット**
   ```bash
   git add -A
   git commit -m "♻️ refactor(restructure): flatten project root structure"
   ```

### Phase 4: React Structure Reorganization（React構造再編成）

#### Step 1: ディレクトリ作成

```bash
# features/配下のディレクトリ作成
mkdir -p src/features/{recording,timeline,projects,export,onboarding,settings,command-palette}/{components,hooks,types}

# shared/配下のディレクトリ作成
mkdir -p src/shared/{components/{ui,layout},hooks,utils}
```

#### Step 2: ファイル移動（機能別）

**recording機能**:
```bash
git mv src/components/pages/RecordingScreen.tsx src/features/recording/components/
git mv src/components/pages/EmptyState.tsx src/features/recording/components/
git mv src/hooks/useSession.ts src/features/recording/hooks/
```

**timeline機能**:
```bash
git mv src/components/pages/TimelineCanvas.tsx src/features/timeline/components/
git mv src/components/pages/TimelineHeader.tsx src/features/timeline/components/
git mv src/hooks/useFrames.ts src/features/timeline/hooks/
git mv src/hooks/useEdits.ts src/features/timeline/hooks/
git mv src/hooks/useKeyboardNavigation.ts src/features/timeline/hooks/
git mv src/hooks/useNavigation.ts src/features/timeline/hooks/
```

**projects機能**:
```bash
git mv src/components/common/ProjectCard.tsx src/features/projects/components/
git mv src/components/common/ProjectSwitcher.tsx src/features/projects/components/
git mv src/components/CommandPalette/SearchProjectsModal.tsx src/features/projects/components/
git mv src/hooks/useProject.ts src/features/projects/hooks/
git mv src/hooks/useProjects.ts src/features/projects/hooks/
git mv src/types/project.ts src/features/projects/types/
```

**export機能**:
```bash
git mv src/hooks/useExport.ts src/features/export/hooks/
```

**onboarding機能**:
```bash
git mv src/components/onboarding/*.tsx src/features/onboarding/components/
```

**settings機能**:
```bash
git mv src/components/SettingsModal.tsx src/features/settings/components/
```

**command-palette機能**:
```bash
git mv src/components/CommandPalette/CommandPalette.tsx src/features/command-palette/components/
git mv src/components/CommandPalette/useCommandPalette.ts src/features/command-palette/hooks/
git mv src/components/CommandPalette/commands.ts src/features/command-palette/
```

**shared/components/ui/**:
```bash
git mv src/components/common/Button.tsx src/shared/components/ui/
git mv src/components/common/Card.tsx src/shared/components/ui/
git mv src/components/common/Checkbox.tsx src/shared/components/ui/
git mv src/components/common/Modal.tsx src/shared/components/ui/
git mv src/components/common/Spinner.tsx src/shared/components/ui/
git mv src/components/common/Toast.tsx src/shared/components/ui/
git mv src/components/common/ConfirmDialog.tsx src/shared/components/ui/
git mv src/components/common/HighlightedText.tsx src/shared/components/ui/
```

**shared/components/layout/**:
```bash
git mv src/components/layout/AppLayout.tsx src/shared/components/layout/
git mv src/components/layout/TabNavigation.tsx src/shared/components/layout/
git mv src/components/common/Background.tsx src/shared/components/layout/
git mv src/components/common/CommandPalette.tsx src/shared/components/layout/
```

**shared/hooks/**:
```bash
git mv src/hooks/useDebounce.ts src/shared/hooks/
```

**shared/utils/**:
```bash
git mv src/utils/* src/shared/utils/
```

#### Step 3: 空ディレクトリ削除

```bash
rmdir src/components/pages
rmdir src/components/common
rmdir src/components/layout
rmdir src/components/onboarding
rmdir src/components/CommandPalette
rmdir src/components
rmdir src/hooks
rmdir src/utils
```

#### Step 4: コミット

```bash
git add -A
git commit -m "♻️ refactor(restructure): reorganize React structure to features-based"
```

### Phase 5: Import Path Updates（import文更新）

#### Step 1: tsconfig.json更新

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

#### Step 2: vite.config.ts更新

```typescript
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
});
```

#### Step 3: import文の一括更新

**更新パターン**:

1. **recording機能のimport**:
```typescript
// Before
import { RecordingScreen } from './components/pages/RecordingScreen';
import { EmptyState } from './components/pages/EmptyState';
import { useSession } from './hooks/useSession';

// After
import { RecordingScreen } from '@/features/recording/components/RecordingScreen';
import { EmptyState } from '@/features/recording/components/EmptyState';
import { useSession } from '@/features/recording/hooks/useSession';
```

2. **timeline機能のimport**:
```typescript
// Before
import { TimelineCanvas } from './components/pages/TimelineCanvas';
import { useFrames } from './hooks/useFrames';

// After
import { TimelineCanvas } from '@/features/timeline/components/TimelineCanvas';
import { useFrames } from '@/features/timeline/hooks/useFrames';
```

3. **shared/ui componentsのimport**:
```typescript
// Before
import { Button } from './components/common/Button';
import { Modal } from './components/common/Modal';

// After
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
```

4. **shared/layout componentsのimport**:
```typescript
// Before
import { AppLayout } from './components/layout/AppLayout';

// After
import { AppLayout } from '@/shared/components/layout/AppLayout';
```

**更新対象ファイル**:
- `src/App.tsx`
- `src/features/**/*.tsx`
- `src/features/**/*.ts`
- `src/shared/**/*.tsx`
- `src/shared/**/*.ts`

**更新方法**:
1. 各ファイルを開き、import文を確認
2. 移動したファイルへのimportを新しいパスに更新
3. TypeScriptコンパイルエラーを確認しながら進める

#### Step 4: コミット

```bash
git add -A
git commit -m "♻️ refactor(restructure): update import paths to use @ alias"
```

### Phase 6: Verification（検証）

1. **TypeScriptコンパイル確認**
   ```bash
   npm run build
   ```
   - エラーがないことを確認
   - 警告があれば対応

2. **開発サーバー起動確認**
   ```bash
   npm run tauri dev
   ```
   - 起動することを確認
   - コンソールエラーがないことを確認

3. **機能動作確認**
   - 録画開始・停止
   - タイムライン表示
   - フレーム編集（追加、削除、タイムスタンプ調整）
   - プロジェクト切り替え
   - エクスポート
   - 設定変更
   - コマンドパレット

4. **最終コミット**
   ```bash
   git add -A
   git commit -m "✅ test(restructure): verify all features work after restructure"
   ```

### Phase 7: Merge（マージ）

1. **mainブランチにマージ**
   ```bash
   git checkout main
   git merge feature/restructure-production-ready
   ```

2. **タグ付け**
   ```bash
   git tag -a v1.0.0-restructure -m "Production-ready directory structure"
   git push origin main --tags
   ```

## Rollback Plan

問題が発生した場合のロールバック手順：

1. **ブランチに戻る**
   ```bash
   git checkout main
   git reset --hard HEAD~1  # 最後のマージを取り消し
   ```

2. **または特定のコミットに戻る**
   ```bash
   git log  # コミット履歴を確認
   git reset --hard <commit-hash>
   ```

3. **強制プッシュ（必要な場合）**
   ```bash
   git push origin main --force
   ```

## Testing Strategy

### Unit Tests

ディレクトリ構造変更のため、ユニットテストは不要。ただし、既存のテストが動作することを確認。

### Integration Tests

1. **ビルドテスト**: `npm run build`が成功すること
2. **起動テスト**: `npm run tauri dev`が成功すること

### Manual Tests

以下の機能を手動でテスト：

1. **録画機能**
   - 録画開始
   - 録画中の表示
   - 録画停止
   - セッション保存

2. **タイムライン機能**
   - ビデオ再生
   - フレームリスト表示
   - フレーム追加
   - フレーム削除
   - タイムスタンプ調整
   - キーボードナビゲーション

3. **プロジェクト機能**
   - プロジェクト一覧表示
   - プロジェクト切り替え
   - プロジェクト検索

4. **エクスポート機能**
   - PowerPoint生成
   - ファイル保存

5. **設定機能**
   - 設定モーダル表示
   - 設定変更
   - 設定保存

6. **コマンドパレット**
   - コマンドパレット表示
   - コマンド検索
   - コマンド実行

## Risk Assessment

### High Risk

なし（ディレクトリ構造変更のみ、ロジック変更なし）

### Medium Risk

1. **import文の更新漏れ**
   - **Impact**: ビルドエラー
   - **Mitigation**: TypeScriptコンパイラで検出可能
   - **Recovery**: エラーメッセージから該当ファイルを特定し修正

2. **相対パスの残存**
   - **Impact**: 一部のimportが動作しない
   - **Mitigation**: 全ファイルを検索して相対パスを確認
   - **Recovery**: 該当箇所を絶対パスに変更

### Low Risk

1. **Git履歴の複雑化**
   - **Impact**: ファイル履歴の追跡が困難
   - **Mitigation**: `git mv`を使用して履歴を保持
   - **Recovery**: `git log --follow`で履歴を追跡

## Success Criteria

1. ✅ TypeScriptコンパイルエラーがない
2. ✅ 開発サーバーが起動する
3. ✅ 全ての主要機能が動作する
4. ✅ ディレクトリ構造がfeatures/ベースになっている
5. ✅ 不要ファイルが削除されている
6. ✅ プロジェクトルートが`poc-tauri/`から移動している

---
**Created**: 2025-11-12
