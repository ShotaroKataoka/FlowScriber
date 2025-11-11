# Requirements: Search Projects Modal with Fuzzy Search

**Related SPECs**: search-projects-modal

## Background & Context

### User Problems

現在、FlowScriberには以下の問題があります:

1. **Recent Projectsの制限**: EmptyStateのカルーセルは最近のプロジェクトのみ表示
2. **検索機能の不足**: 簡易検索はRecent Projects内のみ、全プロジェクトを検索できない
3. **Cmd+K "Search Projects"が未実装**: `console.log('Search projects')` のみ
4. **検索精度の低さ**: 完全一致のみ、typo許容なし、複数キーワード検索不可

### ユーザーストーリー

**ストーリー1: キーワード検索**
```
ユーザー: "先週Bedrockのハンズオンを録画したんだけど、どこだっけ？"
行動: Cmd+K → "Search Projects" → "bedrock" と入力
期待: "[Handson] Amazon Bedrockの操作手順" が即座にヒット、キーワードがハイライト
```

**ストーリー2: Typo許容**
```
ユーザー: "bedrck" (typo)
行動: Cmd+K → "Search Projects" → "bedrck" と入力
期待: "Bedrock" を含むプロジェクトがヒット（ファジーマッチング）
```

**ストーリー3: 複数キーワード**
```
ユーザー: "AWSのハンズオン系、いくつか撮ったよな..."
行動: Cmd+K → "Search Projects" → "aws handson" と入力
期待: "AWS" AND "Handson" を含むプロジェクトがヒット
```

**ストーリー4: 日付検索**
```
ユーザー: "先月撮影したやつ、なんだっけ？"
行動: Cmd+K → "Search Projects" → "2025-11" と入力
期待: 2025年11月のプロジェクトがヒット
```

**ストーリー5: プロジェクト管理**
```
ユーザー: "このプロジェクト、名前変えたい"
行動: 検索結果のカードで名前をダブルクリック → 編集 → Enter
期待: 即座に名前が変更される
```

**ストーリー6: 削除とアンドゥ**
```
ユーザー: "このプロジェクト、もういらない"
行動: 削除ボタンをクリック → "あ、間違えた！"
期待: "Undo" ボタンで復活できる
```

### Related Issues

- Cmd+K "Search Projects" が未実装
- 全プロジェクトを一覧・検索できる画面がない
- ファジー検索機能がない

## Objectives

世界最高水準を超える、**魔法のような検索体験**を提供する:

1. **全プロジェクト検索**: Recent Projectsだけでなく、全プロジェクトを検索可能に
2. **ファジー検索**: typo許容、複数キーワード、日付検索
3. **魔法のような体験**: 滑らかなアニメーション、キーボード完結、即座のフィードバック
4. **シンプルなフロー**: 画面遷移なし、大きなモーダルで完結
5. **プロジェクト管理**: 検索、開く、編集、削除を1つの画面で

## Scope

### In Scope

**Phase 1: 魔法の基礎（今回実装）**

0. **Recent Projects 改善**
   - 表示数を20件に変更
   - "View All Projects..." ボタンを追加（SearchProjectsModalを開く）

1. **Search Projects Modal**
   - Cmd+K → "Search Projects" で起動
   - 大きなモーダル（画面の85%）
   - Semi-modal（外クリック、Escで閉じる）

2. **ファジー検索**
   - fuse.js による高速検索
   - 検索対象: name, formattedDate, formattedDateTime
   - typo許容、複数キーワード対応
   - リアルタイム検索（入力即座に結果更新）

3. **検索結果表示**
   - グリッド表示（4列）
   - 既存ProjectCardコンポーネント再利用
   - 検索キーワードのハイライト表示
   - リアルタイム検索カウント（"Showing 12 of 156 projects"）

4. **魔法のアニメーション**
   - モーダル登場: フェードイン + スケールアップ（200ms）
   - カード登場: スタッガーアニメーション（30ms間隔）
   - ホバー: 浮き上がり + 影の強調（300ms）

5. **完全なキーボード操作**
   - Cmd+K: モーダルを開く
   - ↑↓: カード間を移動
   - Enter: プロジェクトを開く
   - Esc: モーダルを閉じる
   - 検索欄に自動フォーカス

6. **プロジェクト管理**
   - プロジェクトを開く
   - 名前変更（インライン編集）
   - 削除（確認付き）
   - 削除のアンドゥ機能（5秒間）

7. **Empty State**
   - 検索結果0件時の提案表示
   - "Try searching for 'handson' or '2025-11'"

### Out of Scope

**Phase 2: 魔法の進化（将来実装）**

- サムネイルプレビュー（動画再生）
- 検索履歴（Recent Searches）
- 時間帯による挨拶
- 仮想スクロール（1000件以上対応）
- イースターエッグ
- 自然言語日付パース（"先月", "yesterday"）

## Detailed Requirements

### 1. Search Projects Modal

**起動方法:**
- Cmd+K → "Search Projects" を選択
- CommandPaletteから遷移

**モーダル仕様:**
- サイズ: 幅90% (max-w-7xl: 1280px), 高さ85% (max-h-[85vh])
- 位置: 画面中央
- タイプ: Semi-modal（外クリック、Escで閉じる）
- 背景: ブラー効果（backdrop-blur-xl）

**構造:**
```
┌─────────────────────────────────────────────┐
│ ← Back to Commands  [Search projects...  ] │  ← Header (固定)
├─────────────────────────────────────────────┤
│                                             │
│ ┌─────┬─────┬─────┬─────┐                  │
│ │Card │Card │Card │Card │                  │  ← Grid (4列)
│ │ 🗑️✏️│ 🗑️✏️│ 🗑️✏️│ 🗑️✏️│                  │    スクロール可能
│ ├─────┼─────┼─────┼─────┤                  │
│ │Card │Card │Card │Card │                  │
│ └─────┴─────┴─────┴─────┘                  │
│                                             │
├─────────────────────────────────────────────┤
│ Showing 12 of 156 projects                  │  ← Footer (固定)
└─────────────────────────────────────────────┘
```

### 2. ファジー検索

**技術スタック:**
- fuse.js v7.0.0

**検索対象フィールド:**
```typescript
{
  name: "[Handson] Amazon Bedrockの操作手順",  // weight: 0.7
  formattedDate: "2025-11-11",                 // weight: 0.2
  formattedDateTime: "2025-11-11 06:20"        // weight: 0.1
}
```

**fuse.js設定:**
```typescript
{
  keys: [
    { name: 'name', weight: 0.7 },
    { name: 'formattedDate', weight: 0.2 },
    { name: 'formattedDateTime', weight: 0.1 },
  ],
  threshold: 0.4,        // 0.0=完全一致, 1.0=何でもマッチ
  ignoreLocation: true,  // 位置に関係なくマッチ
  minMatchCharLength: 2, // 最低2文字からマッチ
}
```

**検索例:**
| 入力 | マッチ例 |
|------|---------|
| "bedrock" | "[Handson] Amazon **Bedrock**の操作手順" |
| "bedrck" | "[Handson] Amazon **Bedrock**の操作手順" (typo許容) |
| "handson aws" | "[**Handson**] **AWS** Lambda入門" (複数キーワード) |
| "2025-11" | **2025-11**-11 06:20 に作成されたプロジェクト |
| "11-11" | 2025-**11-11** 06:20 に作成されたプロジェクト |
| "06:20" | 2025-11-11 **06:20** に作成されたプロジェクト |

**検索デバウンス:**
- 入力中は検索を遅延（150ms）
- 入力停止後に検索実行

### 3. 検索結果表示

**グリッド表示:**
- 4列グリッド
- カード幅: 240px
- ギャップ: 16px
- スクロール可能

**検索キーワードのハイライト:**
```typescript
"[Handson] Amazon Bedrock..." 
↓ "bedrock" で検索
"[Handson] Amazon <mark>Bedrock</mark>..."  // オレンジ色でハイライト
```

**リアルタイム検索カウント:**
- Footer に表示: "Showing 12 of 156 projects"
- 検索結果が変わるたびにリアルタイム更新

**Empty State:**
```
検索結果0件の場合:
┌─────────────────────────────────┐
│   🔍                            │
│   No projects found             │
│                                 │
│   Try:                          │
│   • "handson" for tutorials     │
│   • "2025-11" for recent ones   │
│   • "aws" for cloud projects    │
└─────────────────────────────────┘
```

### 4. アニメーション

**モーダル登場:**
```css
- フェードイン: opacity 0 → 1
- スケールアップ: scale 0.95 → 1.0
- 背景ブラー: blur 0 → 20px
- 所要時間: 200ms
- イージング: cubic-bezier(0.16, 1, 0.3, 1) // "ease-out-expo"
```

**カード登場（スタッガー）:**
```typescript
Card 1: delay 0ms
Card 2: delay 30ms
Card 3: delay 60ms
Card 4: delay 90ms
...
// 最大10枚まで、それ以降は即座に表示
```

**カードホバー:**
```css
- 上に浮き上がる: translateY -8px
- 影が濃くなる: shadow 0 20px 40px rgba(255,107,0,0.3)
- サムネイル拡大: scale 1.05
- 所要時間: 300ms
```

### 5. キーボード操作

**ショートカット:**
```
Cmd+K → モーダルを開く
↑↓ → カード間を移動（選択中のカードがハイライト）
Enter → プロジェクトを開く
Esc → モーダルを閉じる
```

**自動フォーカス:**
- モーダルが開いた瞬間、検索欄にフォーカス
- ユーザーは即座にタイピング開始できる

### 6. プロジェクト管理

**プロジェクトを開く:**
- カードクリック → TimelineCanvasに遷移
- モーダルを閉じる

**名前変更:**
- カード上の名前をダブルクリック → 編集モード
- Enter → 保存（即座にバックエンドに送信）
- Esc → キャンセル

**削除:**
- 削除ボタンをクリック → 確認なしで削除
- カードがフェードアウト
- Toast表示: "Project deleted. [Undo]" （5秒間）
- Undoクリック → カードが復活（フェードイン）

### 7. アクセシビリティ

**ARIA属性:**
```html
<div role="dialog" aria-label="Search all projects">
  <input aria-label="Search projects by name or date" />
  <div role="grid" aria-label="Project list">
    <div role="gridcell" aria-label="Project: Handson Amazon Bedrock, created on 2025-11-11">
```

**キーボードフォーカス:**
```css
focus-visible:ring-2 ring-accent ring-offset-2
```

**スクリーンリーダー対応:**
- 検索結果数の読み上げ
- カード選択時の情報読み上げ

## Technical Decisions

### なぜ大きなモーダルか？

**理由:**
1. **シンプルなフロー**: 画面遷移なし、Escで即座に戻る
2. **世界最高水準**: Raycast, Spotlight, Linear, VS Codeと同じパターン
3. **一貫性**: Cmd+Kで全て操作
4. **十分なスペース**: 画面の85%を使えば、編集操作も快適
5. **コンテキスト保持**: 元の画面が背景に残る

### なぜfuse.jsか？

**理由:**
1. **実績**: Raycast, VS Codeなど世界最高水準のアプリで使用
2. **高速**: 数百件のプロジェクトでも瞬時に検索
3. **柔軟**: 重み付け、threshold調整が容易
4. **軽量**: 9KB (gzipped)

### なぜ日付をフォーマットして検索対象にするか？

**理由:**
1. **ユーザーの検索ニーズ**: "2025-11", "11-11" などで検索したい
2. **sessionIdは不要**: ユーザーはsessionIdを意識しない
3. **人間が読める形式**: "2025-11-11" の方が "session_20251111_062045" より直感的

---
**Created**: 2025-11-12
