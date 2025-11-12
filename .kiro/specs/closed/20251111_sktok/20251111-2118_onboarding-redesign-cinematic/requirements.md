# Requirements: Onboarding画面デザイン刷新（Cinematic Minimalism）

**Related SPECs**: onboarding-redesign-cinematic

## Background & Context

### User Problems
- 現在のonboarding画面が「ダサい」と感じられる
- 世界トップクラスのアプリとしての洗練度が不足
- ユーザーの第一印象を決定づける重要な画面であるにも関わらず、魔法のような体験を提供できていない

### 現状の問題点
1. **古臭いデザイン要素**
   - 紫のグラデーション (#667eea → #764ba2) は2010年代のトレンド
   - 過剰なconfetti演出が安っぽい印象
   - 色の統一感がない（紫とオレンジの組み合わせが雑）

2. **タイポグラフィの平凡さ**
   - 見出しサイズが小さい（2.75rem = 44px）
   - フォントウェイトが中途半端
   - 余白の使い方が洗練されていない

3. **説明過多**
   - "Show, Don't Tell" の原則が守られていない
   - 体験より説明が先行している

### 2025年デザイントレンド調査結果
**トップクラスアプリの事例**:
- Notion: 職業別パーソナライズ
- Duolingo: ゲーミフィケーション + 即座の報酬
- Figma: リアルタイムコラボデモ
- Linear: ハンズオン学習 + シネマティック遷移
- Raycast: 洗練されたonboardingプロセス

**主要トレンド**:
1. Exaggerate Minimalism（誇張されたミニマリズム）
2. Natural & Playful Motion Design
3. Instant Value Delivery（3分以内に価値体験）
4. Cinematic Transitions
5. Distinctive Fonts & Futuristic Colors

### アプリ全体のデザインテーマ
現在のFlowScriberのデザインシステム:
- 背景: `#0a0e14` (ダークブルーグレー)
- アクセント: `#ff9900` (オレンジ)
- テキスト: `#ffffff` (白), `#b4bcc8` (セカンダリ)
- システムフォント: -apple-system, BlinkMacSystemFont
- アニメーション: `cubic-bezier(0.16, 1, 0.3, 1)` (ease-out-expo)

## Objectives

世界トップクラスのアプリとして、ユーザーに「魔法のような体験」を提供する洗練されたonboarding画面を実現する。

**具体的な目標**:
1. 第一印象で「このアプリは違う」と感じさせる
2. 説明ゼロで価値を理解させる（Show, Don't Tell）
3. アプリ全体との統一感を保ちながら、onboardingの特別感を演出
4. 2025年のデザイントレンドを取り入れた最先端の体験

## Scope

### In Scope

**Phase 1: デザイン刷新（今回）**
1. **全ステップのビジュアル刷新**
   - WelcomeStep: Hero画面の再設計
   - PermissionStep (3ステップ): シンプル化
   - CompletionStep: 静かな達成感の演出

2. **デザインシステムの統一**
   - 背景色: 純黒 `#000000` → アプリ全体との調和のため `#0a0e14` を維持
   - アクセントカラー: オレンジ `#ff9900` のみ使用
   - グラデーション完全排除

3. **タイポグラフィの刷新**
   - 見出しサイズ: 72px以上の巨大な見出し
   - フォントウェイト: 700 (Bold) 以上
   - 余白: 贅沢な余白の使用

4. **アニメーション再設計**
   - Confetti削除
   - 映画的な画面遷移（滑らかなフェード、スライド）
   - 微細なマイクロインタラクション（subtle pulse, hover effects）
   - 静かな達成感（シンプルなチェックマークアニメーション）

5. **CSS完全書き直し**
   - Onboarding.css の全面刷新
   - 不要なスタイルの削除
   - モダンなCSS技法の採用

### Out of Scope

**Phase 2以降（今回は対象外）**
- 権限の自動検知機能（技術調査が必要）
- パーソナライゼーション機能
- 多言語対応
- アニメーション音の追加

## Detailed Requirements

### DR-1: デザインシステムの統一

**背景**: アプリ全体との調和を保ちながら、onboardingの特別感を演出する必要がある。

**要件**:
- 背景色: `#0a0e14` を維持（アプリ全体と統一）
- アクセントカラー: `#ff9900` のみ使用
- テキストカラー: `#ffffff` (primary), `#b4bcc8` (secondary)
- グラデーション: 完全排除（紫系グラデーションを削除）
- システムフォント: `-apple-system, BlinkMacSystemFont` を維持

### DR-2: タイポグラフィの刷新

**背景**: 現在の見出しサイズ（44px）では印象が弱い。世界トップクラスのアプリは大胆なタイポグラフィを使用している。

**要件**:
- Hero見出し: 72px以上（現在の44pxから大幅増）
- フォントウェイト: 700 (Bold) 以上
- 行間: `line-height: 1.1` (タイトなレイアウト)
- Letter spacing: `-0.02em` (タイトな文字間隔)
- 余白: 見出しの上下に十分な余白（3rem以上）

### DR-3: WelcomeStep（Hero画面）の再設計

**背景**: 最初の3秒で印象を決定づける。シンプルかつ大胆なデザインが必要。

**要件**:
- レイアウト: フルスクリーン、中央配置
- 見出し: "FlowScriber" を72px以上で表示
- サブタイトル: "Screen recordings → PowerPoint. In 3 clicks." をシンプルに
- Feature Cards: 3つのカード（Record, Edit, Export）を横並び
  - アイコン: 48px、オレンジ背景の円形
  - タイトル: 18px、Bold
  - サブタイトル: 14px、"1 click"
- CTAボタン: "Let's Go →" を白背景、黒テキストで表示
- プログレスドット: 5つのドット、現在位置をオレンジで表示

### DR-4: PermissionStep（権限画面）の再設計

**背景**: 3つの権限（Screen Recording, Accessibility, Input Monitoring）を順番に取得。シンプルで分かりやすいデザインが必要。

**要件**:
- レイアウト: フルスクリーン、中央配置
- アイコン: 120px、白背景5%の円形、オレンジアイコン
- 見出し: 48px、Bold
- 説明文: 16px、2行まで
- ボタン:
  - "Open Settings": 白背景、黒テキスト、ExternalLinkアイコン付き
  - "I've enabled the permission →": 白背景、黒テキスト
  - "I'll do this later": テキストリンク、グレー
- プログレスドット: 現在のステップを表示

### DR-5: CompletionStep（完了画面）の再設計

**背景**: 過剰な祝福ではなく、静かな達成感を演出する。

**要件**:
- レイアウト: フルスクリーン、中央配置
- チェックマークアニメーション:
  - 100px、オレンジ円形背景
  - 白いチェックマーク
  - シンプルなdraw animation（0.5秒）
- 見出し: "You're Ready!" を48px、Bold
- サブタイトル: "Let's create your first tutorial." を18px
- CTAボタン: "Start Creating →" を白背景、黒テキスト
- プログレスドット: 最終ステップを表示

### DR-6: アニメーションの再設計

**背景**: 過剰なconfetti演出を削除し、映画的な滑らかな遷移を実現する。

**要件**:
- Confetti削除: 全てのconfetti関連コードを削除
- 画面遷移: `fade-in` アニメーション（0.6秒、ease-out-expo）
- マイクロインタラクション:
  - ボタンhover: `translateY(-2px)` + shadow増加
  - カードhover: `translateY(-4px)` + 背景色変化
- チェックマークアニメーション:
  - Circle: `scaleIn` (0.5秒)
  - Path: `drawCheck` (0.5秒、0.3秒delay)

### DR-7: CSS完全書き直し

**背景**: 現在のOnboarding.cssは複雑で、不要なスタイルが多い。シンプルで保守しやすいCSSに刷新する。

**要件**:
- 不要なスタイルの削除:
  - 紫系グラデーション関連
  - Confetti関連
  - 過剰なアニメーション
- モダンなCSS技法の採用:
  - CSS Variables活用
  - Flexbox/Grid活用
  - シンプルなクラス名
- ファイルサイズ削減: 現在の15KB → 8KB以下

---
**Created**: 2025-11-11
