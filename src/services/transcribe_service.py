"""Amazon Transcribeサービス"""

import boto3
import time
import requests


class TranscribeService:
    def __init__(self, region_name='ap-northeast-1', profile_name='default'):
        """初期化
        
        Args:
            region_name: AWSリージョン
            profile_name: AWS認証プロファイル
        """
        try:
            session = boto3.Session(profile_name=profile_name)
            self.s3_client = session.client('s3', region_name=region_name)
            self.transcribe_client = session.client('transcribe', region_name=region_name)
            print(f'AWS session initialized: region={region_name}, profile={profile_name}')
        except Exception as e:
            print(f'Failed to initialize AWS session: {e}')
            raise
    
    def upload_to_s3(self, audio_path, bucket_name, object_key):
        """S3にアップロード
        
        Args:
            audio_path: 音声ファイルパス
            bucket_name: S3バケット名
            object_key: S3オブジェクトキー
        
        Returns:
            str: S3 URI
        """
        try:
            self.s3_client.upload_file(audio_path, bucket_name, object_key)
            s3_uri = f's3://{bucket_name}/{object_key}'
            print(f'Uploaded to S3: {s3_uri}')
            return s3_uri
        except Exception as e:
            print(f'S3 upload failed: {e}')
            raise
    
    def start_transcription_job(self, job_name, media_uri, language_code='ja-JP'):
        """Transcribeジョブ開始
        
        Args:
            job_name: ジョブ名
            media_uri: S3 URI
            language_code: 言語コード
        
        Returns:
            dict: ジョブ情報
        """
        try:
            response = self.transcribe_client.start_transcription_job(
                TranscriptionJobName=job_name,
                Media={'MediaFileUri': media_uri},
                MediaFormat='mp4',
                LanguageCode=language_code
            )
            print(f'Transcription job started: {job_name}')
            return response['TranscriptionJob']
        except Exception as e:
            print(f'Failed to start transcription job: {e}')
            raise
    
    def wait_for_transcription(self, job_name, callback=None):
        """Transcribeジョブ完了待ち
        
        Args:
            job_name: ジョブ名
            callback: ステータス更新コールバック
        
        Returns:
            dict: 完了したジョブ情報
        """
        while True:
            response = self.transcribe_client.get_transcription_job(
                TranscriptionJobName=job_name
            )
            job = response['TranscriptionJob']
            status = job['TranscriptionJobStatus']
            
            if callback:
                callback(status)
            
            if status == 'COMPLETED':
                print(f'Transcription job completed: {job_name}')
                return job
            elif status == 'FAILED':
                reason = job.get('FailureReason', 'Unknown')
                raise Exception(f"Transcription job failed: {reason}")
            
            time.sleep(5)
    
    def get_transcript(self, transcript_uri):
        """文字起こし結果取得
        
        Args:
            transcript_uri: 文字起こし結果のURI
        
        Returns:
            dict: 文字起こし結果のJSON
        """
        try:
            response = requests.get(transcript_uri)
            response.raise_for_status()
            print(f'Transcript downloaded: {transcript_uri}')
            return response.json()
        except Exception as e:
            print(f'Failed to get transcript: {e}')
            raise
    
    def delete_from_s3(self, bucket_name, object_key):
        """S3からファイル削除
        
        Args:
            bucket_name: S3バケット名
            object_key: S3オブジェクトキー
        """
        try:
            self.s3_client.delete_object(Bucket=bucket_name, Key=object_key)
            print(f'Deleted from S3: s3://{bucket_name}/{object_key}')
        except Exception as e:
            print(f'Failed to delete from S3: {e}')
            # エラーでも処理は継続
