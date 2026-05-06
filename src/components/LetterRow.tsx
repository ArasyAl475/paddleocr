import { useState } from 'react';
import {
  Image,
  Loader2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import type { UploadItem } from '../lib/types';

interface LetterRowProps {
  item: UploadItem;
  index: number;
  onUpdate: (id: string, updates: Partial<UploadItem>) => void;
  onRemove: (id: string) => void;
  onSendToSheets: (id: string) => void;
  googleSheetsUrl: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: 'Belum diproses', color: 'bg-gray-100 text-gray-600', icon: <Clock className="w-3.5 h-3.5" /> },
  processing: { label: 'Sedang diproses', color: 'bg-amber-50 text-amber-700', icon: <Loader2 className="w-3.5 h-3.5 animate-spin" /> },
  ready: { label: 'Siap Kirim', color: 'bg-teal-50 text-teal-700', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  sent: { label: 'Terkirim', color: 'bg-emerald-50 text-emerald-700', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
};

export default function LetterRow({ item, index, onUpdate, onRemove, onSendToSheets, googleSheetsUrl }: LetterRowProps) {
  const [expanded, setExpanded] = useState(false);

  const status = statusConfig[item.status] || statusConfig.pending;
  const nomorPerihal = [item.nomorSurat, item.perihal].filter(Boolean).join(' | ');

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
      <div className="flex items-start gap-4 p-4">
        {/* Number */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-500">
          {index + 1}
        </div>

        {/* Thumbnail */}
        <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
          {item.preview ? (
            <img src={item.preview} alt={item.file.name} className="w-full h-full object-cover" />
          ) : (
            <Image className="w-6 h-6 text-gray-400" />
          )}
        </div>

        {/* File info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800 truncate" title={item.file.name}>
            {item.file.name}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {(item.file.size / 1024).toFixed(1)} KB
          </p>
        </div>

        {/* Status badge */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.icon}
          {status.label}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          {item.status === 'ready' && !item.sentToSheets && googleSheetsUrl && (
            <button
              onClick={() => onSendToSheets(item.id)}
              className="p-2 rounded-lg bg-teal-50 text-teal-600 hover:bg-teal-100 transition-colors"
              title="Kirim ke Google Sheets"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 transition-colors"
            title="Detail"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onRemove(item.id)}
            className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
            title="Hapus"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expanded detail / edit area */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 bg-gray-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nomor & Perihal */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5">
                <FileText className="w-3.5 h-3.5" />
                Nomor & Perihal
              </label>
              <input
                type="text"
                value={nomorPerihal}
                onChange={(e) => {
                  const val = e.target.value;
                  const parts = val.split(' | ');
                  onUpdate(item.id, {
                    nomorSurat: parts[0] || '',
                    perihal: parts.slice(1).join(' | ') || '',
                  });
                }}
                placeholder="No 4581/PT09.H1/R/1991 | Prihal pelaksanaan proyek"
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
                disabled={item.status === 'processing'}
              />
            </div>

            {/* Tanggal */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5">
                <Clock className="w-3.5 h-3.5" />
                Tanggal
              </label>
              <input
                type="text"
                value={item.tanggal}
                onChange={(e) => onUpdate(item.id, { tanggal: e.target.value })}
                placeholder="10 SEP 1990 atau 1990-09-10"
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
                disabled={item.status === 'processing'}
              />
            </div>
          </div>

          {/* OCR raw text */}
          {item.ocrRawText && (
            <div className="mt-3">
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">Teks OCR Mentah</label>
              <pre className="text-xs text-gray-600 bg-white border border-gray-200 rounded-lg p-3 max-h-40 overflow-auto whitespace-pre-wrap font-mono leading-relaxed">
                {item.ocrRawText}
              </pre>
            </div>
          )}

          {/* Error */}
          {item.error && (
            <div className="mt-3 flex items-start gap-2 text-xs text-red-600 bg-red-50 rounded-lg p-3">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {item.error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
