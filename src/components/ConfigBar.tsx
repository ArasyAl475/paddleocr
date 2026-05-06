import { Settings, Link, Server, Sheet } from 'lucide-react';
import type { AppConfig } from '../lib/types';

interface ConfigBarProps {
  config: AppConfig;
  onConfigChange: (config: AppConfig) => void;
}

export default function ConfigBar({ config, onConfigChange }: ConfigBarProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5 text-gray-600" />
        <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wider">Konfigurasi Endpoint</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5">
            <Server className="w-3.5 h-3.5" />
            Backend Python OCR
          </label>
          <div className="relative">
            <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="url"
              value={config.ocrBackendUrl}
              onChange={(e) => onConfigChange({ ...config, ocrBackendUrl: e.target.value })}
              placeholder="http://localhost:8000/process-ocr"
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
            />
          </div>
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-1.5">
            <Sheet className="w-3.5 h-3.5" />
            Google Apps Script URL
          </label>
          <div className="relative">
            <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="url"
              value={config.googleSheetsUrl}
              onChange={(e) => onConfigChange({ ...config, googleSheetsUrl: e.target.value })}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
