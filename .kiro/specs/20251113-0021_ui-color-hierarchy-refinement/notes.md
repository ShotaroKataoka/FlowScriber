# Notes: UI Color Hierarchy & Visual Weight Refinement

## How to Write Notes
- **Append-only**: Never edit or delete existing content, always add new discoveries at the end
- **Natural language**: Write as if explaining to a colleague, in plain language
- **Capture thought process**: "Initially thought X, but actually it was Y"
- **Be specific**: Include numbers, error messages, commands, and concrete examples
- **Use complete sentences**: "Implemented X" not "X implementation"

## Log

### [2025-11-13 00:21] SPEC Created
Q-SPECフレームワークに従って、インタビューベースでSPECを作成しました。

**ユーザーの要望**:
- カラーテーマと視覚的階層の改善
- 世界を獲るアプリを目指す
- 現在のアニメーションは可愛くて気に入っている → 維持
- トレンド調査も含めて提案してほしい

**決定事項**:
1. **オレンジを使う要素（2つのみ）**:
   - 最も近いフレーム枠（現在位置の表示）
   - Exportボタン（最重要アクション）

2. **白/グレー系に変更する要素**:
   - Add Frameボタン
   - 再生速度ボタン（選択状態）
   - フレーム数バッジ
   - 調整中のフレーム枠

3. **アニメーションの方針**:
   - 可愛いアニメーションは基本的に維持
   - 常時動くアニメーション（spin, pulse）は削除または調整
   - アニメーション速度は150msに統一

4. **2024-2025トレンドの適用**:
   - Glassmorphism（白/グレーの半透明背景）
   - Intentional Color Usage（オレンジは2箇所のみ）
   - Micro-interactions（楽しいが意味のあるアニメーション）

**設計方針**:
- Less is More（ただし、削ぎ落としすぎない）
- Visual Hierarchy First（重要度が一目で分かる）
- Playful but Purposeful（楽しいが意味がある）
- World-Class Quality（Linear, Figma, Arcと並ぶ品質）

**次のステップ**:
- TimelineCanvas.tsxの実装
- 各Phaseごとにcommitを作成
- 視覚的テストで確認

### [2025-11-13 00:27] Implementation Completed
すべてのPhaseの実装が完了しました。

**実装内容**:

**Phase 1: Export Button**
- グラデーション削除 → 単色（`bg-accent hover:bg-accent-hover`）
- Shadow控えめに（`shadow-[0_4px_16px_rgba(255,153,0,0.3)]`）
- Shimmer効果は維持（可愛いアニメーション）
- アニメーション速度を150msに統一

**Phase 2: Add Frame Button**
- 背景を白/グレー系に変更（`bg-white/10 hover:bg-white/15`）
- 枠線を追加（`border border-white/20 hover:border-white/30`）
- Plusアイコンの回転アニメーションは維持
- Pulse効果は削除

**Phase 3: Play/Pause Button**
- Glow ringのspin animationを削除
- hover時のglowも削除
- シンプルな円形ボタンに
- アイコンのscaleアニメーションは維持

**Phase 4: Playback Speed Buttons**
- 選択状態を白/グレー系に変更（`bg-white/20 border-white/30`）
- オレンジを削除
- Pulse animationを削除
- アニメーション速度を150msに統一

**Phase 5: Frame Count Badge**
- 背景を白/グレー系に変更（`bg-white/10 border-white/20`）
- テキスト色を`text-text-secondary`に変更
- Glowを削除

**Phase 6: Frame Card (Closest)**
- オレンジの枠を維持（`border-accent`）
- Shadowを控えめに調整（`shadow-[0_0_12px_rgba(255,153,0,0.2)]`）
- hover効果は維持

**Phase 7: Frame Card (Adjusting)**
- オレンジの枠を削除
- 白い枠に変更（`border-white/40`）
- 微妙な背景色を追加（`bg-white/5`）

**Phase 8: Adjustment Buttons**
- アニメーション速度を150msに統一
- Glowを削除（±0.1sボタン）
- Cancelボタン: hover時に赤を表示
- Applyボタン: hover時に緑を表示、アイコンの色も変更
- Chevronアニメーションは維持

**Phase 9: Delete Button**
- Glowを控えめに調整（`shadow-[0_0_12px_rgba(255,87,87,0.4)]`）
- アニメーション速度を150msに統一

**Phase 10: Animation Timing Unification**
- すべてのボタンhoverを150msに統一
- `duration-[var(--duration-normal)]` → `duration-150`
- `duration-[var(--duration-fast)]` → `duration-150`

**結果**:
- オレンジは2箇所のみ（最も近いフレーム枠、Exportボタン）
- その他はすべて白/グレー系に統一
- 可愛いアニメーション（回転、scale、shimmer、confetti）は維持
- 常時動くアニメーション（spin、pulse）は削除
- アニメーション速度は150msに統一（高速でスムーズ）

**次のステップ**:
- アプリを起動して視覚的テストを実施
- 必要に応じて微調整
- Commitを作成

### [2025-11-13 00:32] Fixed Export Button Icon Animation
ユーザーからのフィードバック: Exportボタンにホバーした時、ボタンは上に動くのにアイコンだけ動かないのが違和感がある。

**問題**:
- ボタン: `hover:-translate-y-1`（上に動く）
- アイコン: `group-hover:translate-y-1`（下に動く）
- 逆方向に動いているため、視覚的に不自然

**修正**:
- アイコンの`translate-y-1`アニメーションを削除
- ボタン全体の動きに統一
- よりシンプルで自然な動きに

**Related commit**: 次のcommitで反映予定



