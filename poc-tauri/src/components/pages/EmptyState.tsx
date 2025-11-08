import { Plus, FolderOpen } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import { useSession } from '../../hooks/useSession';
import Toast from '../common/Toast';
import { useState } from 'react';

interface EmptyStateProps {
  onRecordingStarted: () => void;
}

export default function EmptyState({ onRecordingStarted }: EmptyStateProps) {
  const { startSession, error } = useSession();
  const [isStarting, setIsStarting] = useState(false);
  const [showError, setShowError] = useState(false);

  const handleStartRecording = async () => {
    try {
      setIsStarting(true);
      await startSession();
      onRecordingStarted();
    } catch (err) {
      console.error('Failed to start recording:', err);
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center p-8">
      <Card className="max-w-2xl w-full p-12 text-center animate-scale-in">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="text-8xl">📹</div>
        </div>

        {/* Title */}
        <h1 className="text-4xl font-bold mb-4 text-text-primary">
          FlowScriber へようこそ
        </h1>

        {/* Description */}
        <p className="text-lg text-text-secondary mb-8 max-w-md mx-auto">
          画面録画からPowerPointを自動生成。
          録画を開始しましょう。
        </p>

        {/* Actions */}
        <div className="flex gap-4 justify-center mb-8">
          <Button 
            onClick={handleStartRecording}
            disabled={isStarting}
          >
            <Plus className="w-5 h-5 inline mr-2" />
            {isStarting ? '開始中...' : '録画開始'}
          </Button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-6 mt-12 text-left">
          <div className="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_20px_rgba(0,0,0,0.2)] animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="text-3xl mb-2">🎬</div>
            <h3 className="font-semibold text-text-primary mb-1">画面録画</h3>
            <p className="text-sm text-text-tertiary">
              クリック位置を自動記録
            </p>
          </div>
          <div className="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_20px_rgba(0,0,0,0.2)] animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="text-3xl mb-2">✂️</div>
            <h3 className="font-semibold text-text-primary mb-1">フレーム選択</h3>
            <p className="text-sm text-text-tertiary">
              タイムラインから簡単選択
            </p>
          </div>
          <div className="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_20px_rgba(0,0,0,0.2)] animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="text-3xl mb-2">📊</div>
            <h3 className="font-semibold text-text-primary mb-1">PPT生成</h3>
            <p className="text-sm text-text-tertiary">
              ワンクリックでエクスポート
            </p>
          </div>
        </div>

        {/* Keyboard hint */}
        <p className="text-text-tertiary text-sm mt-8">
          <kbd className="px-2 py-1 bg-white/10 rounded mx-1">Cmd</kbd> + 
          <kbd className="px-2 py-1 bg-white/10 rounded mx-1">K</kbd> 
          でコマンドパレットを開く
        </p>
      </Card>

      {/* Error Toast */}
      {showError && error && (
        <Toast
          message={`録画開始エラー: ${error}`}
          type="error"
          onClose={() => setShowError(false)}
        />
      )}
    </div>
  );
}
