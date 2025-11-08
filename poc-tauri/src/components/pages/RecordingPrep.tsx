import { Video, X } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';

interface RecordingPrepProps {
  projectName: string;
  onStart: () => void;
  onCancel: () => void;
}

export default function RecordingPrep({ projectName, onStart, onCancel }: RecordingPrepProps) {
  return (
    <div className="h-screen flex items-center justify-center relative">
      {/* Background hint */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5">
        <div className="text-9xl">🎬</div>
      </div>

      {/* Preparation card */}
      <Card className="w-[500px] p-8 animate-scale-in">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center">
            <Video className="w-10 h-10 text-accent" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-3xl font-bold text-center mb-3 text-text-primary">
          録画の準備
        </h2>
        
        {/* Project name */}
        <p className="text-center text-text-secondary mb-8">
          プロジェクト: <span className="text-text-primary font-medium">{projectName}</span>
        </p>

        {/* Instructions */}
        <div className="bg-white/5 rounded-lg p-4 mb-8">
          <h3 className="text-sm font-semibold text-text-secondary mb-3">録画内容:</h3>
          <ul className="space-y-2 text-sm text-text-tertiary">
            <li className="flex items-start gap-2">
              <span className="text-accent">•</span>
              <span>画面全体が録画されます</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-accent">•</span>
              <span>マウスクリックが自動で記録されます</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-accent">•</span>
              <span>録画中は<kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">Space</kbd>または<kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">Esc</kbd>で停止できます</span>
            </li>
          </ul>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <Button 
            variant="secondary" 
            onClick={onCancel}
            className="flex-1"
          >
            <X className="w-5 h-5 inline mr-2" />
            キャンセル
          </Button>
          <Button 
            onClick={onStart}
            className="flex-1"
          >
            <Video className="w-5 h-5 inline mr-2" />
            録画開始
          </Button>
        </div>

        {/* Keyboard hint */}
        <p className="text-center text-text-tertiary text-sm mt-6">
          <kbd className="px-2 py-1 bg-white/10 rounded mx-1">Enter</kbd>
          で開始、
          <kbd className="px-2 py-1 bg-white/10 rounded mx-1">Esc</kbd>
          でキャンセル
        </p>
      </Card>
    </div>
  );
}
