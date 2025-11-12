# Requirements: TimelineCanvas UI Refinement

**Related SPECs**: timeline-ui-refinement

## Background & Context

### User Problems

TimelineHeaderは世界最高水準の洗練されたデザインになったが、TimelineCanvas内の他のUI要素（ボタン、ヘッダー）が同じクオリティラインに達していない。

**現状の問題**:
- Play/Pause Button: シンプルすぎて平凡
- Add Frame Button: 普通のボタン、特別感がない
- Export Button: 最重要アクションなのに目立たない
- Frame List Header: プレーンなテキスト、情報密度が低い

### Related Issues

- UI全体の統一感
- ユーザー体験の一貫性
- 世界標準アプリとの競争力

## Objectives

TimelineCanvas内の全UI要素を、TimelineHeaderと同じクオリティラインに引き上げ、統一感のある世界最高水準のUIを実現する。

## Scope

### In Scope

1. **Play/Pause Button** - グラスモーフィズム + グロー効果
2. **Add Frame Button** - マグネティックホバー + パルス効果
3. **Export Button** - 特別なデザイン（最重要アクション）
4. **Frame List Header** - 統計情報 + 視覚的な改善

### Out of Scope

- Seekbarの改善（既に高品質）
- Playback Speed Buttonsの改善（既に高品質）
- Frame Cardsの改善（既に高品質）
- 機能追加（デザインのみ）

## Detailed Requirements

### 1. Play/Pause Button

**現在**:
```tsx
className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full..."
```

**改善後**:
- グラスモーフィズム（backdrop-blur）
- ホバー時のグロー効果（アクセントカラー）
- スケールアニメーション（hover: 1.1x, active: 0.95x）
- 浮遊感のある影
- 再生/一時停止の状態に応じた視覚的フィードバック

### 2. Add Frame Button

**現在**:
```tsx
className="flex items-center gap-2 px-4 py-2 bg-accent/90..."
```

**改善後**:
- マグネティックホバー効果（微妙な上昇）
- パルスアニメーション（重要なアクションを示唆）
- グラデーション背景
- アイコンのスライドイン効果
- クリック時のフィードバック強化

### 3. Export Button

**現在**:
```tsx
<Button className="w-full...">
```

**改善後**:
- 最重要アクションとして特別なデザイン
- グラデーション + グロー効果
- 大きめのサイズ、目立つ配置
- エクスポート状態（idle/exporting/success/error）に応じた視覚的変化
- スムーズなトランジション
- 成功時のセレブレーションアニメーション

### 4. Frame List Header

**現在**:
```tsx
<h2 className="text-xl font-semibold mb-4 tracking-tight">
  Selected ({selectedFrames.length})
</h2>
```

**改善後**:
- フレーム数の視覚的表示
- 総時間の表示
- 洗練されたタイポグラフィ
- 微妙なアニメーション（数値変化時）
- アクセントカラーの活用

## Design Principles

### 統一感
- TimelineHeaderと同じデザイン言語
- グラスモーフィズム、グロー効果、スムーズなアニメーション
- CSS変数の活用（--duration-normal, --ease-out-expo）

### 階層性
- 重要度に応じた視覚的重み付け
- Export Button > Add Frame Button > Play/Pause Button

### フィードバック
- すべてのインタラクションに視覚的フィードバック
- ホバー、クリック、状態変化

---
**Created**: 2025-11-11
