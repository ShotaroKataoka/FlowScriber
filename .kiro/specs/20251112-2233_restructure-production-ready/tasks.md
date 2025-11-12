# Tasks: プロダクションレベルのディレクトリ構造への再編成
**Related SPECs**: restructure-production-ready

## Task Checklist

### Phase 1: Preparation（準備）

- [ ] **T1.1**: 現状確認
  - [ ] 全ファイルのリストアップ（`find src -type f`）
  - [ ] ビルドが通ることを確認（`npm run build`）
  - [ ] 開発サーバーが起動することを確認（`npm run tauri dev`）

- [ ] **T1.2**: バックアップ
  - [ ] 現状をGitコミット
  - [ ] ブランチ作成（`git checkout -b feature/restructure-production-ready`）

### Phase 2: Cleanup（不要ファイル削除）

- [ ] **T2.1**: 削除対象の確認
  - [ ] `poc-pptx/`ディレクトリの存在確認
  - [ ] テストファイルの存在確認（`test_*.sh`, `test_*.rs`, `test_*.js`）
  - [ ] ログファイルの存在確認（`*.log`）

- [ ] **T2.2**: 削除実行
  ```bash
  rm -rf poc-pptx/
  rm poc-tauri/test_export_simple.sh
  rm poc-tauri/test_export.rs
  rm poc-tauri/test_video_processing.js
  rm poc-tauri/src-tauri/test_frame_extraction.sh
  rm poc-tauri/outlook_mcp.log
  rm outlook_mcp.log
  ```

- [ ] **T2.3**: コミット
  ```bash
  git add -A
  git commit -m "🧹 cleanup(restructure): remove POC artifacts and test files"
  ```

### Phase 3: Root Flattening（ルート展開）

- [ ] **T3.1**: poc-tauriの内容をルート直下に移動
  ```bash
  # poc-tauri/の内容を一時ディレクトリに移動
  mv poc-tauri temp_poc
  
  # ルート直下に展開
  mv temp_poc/* .
  mv temp_poc/.* . 2>/dev/null || true
  
  # 一時ディレクトリ削除
  rmdir temp_poc
  ```

- [ ] **T3.2**: 動作確認
  - [ ] ビルドが通ることを確認（`npm run build`）
  - [ ] 開発サーバーが起動することを確認（`npm run tauri dev`）

- [ ] **T3.3**: コミット
  ```bash
  git add -A
  git commit -m "♻️ refactor(restructure): flatten project root structure"
  ```

### Phase 4: React Structure Reorganization（React構造再編成）

#### Step 1: ディレクトリ作成

- [ ] **T4.1**: features/配下のディレクトリ作成
  ```bash
  mkdir -p src/features/recording/{components,hooks}
  mkdir -p src/features/timeline/{components,hooks}
  mkdir -p src/features/projects/{components,hooks,types}
  mkdir -p src/features/export/hooks
  mkdir -p src/features/onboarding/components
  mkdir -p src/features/settings/components
  mkdir -p src/features/command-palette/{components,hooks}
  ```

- [ ] **T4.2**: shared/配下のディレクトリ作成
  ```bash
  mkdir -p src/shared/components/{ui,layout}
  mkdir -p src/shared/hooks
  mkdir -p src/shared/utils
  ```

#### Step 2: ファイル移動（機能別）

- [ ] **T4.3**: recording機能のファイル移動
  ```bash
  git mv src/components/pages/RecordingScreen.tsx src/features/recording/components/
  git mv src/components/pages/EmptyState.tsx src/features/recording/components/
  git mv src/hooks/useSession.ts src/features/recording/hooks/
  ```

- [ ] **T4.4**: timeline機能のファイル移動
  ```bash
  git mv src/components/pages/TimelineCanvas.tsx src/features/timeline/components/
  git mv src/components/pages/TimelineHeader.tsx src/features/timeline/components/
  git mv src/hooks/useFrames.ts src/features/timeline/hooks/
  git mv src/hooks/useEdits.ts src/features/timeline/hooks/
  git mv src/hooks/useKeyboardNavigation.ts src/features/timeline/hooks/
  git mv src/hooks/useNavigation.ts src/features/timeline/hooks/
  ```

- [ ] **T4.5**: projects機能のファイル移動
  ```bash
  git mv src/components/common/ProjectCard.tsx src/features/projects/components/
  git mv src/components/common/ProjectSwitcher.tsx src/features/projects/components/
  git mv src/components/CommandPalette/SearchProjectsModal.tsx src/features/projects/components/
  git mv src/hooks/useProject.ts src/features/projects/hooks/
  git mv src/hooks/useProjects.ts src/features/projects/hooks/
  git mv src/types/project.ts src/features/projects/types/
  ```

- [ ] **T4.6**: export機能のファイル移動
  ```bash
  git mv src/hooks/useExport.ts src/features/export/hooks/
  ```

- [ ] **T4.7**: onboarding機能のファイル移動
  ```bash
  git mv src/components/onboarding/Onboarding.tsx src/features/onboarding/components/
  git mv src/components/onboarding/WelcomeStep.tsx src/features/onboarding/components/
  git mv src/components/onboarding/PermissionsStep.tsx src/features/onboarding/components/
  git mv src/components/onboarding/PermissionStep.tsx src/features/onboarding/components/
  git mv src/components/onboarding/CompletionStep.tsx src/features/onboarding/components/
  git mv src/components/onboarding/ProgressDots.tsx src/features/onboarding/components/
  ```

- [ ] **T4.8**: settings機能のファイル移動
  ```bash
  git mv src/components/SettingsModal.tsx src/features/settings/components/
  ```

- [ ] **T4.9**: command-palette機能のファイル移動
  ```bash
  git mv src/components/CommandPalette/CommandPalette.tsx src/features/command-palette/components/
  git mv src/components/CommandPalette/useCommandPalette.ts src/features/command-palette/hooks/
  git mv src/components/CommandPalette/commands.ts src/features/command-palette/
  ```

- [ ] **T4.10**: shared/components/ui/のファイル移動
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

- [ ] **T4.11**: shared/components/layout/のファイル移動
  ```bash
  git mv src/components/layout/AppLayout.tsx src/shared/components/layout/
  git mv src/components/layout/TabNavigation.tsx src/shared/components/layout/
  git mv src/components/common/Background.tsx src/shared/components/layout/
  git mv src/components/common/CommandPalette.tsx src/shared/components/layout/
  ```

- [ ] **T4.12**: shared/hooks/のファイル移動
  ```bash
  git mv src/hooks/useDebounce.ts src/shared/hooks/
  ```

- [ ] **T4.13**: shared/utils/のファイル移動
  ```bash
  git mv src/utils/format.ts src/shared/utils/
  git mv src/utils/media.ts src/shared/utils/
  git mv src/utils/store.ts src/shared/utils/
  ```

#### Step 3: 空ディレクトリ削除

- [ ] **T4.14**: 空ディレクトリの削除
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

- [ ] **T4.15**: コミット
  ```bash
  git add -A
  git commit -m "♻️ refactor(restructure): reorganize React structure to features-based"
  ```

### Phase 5: Import Path Updates（import文更新）

#### Step 1: 設定ファイル更新

- [ ] **T5.1**: tsconfig.json更新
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

- [ ] **T5.2**: vite.config.ts更新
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

- [ ] **T5.3**: 設定ファイルのコミット
  ```bash
  git add tsconfig.json vite.config.ts
  git commit -m "🔧 config(restructure): add @ alias for absolute imports"
  ```

#### Step 2: import文の一括更新

- [ ] **T5.4**: App.tsxのimport更新
  - [ ] recording機能のimport
  - [ ] timeline機能のimport
  - [ ] shared/componentsのimport
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.5**: features/recording/のimport更新
  - [ ] RecordingScreen.tsx
  - [ ] EmptyState.tsx
  - [ ] useSession.ts
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.6**: features/timeline/のimport更新
  - [ ] TimelineCanvas.tsx
  - [ ] TimelineHeader.tsx
  - [ ] useFrames.ts
  - [ ] useEdits.ts
  - [ ] useKeyboardNavigation.ts
  - [ ] useNavigation.ts
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.7**: features/projects/のimport更新
  - [ ] ProjectCard.tsx
  - [ ] ProjectSwitcher.tsx
  - [ ] SearchProjectsModal.tsx
  - [ ] useProject.ts
  - [ ] useProjects.ts
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.8**: features/export/のimport更新
  - [ ] useExport.ts
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.9**: features/onboarding/のimport更新
  - [ ] Onboarding.tsx
  - [ ] WelcomeStep.tsx
  - [ ] PermissionsStep.tsx
  - [ ] PermissionStep.tsx
  - [ ] CompletionStep.tsx
  - [ ] ProgressDots.tsx
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.10**: features/settings/のimport更新
  - [ ] SettingsModal.tsx
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.11**: features/command-palette/のimport更新
  - [ ] CommandPalette.tsx
  - [ ] useCommandPalette.ts
  - [ ] commands.ts
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.12**: shared/components/ui/のimport更新
  - [ ] Button.tsx
  - [ ] Card.tsx
  - [ ] Checkbox.tsx
  - [ ] Modal.tsx
  - [ ] Spinner.tsx
  - [ ] Toast.tsx
  - [ ] ConfirmDialog.tsx
  - [ ] HighlightedText.tsx
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.13**: shared/components/layout/のimport更新
  - [ ] AppLayout.tsx
  - [ ] TabNavigation.tsx
  - [ ] Background.tsx
  - [ ] CommandPalette.tsx
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.14**: shared/hooks/のimport更新
  - [ ] useDebounce.ts
  - [ ] TypeScriptエラーがないことを確認

- [ ] **T5.15**: shared/utils/のimport更新
  - [ ] format.ts
  - [ ] media.ts
  - [ ] store.ts
  - [ ] TypeScriptエラーがないことを確認

#### Step 3: コミット

- [ ] **T5.16**: コミット
  ```bash
  git add -A
  git commit -m "♻️ refactor(restructure): update import paths to use @ alias"
  ```

### Phase 6: Verification（検証）

- [ ] **T6.1**: TypeScriptコンパイル確認
  ```bash
  npm run build
  ```
  - [ ] エラーがないことを確認
  - [ ] 警告があれば対応

- [ ] **T6.2**: 開発サーバー起動確認
  ```bash
  npm run tauri dev
  ```
  - [ ] 起動することを確認
  - [ ] コンソールエラーがないことを確認

- [ ] **T6.3**: 機能動作確認
  - [ ] 録画開始・停止
  - [ ] タイムライン表示
  - [ ] フレーム追加
  - [ ] フレーム削除
  - [ ] タイムスタンプ調整
  - [ ] プロジェクト切り替え
  - [ ] プロジェクト検索
  - [ ] エクスポート
  - [ ] 設定変更
  - [ ] コマンドパレット表示・実行
  - [ ] キーボードナビゲーション

- [ ] **T6.4**: 最終コミット
  ```bash
  git add -A
  git commit -m "✅ test(restructure): verify all features work after restructure"
  ```

### Phase 7: Merge（マージ）

- [ ] **T7.1**: mainブランチにマージ
  ```bash
  git checkout main
  git merge feature/restructure-production-ready
  ```

- [ ] **T7.2**: タグ付け
  ```bash
  git tag -a v1.0.0-restructure -m "Production-ready directory structure"
  git push origin main --tags
  ```

## Progress Tracking

- **Total Tasks**: 60
- **Completed**: 0
- **In Progress**: 0
- **Blocked**: 0

## Notes

### 実装時の注意点

1. **git mvの使用**: ファイル移動時は必ず`git mv`を使用し、履歴を保持する
2. **段階的コミット**: 各Phaseごとにコミットし、問題発生時のロールバックを容易にする
3. **TypeScriptエラー確認**: import更新後は必ずTypeScriptエラーを確認する
4. **相対パスの残存確認**: `grep -r "from '\\.\\./'" src/`で相対パスが残っていないか確認
5. **動作確認**: 各Phaseの完了後、必ず動作確認を行う

### トラブルシューティング

**問題**: TypeScriptエラーが解消しない
- **原因**: import文の更新漏れ
- **対処**: エラーメッセージから該当ファイルを特定し、import文を確認

**問題**: ビルドは通るが実行時エラー
- **原因**: 動的importや文字列ベースのimportが残存
- **対処**: コンソールエラーから該当箇所を特定し、修正

**問題**: git mvが失敗する
- **原因**: 移動先ディレクトリが存在しない
- **対処**: `mkdir -p`で移動先ディレクトリを作成してから再実行

---
**Created**: 2025-11-12
