# Requirements: Export - 世界トップクラスのUX実装

## Background & Context

### 現状
- ✅ Export機能の基本実装完了（小SPEC-10）
- ✅ `export_to_powerpoint`コマンド動作確認済み
- ✅ Exportボタン実装済み（TimelineCanvas右上）
- ⚠️ UXが基本的（ローディング表示のみ）

### 問題
1. **フィードバックが不十分**
   - 現在: `isExporting ? 'Exporting...' : 'Export to PowerPoint'`
   - 問題: 処理中の状態が視覚的に弱い

2. **成功フィードバックがない**
   - 現在: Export完了後、何も起こらない
   - 問題: ユーザーが成功したか分からない

3. **完了後のアクションがない**
   - 現在: ファイルが保存されるだけ
   - 問題: ユーザーが次に何をすべきか分からない

4. **エラーハンドリングが基本的**
   - 現在: 基本的なtoast表示のみ
   - 問題: エラーの原因が分かりにくい

### 参考: 世界トップクラスのExport UX

**Linear**:
- ボタンにスピナー表示
- 成功時にチェックマーク + 緑のパルス
- 完了後に「View」ボタン表示

**Notion**:
- 処理中: ボタンが無効化 + スピナー
- 成功: 緑のチェックマーク + 「Download」リンク
- エラー: 赤いアラート + 再試行ボタン

**Stripe**:
- 処理中: ボタンにローディングアニメーション
- 成功: 成功メッセージ + ダウンロードリンク
- エラー: 詳細なエラーメッセージ + サポートリンク

## Objectives

Export機能を世界トップクラス（Linear/Notion/Stripe級）のUXに改善する。

## Scope

### In Scope
1. **ローディング状態の改善**
   - ボタンにスピナー表示
   - ボタンテキスト変更
   - ボタンの無効化

2. **成功フィードバック**
   - 成功時のチェックマーク表示
   - 緑のパルスアニメーション
   - 成功トースト表示

3. **完了後のアクション**
   - 「Open File」ボタン表示（3秒間）
   - ファイルをFinderで開く機能

4. **エラーハンドリング改善**
   - 詳細なエラーメッセージ
   - エラートースト表示
   - 再試行ボタン（オプション）

### Out of Scope
- 進行状況バー（処理が1-3秒と高速なため不要）
- Export設定画面（テンプレート選択など）
- Export履歴機能

## Detailed Requirements

### 1. ローディング状態

**要件**:
- ボタンにスピナーアイコン表示
- ボタンテキスト: "Exporting..."
- ボタン無効化（クリック不可）
- ボタンの透明度: 70%

**実装**:
```tsx
<Button 
  onClick={handleExport}
  disabled={isExporting}
  className={isExporting ? 'opacity-70' : ''}
>
  {isExporting ? (
    <>
      <Loader2 className="w-5 h-5 inline mr-2 animate-spin" />
      Exporting...
    </>
  ) : (
    <>
      <Download className="w-5 h-5 inline mr-2" />
      Export to PowerPoint
    </>
  )}
</Button>
```

### 2. 成功フィードバック

**要件**:
- Export完了後、ボタンが緑色に変化
- チェックマークアイコン表示
- ボタンテキスト: "Exported!"
- 緑のパルスアニメーション（1回）
- 成功トースト表示: "PowerPoint exported successfully!"
- 3秒後に元の状態に戻る

**実装**:
```tsx
const [exportSuccess, setExportSuccess] = useState(false);

// Export成功時
setExportSuccess(true);
setToast({ message: 'PowerPoint exported successfully!', type: 'success' });
setTimeout(() => setExportSuccess(false), 3000);

// ボタン
<Button 
  onClick={handleExport}
  disabled={isExporting}
  className={exportSuccess ? 'bg-green-500 hover:bg-green-600 animate-pulse-once' : ''}
>
  {exportSuccess ? (
    <>
      <Check className="w-5 h-5 inline mr-2" />
      Exported!
    </>
  ) : (
    // ... 通常の表示
  )}
</Button>
```

### 3. 完了後のアクション

**要件**:
- Export成功後、「Open File」ボタンを3秒間表示
- クリックでFinderでファイルを開く
- Tauri APIを使用: `shell.open()`

**実装**:
```tsx
const [exportedPath, setExportedPath] = useState<string | null>(null);

// Export成功時
setExportedPath(path);
setTimeout(() => setExportedPath(null), 3000);

// Open Fileボタン
{exportedPath && (
  <Button 
    onClick={() => shell.open(exportedPath)}
    variant="secondary"
  >
    <FolderOpen className="w-5 h-5 inline mr-2" />
    Open File
  </Button>
)}
```

### 4. エラーハンドリング

**要件**:
- エラー時、詳細なエラーメッセージを表示
- エラートースト表示（赤色）
- エラーメッセージの例:
  - "Failed to export: Template not found"
  - "Failed to export: No frames to export"
  - "Failed to export: Permission denied"

**実装**:
```tsx
try {
  const result = await exportToPowerPoint(sessionId);
  // 成功処理
} catch (err) {
  const errorMessage = err instanceof Error ? err.message : String(err);
  setToast({ 
    message: `Failed to export: ${errorMessage}`, 
    type: 'error' 
  });
}
```

## Success Criteria

- ✅ Export中、ボタンにスピナー表示
- ✅ Export成功時、チェックマーク + 緑のパルス
- ✅ Export成功後、「Open File」ボタン表示（3秒間）
- ✅ ファイルをFinderで開ける
- ✅ エラー時、詳細なエラーメッセージ表示
- ✅ 世界トップクラス（Linear/Notion級）のUX

---
**Created**: 2025-11-10
