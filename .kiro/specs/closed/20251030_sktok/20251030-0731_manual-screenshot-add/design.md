# Design: Select画面での手動スクリーンショット追加

## UI設計

### ボタン配置

```
┌─────────────────────────────────────────────────────────┐
│  Select Screenshots                                     │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────────────────┐  │
│  │                 │  │  ┌────┐ ┌────┐ ┌────┐      │  │
│  │                 │  │  │IMG │ │IMG │ │IMG │      │  │
│  │   Video Player  │  │  └────┘ └────┘ └────┘      │  │
│  │                 │  │  ┌────┐ ┌────┐ ┌────┐      │  │
│  │                 │  │  │IMG │ │IMG │ │IMG │      │  │
│  └─────────────────┘  │  └────┘ └────┘ └────┘      │  │
│  [▶] ━━━━━━━━━━━━━━  │  (スクロール可能)            │  │
│  [1x] [📸 Add Screenshot] │                          │  │
│                         │                          │  │
└─────────────────────────────────────────────────────────┘
```

### ボタンデザイン
- テキスト: 「📸 Add Screenshot」
- 色: accent_blue
- サイズ: 幅200px、高さ40px
- 配置: 速度調整ボタンの右側

## データフロー

```
1. ユーザーがボタンクリック
   ↓
2. 現在の再生位置（timestamp）を取得
   ↓
3. FrameExtractorで動画からフレーム抽出
   ↓
4. screenshots/ディレクトリに保存（連番）
   ↓
5. Screenshotオブジェクト作成
   ↓
6. session.screenshotsに追加
   ↓
7. SessionManagerで保存
   ↓
8. UI更新（右側の一覧に追加）
```

## コンポーネント設計

### SelectView改修

```python
class SelectView(ctk.CTkFrame):
    def __init__(self, parent, session):
        # 既存のコード
        
        # Add Screenshotボタン追加
        self.add_screenshot_button = ctk.CTkButton(
            controls_frame,
            text="📸 Add Screenshot",
            command=self.add_screenshot
        )
    
    def add_screenshot(self):
        """スクリーンショット追加"""
        # 1. 現在の再生位置取得
        timestamp = self.video_player.get_current_time()
        
        # 2. ボタン無効化
        self.add_screenshot_button.configure(state='disabled')
        
        # 3. フレーム抽出（別スレッド）
        threading.Thread(
            target=self._extract_and_add,
            args=(timestamp,)
        ).start()
    
    def _extract_and_add(self, timestamp):
        """フレーム抽出と追加"""
        try:
            # フレーム抽出
            screenshot_id = self._get_next_screenshot_id()
            screenshot_path = f"data/sessions/{self.session.id}/screenshots/{screenshot_id}.png"
            
            extractor = FrameExtractor(self.session.videoPath)
            extractor.extract_frame(timestamp, screenshot_path)
            
            # Screenshotオブジェクト作成
            screenshot = Screenshot(
                id=screenshot_id,
                path=screenshot_path,
                timestamp=timestamp,
                selected=True
            )
            
            # session.screenshotsに追加
            self.session.screenshots.append(screenshot)
            
            # タイムスタンプ順にソート
            self.session.screenshots.sort(key=lambda s: s.timestamp)
            
            # 保存
            self.session_manager.save_session(self.session)
            
            # UI更新（メインスレッド）
            self.after(0, self.refresh_screenshot_list)
            
        except Exception as e:
            print(f"Failed to add screenshot: {e}")
        finally:
            # ボタン再有効化
            self.after(0, lambda: self.add_screenshot_button.configure(state='normal'))
    
    def _get_next_screenshot_id(self):
        """次のスクリーンショットID取得"""
        if not self.session.screenshots:
            return "0001"
        
        max_id = max(int(s.id) for s in self.session.screenshots)
        return f"{max_id + 1:04d}"
    
    def refresh_screenshot_list(self):
        """スクリーンショット一覧更新"""
        # 既存の一覧を削除
        for widget in self.screenshot_frame.winfo_children():
            widget.destroy()
        
        # 再作成
        self.load_screenshots()
```

### FrameExtractor拡張

```python
class FrameExtractor:
    def extract_frame(self, timestamp, output_path):
        """指定タイムスタンプのフレームを抽出"""
        cap = cv2.VideoCapture(self.video_path)
        
        # タイムスタンプに移動
        cap.set(cv2.CAP_PROP_POS_MSEC, timestamp * 1000)
        
        # フレーム読み込み
        ret, frame = cap.read()
        if ret:
            # 保存
            cv2.imwrite(output_path, frame)
        
        cap.release()
```

### VideoPlayer拡張

```python
class VideoPlayer:
    def get_current_time(self):
        """現在の再生位置を取得"""
        return self.current_time
```

## エラーハンドリング

### フレーム抽出失敗
- エラーメッセージ表示
- ボタンを再度有効化

### ファイル保存失敗
- エラーメッセージ表示
- session.jsonに追加しない

## パフォーマンス考慮

### 別スレッド処理
- フレーム抽出は時間がかかる可能性があるため、別スレッドで実行
- UI更新はメインスレッドで実行

### UI更新
- 追加後、一覧を再作成
- タイムスタンプ順にソート

## UI/UX

### フィードバック
- ボタンクリック時、ボタンを無効化
- 追加完了後、ボタンを再度有効化
- 追加されたスクリーンショットが一覧に表示される

### 再生継続
- 追加後も動画は継続再生（一時停止しない）
