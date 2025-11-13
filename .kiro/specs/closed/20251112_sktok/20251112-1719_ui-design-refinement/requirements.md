# Requirements: UI Design Refinement

## Background & Context

### User Problems
- 現在のButton、ProjectCardのデザインが世界トップクラス（Linear、Notion、Figma）のレベルに達していない
- ボタンのグラデーション、カードのホバー効果が派手すぎる
- デザインの一貫性が不足（border radius、shadow、animation timing）

### Related Issues
- ui-ux-principles.mdの原則に準拠していない箇所がある
- カラー戦略が不明確（Accent vs Semantic Colors）

## Objectives

UI/UXデザインを世界トップクラスレベルに引き上げる：
- 洗練されたButton、ProjectCardデザイン
- 統一されたデザインシステム
- ui-ux-principles.mdの原則に準拠

## Scope

### In Scope
1. **Button.tsx**: 白背景、グラデーション削除、rounded-lg
2. **ProjectCard.tsx**: 控えめなホバー効果、統一されたshadow、rounded-2xl
3. **EmptyState.tsx**: Start Recordingボタンのスタイル統一

### Out of Scope
- TimelineCanvas、RecordingScreenの改善（別SPEC）
- Backgroundの変更（現状維持）
- 機能の追加・削除

## Detailed Requirements

### カラー戦略
**Accent（ブランドカラー）**: 1色のみ
- オレンジ（#ff9900）
- 使用箇所: フォーカス、選択状態、主要アクション

**Semantic Colors（機能的な色）**: 意味を持つ色
- Red（#ff5757）: 削除、エラー、録画中
- Green（#00d9a3）: 成功、完了
- Blue（#4a9eff）: 情報

**理由**: Linear、Figma、Notionと同じ「Color with Purpose」原則。赤は削除/エラー専用、Primary Buttonには使わない。

### Button Design
**Primary Button**:
- 白背景（bg-white）、黒文字（text-gray-900）
- rounded-lg（8px）
- 控えめなshadow
- hover: -translate-y-1、shadow-lg
- duration: 250ms

**Secondary Button**:
- 半透明背景（bg-white/5）、白文字
- border（border-white/10）
- rounded-lg
- hover: bg-white/10、border-white/20

**理由**: ui-ux-principles.mdの「Buttons: 白背景が洗練」に準拠。グラデーションは派手すぎる。

### ProjectCard Design
**Hover効果**:
- hover: -translate-y-1（控えめ）
- hover: shadow-lg（統一）
- scale削除（不要）
- duration: 250ms

**Border radius**:
- rounded-2xl（16px）で統一

**Shadow**:
- default: shadow-md
- hover: shadow-lg

**理由**: ui-ux-principles.mdの「Microinteractions: 控えめ（1-2px移動）」に準拠。

### Animation Timing
- 全体で250ms（ui-ux-principles.md推奨）に統一
- ease-out使用

---
**Created**: 2025-11-12
