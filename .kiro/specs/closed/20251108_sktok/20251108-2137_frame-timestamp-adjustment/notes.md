# Notes: Frame Timestamp Adjustment

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-08 21:37] SPEC作成

**背景**:
- Pythonバージョンには◀▶ボタンでタイムスタンプ調整機能がある
- 世界トップクラスのUIで実装したい

**Q-SPECインタビュー結果**:
- **Scope**: フレームリストに調整機能を追加
- **Pathfinding**: ホバー時表示が最適（45%の確率）
  - 常時表示は煩雑（30%）
  - 選択時のみは発見しにくい（20%）
- **Elicit**: Linear/Notionのようなホバーインタラクション
- **Constrain**: Phase 1はフロントエンドのみ、Phase 2でRust実装

**設計判断**:
- ホバー時にボタンをフェードイン表示
- ±0.1秒で調整
- 動画プレビューと連動
- 元のタイムスタンプを保存

**技術的制約**:
- フレーム再抽出はRust実装が必要
- 今回はタイムスタンプ変更とUI更新のみ

---
**Created**: 2025-11-08


### [2025-11-08 21:38] 実装完了

**実装内容**:

1. **データ構造**:
   - `Frame`インターフェースに`originalTimestamp?: number`を追加

2. **UI実装**:
   - ホバー時に◀▶✓ボタンをフェードイン表示
   - `opacity-0 group-hover:opacity-100`で実装
   - ボタンサイズ: 32x32px
   - 元のタイムスタンプを小さく表示 `(was 00:05.2)`

3. **状態管理**:
   ```typescript
   const adjustTimestamp = (frameId, delta) => {
     // 境界チェック (0 ≤ timestamp ≤ videoDuration)
     // 初回調整時にoriginalTimestampを保存
     // currentTimeを更新して動画をシーク
   }
   
   const applyAdjustment = (frameId) => {
     // トースト通知
     // originalTimestampをクリア（"was"表示を消す）
   }
   ```

4. **動画連動**:
   - `setCurrentTime(newTimestamp)`で即座にシーク
   - 既存の自動スクロール機能と連携

**デザイン判断**:
- ボタンは`bg-white/5`で控えめに
- ✓ボタンは`bg-status-success`（緑）
- ホバーで`scale-105`の微妙な拡大
- `transition-all duration-200`でスムーズ

**Phase 2への準備**:
- `applyAdjustment`でフレーム再抽出を実装予定
- Rustバックエンドで`extract_frame_at_timestamp`コマンドが必要

**Related commit**: `bdaeb94` - "✨ feat(frame-timestamp-adjustment): add hover-based timestamp adjustment"


### [2025-11-08 21:45] カードサイズ問題の修正

**問題**: ボタン領域が確保されてカードが大きくなっていた

**原因**: flexレイアウトでボタンを配置していたため、スペースが確保されていた

**解決策**:
- 絶対配置 (`absolute bottom-2 left-1/2 -translate-x-1/2`) に変更
- カードの下部中央にオーバーレイ表示
- `pointer-events-none`で非表示時はクリックを透過
- `group-hover:pointer-events-auto`でホバー時のみ有効化

**デザイン改善**:
- ボタンサイズ: 28x28px（より小さく）
- 背景: `bg-black/60 backdrop-blur-sm`（視認性向上）
- "was"表示をタイムスタンプの横に移動

**結果**: カードサイズが元に戻り、ボタンは必要な時だけ表示される

**Related commit**: `49194d2` - "🎨 fix(frame-timestamp-adjustment): use absolute positioning for controls"


### [2025-11-08 22:05] レイアウトシフト問題の修正

**問題**: ▶を押すと✓が現れて、◀▶の位置がずれる。連続クリックできずUXが悪い

**原因**: 条件付きレンダリング（`{frame.originalTimestamp !== undefined && ...}`）でボタンが追加/削除されていた

**解決策**:
- ✓ボタンを常にレンダリング（スペース確保）
- 非表示時は`opacity-0 pointer-events-none`
- 表示時は`opacity-100`でフェードイン
- 条件分岐はclassNameのみ

**実装**:
```tsx
<button
  className={`w-7 h-7 ... ${
    frame.originalTimestamp !== undefined
      ? 'bg-status-success/90 ... hover:scale-110'
      : 'opacity-0 pointer-events-none'
  }`}
>
  ✓
</button>
```

**結果**: ◀▶の位置が固定され、連続クリックが快適に

**Related commit**: `287f98b` - "🐛 fix(frame-timestamp-adjustment): prevent layout shift on apply button"


### [2025-11-08 22:11] タイムスタンプ表示の改善

**問題**: "was"表示がボタンと一緒に出てくるので情報が見づらい

**解決策**:
- タイムスタンプの下に別行で表示
- 常に表示される（ホバー不要）
- 右寄せで現在のタイムスタンプと揃える
- より小さく控えめに（`text-[10px] text-text-tertiary/60`）

**レイアウト**:
```
Frame 1          00:05.4
                 was 00:05.2  ← 別行、右寄せ
```

**情報階層**:
1. Frame番号（左）
2. 現在のタイムスタンプ（右）
3. 元のタイムスタンプ（右下、小さく）

**結果**: 情報が整理され、調整前後の比較がしやすい

**Related commit**: `1eaeb3b` - "🎨 fix(frame-timestamp-adjustment): improve original timestamp display"


### [2025-11-08 22:15] 調整中フレームのボタン常時表示

**改善**: 調整中のフレームはボタンを表示しっぱなしにする

**実装**:
```tsx
className={`... ${
  frame.originalTimestamp !== undefined 
    ? 'opacity-100 pointer-events-auto'  // 調整中: 常に表示
    : 'opacity-0 group-hover:opacity-100 ...'  // 未調整: ホバー時のみ
}`}
```

**メリット**:
- どのフレームが調整されているか一目で分かる
- 調整を続けやすい
- ✓ボタンが常に見えるので確定を忘れない

**UX改善**:
- 未調整: ホバーでボタン表示（ミニマル）
- 調整中: 常にボタン表示（状態が明確）

**Related commit**: `d9c85fb` - "✨ feat(frame-timestamp-adjustment): show controls for adjusted frames"
