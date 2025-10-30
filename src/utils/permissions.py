"""macOS権限チェックユーティリティ"""

import subprocess
import sys


class PermissionChecker:
    @staticmethod
    def check_screen_recording() -> bool:
        """画面録画権限をチェック"""
        try:
            # screencaptureコマンドで権限チェック
            result = subprocess.run(
                ['screencapture', '-x', '/tmp/test_screenshot.png'],
                capture_output=True,
                timeout=2
            )
            
            # ファイルが作成されたか確認
            import os
            if os.path.exists('/tmp/test_screenshot.png'):
                os.remove('/tmp/test_screenshot.png')
                return True
            
            return result.returncode == 0
        except Exception as e:
            print(f'Screen recording permission check failed: {e}')
            return False

    @staticmethod
    def check_accessibility() -> bool:
        """アクセシビリティ権限をチェック"""
        try:
            # pynputを使って実際にチェック
            from pynput import mouse
            
            # リスナーを作成して即座に停止
            listener = mouse.Listener(on_click=lambda x, y, button, pressed: None)
            listener.start()
            listener.stop()
            
            # エラーが出なければ権限あり
            return True
        except Exception as e:
            # 権限がない場合はエラーが発生する
            print(f'Accessibility permission check: {e}')
            return False

    @staticmethod
    def open_system_preferences_accessibility():
        """アクセシビリティ設定を開く"""
        try:
            subprocess.run([
                'open',
                'x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility'
            ])
        except Exception as e:
            print(f'Failed to open system preferences: {e}')

    @staticmethod
    def open_system_preferences_screen_recording():
        """画面録画設定を開く"""
        try:
            subprocess.run([
                'open',
                'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture'
            ])
        except Exception as e:
            print(f'Failed to open system preferences: {e}')

    @classmethod
    def check_all_permissions(cls) -> dict:
        """すべての権限をチェック"""
        return {
            'screen_recording': cls.check_screen_recording(),
            'accessibility': cls.check_accessibility()
        }

    @classmethod
    def ensure_permissions(cls) -> bool:
        """権限を確認し、不足している場合は設定画面を開く"""
        permissions = cls.check_all_permissions()
        
        missing = []
        if not permissions['screen_recording']:
            missing.append('画面録画')
        if not permissions['accessibility']:
            missing.append('アクセシビリティ')
        
        if missing:
            print('\n⚠️  以下の権限が必要です:')
            for perm in missing:
                print(f'  - {perm}')
            
            print('\nシステム設定を開きますか？ (y/n): ', end='')
            response = input().strip().lower()
            
            if response == 'y':
                if not permissions['screen_recording']:
                    print('画面録画設定を開いています...')
                    cls.open_system_preferences_screen_recording()
                
                if not permissions['accessibility']:
                    print('アクセシビリティ設定を開いています...')
                    cls.open_system_preferences_accessibility()
                
                print('\n権限を付与したら、アプリを再起動してください。')
                return False
            else:
                print('権限が不足しているため、アプリを終了します。')
                return False
        
        print('✅ すべての権限が付与されています')
        return True


if __name__ == '__main__':
    # テスト実行
    checker = PermissionChecker()
    permissions = checker.check_all_permissions()
    
    print('=== Permission Check ===')
    print(f'Screen Recording: {"✅" if permissions["screen_recording"] else "❌"}')
    print(f'Accessibility: {"✅" if permissions["accessibility"] else "❌"}')
    
    if not all(permissions.values()):
        print('\n権限が不足しています。')
        checker.ensure_permissions()
