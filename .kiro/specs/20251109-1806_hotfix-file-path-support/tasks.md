# Tasks: ファイルパス方式サポート（Hotfix）

## Option 1: ディレクトリリネーム ✅ 成功

### 1. バックエンド修正 ✅ 完了
- [x] SessionManager: `.flowscriber` → `flowscriber`
- [x] ClickDetector: 変更不要
- [x] VideoProcessor: `.flowscriber` → `flowscriber`
- [x] commands/video.rs: `.flowscriber` → `flowscriber`
- [x] FrameInfo: `thumbnail_base64` → `thumbnail_path`
- [x] VideoProcessor: base64エンコード削除
- [x] ビルド確認

### 2. フロントエンド修正 ✅ 完了
- [x] useFrames: base64 → convertFileSrc(thumbnail_path)
- [x] FrameInfo型: thumbnail_base64 → thumbnail_path

### 3. テスト ✅ 完了
- [x] 録画開始
- [x] 録画停止
- [x] フレーム表示確認
- [x] サムネイル画像表示確認（ファイルパス方式）

---

## 完了基準

- [x] サムネイル画像がファイルパス方式で表示される
- [ ] 動画ファイルが表示される（小SPEC-13で実装）
- [x] Base64方式より高速（ファイルサイズ削減）

---

## 成果

**Option 1で解決**:
- ドットで始まるディレクトリ名を避けることで、Tauriのassetプロトコルが正常動作
- Base64不要、ファイルパス方式で画像表示成功

**メリット**:
- メモリ使用量削減
- 転送サイズ削減
- スケーラブル（1000枚以上でも問題なし）
- 動画ファイルも同様に扱える

---

**Created**: 2025-11-09
**Completed**: 2025-11-09
