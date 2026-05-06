import { useState, useCallback } from 'react';
import { Archive, Loader2 } from 'lucide-react';
import ConfigBar from './components/ConfigBar';
import UploadZone from './components/UploadZone';
import ProcessingList from './components/ProcessingList';
import { parseOCRText } from './utils/ocrParser';
import type { UploadItem, AppConfig } from './lib/types';

const DEFAULT_CONFIG: AppConfig = {
  ocrBackendUrl: 'http://localhost:8000/process-ocr',
  googleSheetsUrl: '',
};

function App() {
  const [config, setConfig] = useState<AppConfig>(() => {
    try {
      const saved = localStorage.getItem('arsip-config');
      return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [items, setItems] = useState<UploadItem[]>([]);
  const [isProcessingAll, setIsProcessingAll] = useState(false);

  const handleConfigChange = useCallback((newConfig: AppConfig) => {
    setConfig(newConfig);
    localStorage.setItem('arsip-config', JSON.stringify(newConfig));
  }, []);

  const updateItem = useCallback((id: string, updates: Partial<UploadItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const removeAllItems = useCallback(() => {
    items.forEach((item) => {
      if (item.preview) URL.revokeObjectURL(item.preview);
    });
    setItems([]);
  }, [items]);

  const processOCR = useCallback(async (item: UploadItem): Promise<Partial<UploadItem>> => {
    if (!config.ocrBackendUrl) {
      return { status: 'ready', error: 'URL Backend OCR belum dikonfigurasi' };
    }

    try {
      const formData = new FormData();
      formData.append('file', item.file);

      const response = await fetch(config.ocrBackendUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => 'Unknown error');
        return { status: 'ready', error: `Backend error (${response.status}): ${errText}` };
      }

      const data = await response.json();
      const rawText = data.text || data.ocr_text || data.result || '';

      if (!rawText) {
        return { status: 'ready', ocrRawText: '', error: 'OCR tidak menghasilkan teks' };
      }

      const parsed = parseOCRText(rawText);
      return {
        status: 'ready',
        ocrRawText: rawText,
        nomorSurat: parsed.nomorSurat,
        perihal: parsed.perihal,
        tanggal: parsed.tanggal,
      };
    } catch (err) {
      return {
        status: 'ready',
        error: `Gagal menghubungi backend: ${err instanceof Error ? err.message : 'Unknown error'}`,
      };
    }
  }, [config.ocrBackendUrl]);

  const handleFilesSelected = useCallback(async (files: File[]) => {
    const newItems: UploadItem[] = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      status: 'pending' as const,
      ocrRawText: '',
      nomorSurat: '',
      perihal: '',
      tanggal: '',
      sentToSheets: false,
    }));

    setItems((prev) => [...prev, ...newItems]);

    setIsProcessingAll(true);
    for (const item of newItems) {
      updateItem(item.id, { status: 'processing' });
      const result = await processOCR(item);
      updateItem(item.id, result);
    }
    setIsProcessingAll(false);
  }, [processOCR, updateItem]);

  const sendToSheets = useCallback(async (id: string) => {
    if (!config.googleSheetsUrl) return;

    const item = items.find((i) => i.id === id);
    if (!item) return;

    const nomorPerihal = [item.nomorSurat, item.perihal].filter(Boolean).join(' | ');

    try {
      await fetch(config.googleSheetsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomor_perihal: nomorPerihal,
          tanggal: item.tanggal,
        }),
        mode: 'no-cors',
      });

      updateItem(id, { sentToSheets: true, status: 'sent' });
    } catch (err) {
      updateItem(id, { error: `Gagal kirim ke Sheets: ${err instanceof Error ? err.message : 'Unknown error'}` });
    }
  }, [items, config.googleSheetsUrl, updateItem]);

  const sendAll = useCallback(async () => {
    const readyItems = items.filter((i) => i.status === 'ready' && !i.sentToSheets);
    for (const item of readyItems) {
      await sendToSheets(item.id);
    }
  }, [items, sendToSheets]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-gray-200/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center shadow-sm">
              <Archive className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">Arsip Surat OCR</h1>
              <p className="text-xs text-gray-400">Ekstraksi & arsip surat dari gambar</p>
            </div>
          </div>
          {isProcessingAll && (
            <div className="flex items-center gap-2 text-sm text-amber-600 font-medium">
              <Loader2 className="w-4 h-4 animate-spin" />
              Memproses...
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <ConfigBar config={config} onConfigChange={handleConfigChange} />
        <UploadZone
          onFilesSelected={handleFilesSelected}
          disabled={isProcessingAll}
          fileCount={items.length}
        />
        <ProcessingList
          items={items}
          onUpdate={updateItem}
          onRemove={removeItem}
          onSendToSheets={sendToSheets}
          onSendAll={sendAll}
          onRemoveAll={removeAllItems}
          googleSheetsUrl={config.googleSheetsUrl}
        />
      </main>

      <footer className="border-t border-gray-200/60 bg-white/50 mt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 text-center text-xs text-gray-400">
          Arsip Surat OCR &mdash; PaddleOCR + Google Sheets Integration
        </div>
      </footer>
    </div>
  );
}

export default App;
