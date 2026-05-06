export type LetterStatus = 'pending' | 'processing' | 'ready' | 'sent';

export interface LetterArchive {
  id: string;
  user_id?: string;
  file_name: string;
  file_url: string;
  ocr_raw_text: string;
  nomor_surat: string;
  perihal: string;
  tanggal: string;
  status: LetterStatus;
  sent_to_sheets: boolean;
  created_at: string;
  updated_at: string;
}

export interface UploadItem {
  id: string;
  file: File;
  preview: string;
  status: LetterStatus;
  ocrRawText: string;
  nomorSurat: string;
  perihal: string;
  tanggal: string;
  sentToSheets: boolean;
  error?: string;
}

export interface AppConfig {
  ocrBackendUrl: string;
  googleSheetsUrl: string;
}
