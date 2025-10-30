"""設定管理"""

import json
import os


class ConfigManager:
    def __init__(self):
        self.config_path = "config.json"
        self.config = self.load_config()
    
    def load_config(self):
        """設定読み込み"""
        if os.path.exists(self.config_path):
            try:
                with open(self.config_path, 'r') as f:
                    return json.load(f)
            except Exception as e:
                print(f"Failed to load config: {e}")
        
        # デフォルト設定
        return {
            "click_offset": -0.6,
            "video_quality": "standard",
            "record_audio": False,
            "highlight": {
                "color": "#FF0000",
                "line_width": 3,
                "width_percent": 5,
                "height_percent": 5,
                "fill": False
            },
            "aws": {
                "region": "ap-northeast-1",
                "profile": "default",
                "s3_bucket": ""
            }
        }
    
    def save_config(self, config):
        """設定保存"""
        try:
            with open(self.config_path, 'w') as f:
                json.dump(config, f, indent=2)
            self.config = config
        except Exception as e:
            print(f"Failed to save config: {e}")
    
    def get_click_offset(self):
        """クリックオフセット取得"""
        return self.config.get("click_offset", -0.6)
    
    def set_click_offset(self, offset):
        """クリックオフセット設定"""
        self.config["click_offset"] = offset
        self.save_config(self.config)
    
    def get_video_quality(self):
        """録画品質取得"""
        return self.config.get("video_quality", "standard")
    
    def set_video_quality(self, quality):
        """録画品質設定"""
        self.config["video_quality"] = quality
        self.save_config(self.config)
    
    def get_highlight_settings(self):
        """強調設定取得"""
        return self.config.get("highlight", {
            "color": "#FF0000",
            "line_width": 3,
            "width_percent": 5,
            "height_percent": 5,
            "fill": False
        })
    
    def set_highlight_settings(self, settings):
        """強調設定保存"""
        self.config["highlight"] = settings
        self.save_config(self.config)
    
    def get_record_audio(self):
        """音声録音設定取得"""
        return self.config.get("record_audio", False)
    
    def set_record_audio(self, enabled):
        """音声録音設定保存"""
        self.config["record_audio"] = enabled
        self.save_config(self.config)
    
    def get_aws_settings(self):
        """AWS設定取得"""
        return self.config.get("aws", {
            "region": "ap-northeast-1",
            "profile": "default",
            "s3_bucket": ""
        })
    
    def set_aws_settings(self, settings):
        """AWS設定保存"""
        self.config["aws"] = settings
        self.save_config(self.config)
