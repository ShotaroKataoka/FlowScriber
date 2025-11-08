import { useState } from 'react';
import Button from '../common/Button';
import Checkbox from '../common/Checkbox';
import Modal from '../common/Modal';

interface Frame {
  id: string;
  path: string;
}

export default function ExportPage() {
  const [selectedFrames] = useState<Frame[]>([]);
  const [insertEllipse, setInsertEllipse] = useState(true);
  const [savePath, setSavePath] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [modalFrame, setModalFrame] = useState<Frame | null>(null);
  const [modalIndex, setModalIndex] = useState(0);

  const handleExport = async () => {
    setIsExporting(true);
    // Export logic here
    for (let i = 0; i <= 100; i += 10) {
      setProgress(i);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    setIsExporting(false);
  };

  const openModal = (frame: Frame, index: number) => {
    setModalFrame(frame);
    setModalIndex(index);
  };

  const navigateModal = (direction: 'prev' | 'next') => {
    const newIndex = direction === 'prev' 
      ? Math.max(0, modalIndex - 1)
      : Math.min(selectedFrames.length - 1, modalIndex + 1);
    setModalIndex(newIndex);
    setModalFrame(selectedFrames[newIndex]);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Export</h1>
      <p className="text-text-secondary mb-8">
        選択されたスクショ ({selectedFrames.length}枚)
      </p>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {selectedFrames.map((frame, index) => (
          <div
            key={frame.id}
            className="glass-card p-3 cursor-pointer hover:bg-white/10"
            onClick={() => openModal(frame, index)}
          >
            <div className="aspect-video bg-bg-tertiary rounded" />
          </div>
        ))}
      </div>

      <div className="glass-card p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">オプション</h2>
        <Checkbox
          checked={insertEllipse}
          onChange={(e) => setInsertEllipse(e.target.checked)}
          label="クリック位置に楕円を挿入"
          className="mb-4"
        />
        <div>
          <label className="block text-sm text-text-secondary mb-2">
            保存先
          </label>
          <input
            type="text"
            value={savePath}
            onChange={(e) => setSavePath(e.target.value)}
            placeholder="/path/to/output.pptx"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-text-primary"
          />
        </div>
      </div>

      <Button onClick={handleExport} disabled={isExporting}>
        {isExporting ? 'エクスポート中...' : 'PowerPointをエクスポート'}
      </Button>

      {isExporting && (
        <div className="mt-4">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-center text-text-secondary mt-2">{progress}%</p>
        </div>
      )}

      <Modal isOpen={!!modalFrame} onClose={() => setModalFrame(null)}>
        <div className="flex items-center gap-4">
          <Button 
            variant="secondary"
            onClick={() => navigateModal('prev')}
            disabled={modalIndex === 0}
          >
            &lt;
          </Button>
          <div className="flex-1">
            <div className="aspect-video bg-bg-tertiary rounded mb-4" />
            <p className="text-center text-text-secondary">
              {modalIndex + 1} / {selectedFrames.length}
            </p>
          </div>
          <Button 
            variant="secondary"
            onClick={() => navigateModal('next')}
            disabled={modalIndex === selectedFrames.length - 1}
          >
            &gt;
          </Button>
        </div>
      </Modal>
    </div>
  );
}
