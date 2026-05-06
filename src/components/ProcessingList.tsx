import { Send, Trash2, ListFilter } from 'lucide-react';
import LetterRow from './LetterRow';
import type { UploadItem } from '../lib/types';

interface ProcessingListProps {
  items: UploadItem[];
  onUpdate: (id: string, updates: Partial<UploadItem>) => void;
  onRemove: (id: string) => void;
  onSendToSheets: (id: string) => void;
  onSendAll: () => void;
  onRemoveAll: () => void;
  googleSheetsUrl: string;
}

export default function ProcessingList({
  items,
  onUpdate,
  onRemove,
  onSendToSheets,
  onSendAll,
  onRemoveAll,
  googleSheetsUrl,
}: ProcessingListProps) {
  const readyCount = items.filter((i) => i.status === 'ready' && !i.sentToSheets).length;
  const processingCount = items.filter((i) => i.status === 'processing').length;
  const sentCount = items.filter((i) => i.sentToSheets).length;

  if (items.length === 0) return null;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <ListFilter className="w-5 h-5 text-gray-600" />
          <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wider">
            Daftar Arsip Surat
          </h2>
          <span className="text-xs text-gray-400">({items.length} file)</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Stats */}
          <div className="flex items-center gap-3 mr-3 text-xs">
            {processingCount > 0 && (
              <span className="text-amber-600 font-medium">{processingCount} diproses</span>
            )}
            {readyCount > 0 && (
              <span className="text-teal-600 font-medium">{readyCount} siap</span>
            )}
            {sentCount > 0 && (
              <span className="text-emerald-600 font-medium">{sentCount} terkirim</span>
            )}
          </div>

          {readyCount > 0 && googleSheetsUrl && (
            <button
              onClick={onSendAll}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              Kirim Semua ({readyCount})
            </button>
          )}
          <button
            onClick={onRemoveAll}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus Semua
          </button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {items.map((item, idx) => (
          <LetterRow
            key={item.id}
            item={item}
            index={idx}
            onUpdate={onUpdate}
            onRemove={onRemove}
            onSendToSheets={onSendToSheets}
            googleSheetsUrl={googleSheetsUrl}
          />
        ))}
      </div>
    </div>
  );
}
