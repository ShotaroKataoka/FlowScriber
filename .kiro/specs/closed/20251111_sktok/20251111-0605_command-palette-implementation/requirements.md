# Requirements: Command Palette実装（Cmd+K）

**Related SPECs**: 
- 20251108-1404_migration-master-plan (Phase 3 - 小SPEC-19)
- 20251108-1902_ui-redesign-world-class (Revolutionary Proposals)

## Background & Context

### Current Status
**完了**:
- ✅ 世界クラスUI実装（Glassmorphism、Microinteractions）
- ✅ タイムライン機能（動画プレビュー、シークバー、再生速度）
- ✅ フレーム編集機能（Capture、削除、タイムスタンプ調整）
- ✅ Export機能（PowerPoint生成）
- ✅ プロジェクト管理（Dashboard、検索）

**未実装**:
- ❌ Command Palette（Cmd+K）
- ❌ キーボードファーストの高速ワークフロー

### User Problems
- マウス操作が必要（キーボード派ユーザーの効率低下）
- プロジェクト切り替えがヘッダードロップダウンのみ
- 全機能へのクイックアクセスがない

### Reference Apps
**Linear**:
- シンプル、美しい
- 厳選されたコマンド
- Glassmorphism + 滑らかなアニメーション

**Vercel**:
- ミニマル、高速
- cmdk使用（自社製ライブラリ）
- タイポグラフィ重視

**Notion**:
- コンテキスト対応
- アイコン + ショートカット表示
- 親しみやすいデザイン

## Objectives

Linear級の美しさとNotionのコンテキスト対応を組み合わせた、世界トップクラスのCommand Paletteを実装する。

## Scope

### In Scope

**Phase 1: 基本実装**（2-3時間）
- cmdk導入・セットアップ
- Cmd+K でパレット表示/非表示
- 基本コマンド実装（5-7個）
- キーボードナビゲーション（↑↓Enter）
- Glassmorphismスタイル適用

**Phase 2: コンテキスト対応**（1-2時間）
- 状態管理（Empty/Recording/Timeline）
- コンテキストに応じたコマンド表示
- アイコン追加（Lucide React）
- ショートカット表示（右側）

**Phase 3: UX強化**（1時間）
- 最近使ったコマンド（上部表示）
- Microinteractions（60fps）
- エラーハンドリング
- アクセシビリティ確認

### Out of Scope
- プラグインシステム（Raycast型の拡張性）
- 計算機・翻訳等の汎用機能
- カスタムコマンド作成機能

## Detailed Requirements

### R1: 基本機能

**背景**: Command Paletteの核となる機能

**要件**:
- Cmd+K（Mac）/ Ctrl+K（Windows）でパレット表示
- Esc または Cmd+K 再押下で閉じる
- 検索フィルタリング（リアルタイム）
- キーボードナビゲーション（↑↓Enter）
- クリックでもコマンド実行可能

**実装**:
```tsx
import { Command } from 'cmdk'

<Command.Dialog open={open} onOpenChange={setOpen}>
  <Command.Input placeholder="Type a command or search..." />
  <Command.List>
    <Command.Empty>No results found.</Command.Empty>
    <Command.Group heading="Actions">
      <Command.Item onSelect={handleCommand}>
        Start Recording
      </Command.Item>
    </Command.Group>
  </Command.List>
</Command.Dialog>
```

### R2: コマンド定義

**背景**: FlowScriberのワークフローに最適化されたコマンド

**グローバルコマンド**（常に表示）:
- `Search Projects...` - プロジェクト検索
- `Settings` - 設定画面
- `Help` - ヘルプ・ドキュメント

**Empty State**:
- `Start New Recording` (Cmd+N) - 新規録画開始
- `Open Recent Project` - 最近のプロジェクト

**Recording**:
- `Stop Recording` (Space) - 録画停止

**Timeline Canvas**（編集中）:
- `Capture Frame` (C) - 現在時刻でフレーム追加
- `Export to PowerPoint` (Cmd+E) - PowerPoint生成
- `Play/Pause` (Space) - 再生/一時停止
- `Delete Selected Frame` (Delete) - 選択フレーム削除
- `Jump to Next Frame` (↓) - 次のフレーム
- `Jump to Previous Frame` (↑) - 前のフレーム

### R3: コンテキスト対応

**背景**: 状態に応じて適切なコマンドのみ表示

**要件**:
- 現在の画面状態を検知
- 無関係なコマンドは非表示
- グローバルコマンドは常に表示

**実装**:
```tsx
const commands = useMemo(() => {
  const global = [
    { id: 'search', label: 'Search Projects...', icon: Search },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (screen === 'empty') {
    return [...global, 
      { id: 'start', label: 'Start New Recording', shortcut: '⌘N' }
    ];
  }

  if (screen === 'recording') {
    return [...global,
      { id: 'stop', label: 'Stop Recording', shortcut: 'Space' }
    ];
  }

  if (screen === 'timeline') {
    return [...global,
      { id: 'capture', label: 'Capture Frame', shortcut: 'C' },
      { id: 'export', label: 'Export to PowerPoint', shortcut: '⌘E' },
      // ...
    ];
  }

  return global;
}, [screen]);
```

### R4: デザイン（Linear級）

**背景**: 既存UIとの一貫性、世界クラスの品質

**要件**:
- Glassmorphism背景（backdrop-blur-xl）
- 多層シャドウ（Apple Vision Pro風）
- 滑らかなアニメーション（60fps、GPU加速）
- タイポグラフィ重視（Inter font）
- 余白を活かしたデザイン

**スタイル**:
```css
/* Glassmorphism */
background: rgba(255, 255, 255, 0.05);
backdrop-filter: blur(40px) saturate(180%);
border: 1px solid rgba(255, 255, 255, 0.1);

/* Multi-layer Shadow */
box-shadow: 
  0 0 0 1px rgba(255, 255, 255, 0.05),
  0 10px 40px -10px rgba(0, 0, 0, 0.4),
  0 20px 60px -20px rgba(0, 0, 0, 0.3);

/* Animation */
transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
```

### R5: アイコン・ショートカット表示

**背景**: Notionの親しみやすさ

**要件**:
- 各コマンドにアイコン（Lucide React）
- ショートカット表示（右側、グレー）
- 視認性の高いレイアウト

**実装**:
```tsx
<Command.Item>
  <PlayIcon className="w-4 h-4 mr-3" />
  <span>Play/Pause</span>
  <kbd className="ml-auto text-xs text-gray-400">Space</kbd>
</Command.Item>
```

### R6: 最近使ったコマンド

**背景**: 効率性向上

**要件**:
- 最近使った3-5個のコマンドを上部に表示
- LocalStorageに保存
- "Recent" グループとして分離

**実装**:
```tsx
<Command.Group heading="Recent">
  {recentCommands.map(cmd => (
    <Command.Item key={cmd.id}>{cmd.label}</Command.Item>
  ))}
</Command.Group>
```

### R7: Microinteractions

**背景**: 世界クラスのUX

**要件**:
- ホバー時: スケール1.02倍、背景色変化
- 選択時: アクセントカラー、グロー効果
- 実行時: パルスアニメーション
- 60fps、GPU加速（transform, opacity）

## Success Criteria

- [ ] Cmd+K でパレットが表示される
- [ ] 検索フィルタリングが動作する
- [ ] キーボードナビゲーションが動作する
- [ ] 状態に応じて適切なコマンドが表示される
- [ ] アイコン・ショートカットが表示される
- [ ] 最近使ったコマンドが表示される
- [ ] Linear級のデザイン品質
- [ ] 60fps の滑らかなアニメーション
- [ ] すべてのコマンドが正しく実行される

## Technical Constraints

### ライブラリ
- **cmdk**: ^1.0.0（Vercel製）
- **lucide-react**: アイコン
- **TailwindCSS v4**: スタイリング

### パフォーマンス
- 初回表示: < 100ms
- 検索フィルタリング: < 50ms
- アニメーション: 60fps

### アクセシビリティ
- キーボード操作完全対応
- スクリーンリーダー対応（ARIA属性）
- フォーカス管理

---
**Created**: 2025-11-11
