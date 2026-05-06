import { useCallback, useRef, useState } from 'react';
import { Upload, ImagePlus, AlertCircle } from 'lucide-react';

interface UploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
  fileCount: number;
}

const MAX_FILES = 100;
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];

export default function UploadZone({ onFilesSelected, disabled, fileCount }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');

  const validateAndPass = useCallback((files: FileList | File[]) => {
    setError('');
    const arr = Array.from(files);
    const invalid = arr.filter((f) => !ALLOWED_TYPES.includes(f.type));
    if (invalid.length > 0) {
      setError(`Format tidak didukung: ${invalid.map((f) => f.name).join(', ')}. Hanya JPG/PNG.`);
      return;
    }
    if (arr.length + fileCount > MAX_FILES) {
      setError(`Maksimal ${MAX_FILES} file. Kamu sudah punya ${fileCount} file.`);
      return;
    }
    onFilesSelected(arr);
  }, [onFilesSelected, fileCount]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;
    if (disabled) return;
    validateAndPass(e.dataTransfer.files);
  }, [disabled, validateAndPass]);

  const handleClick = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) validateAndPass(e.target.files);
    e.target.value = '';
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`
        relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
        transition-all duration-200
        ${isDragging
          ? 'border-teal-400 bg-teal-50/60 scale-[1.01]'
          : 'border-gray-300 bg-white hover:border-teal-300 hover:bg-gray-50/50'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png"
        multiple
        onChange={handleInputChange}
        className="hidden"
        disabled={disabled}
      />

      <div className="flex flex-col items-center gap-3">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${isDragging ? 'bg-teal-100' : 'bg-gray-100'}`}>
          {isDragging ? (
            <ImagePlus className="w-7 h-7 text-teal-600" />
          ) : (
            <Upload className="w-7 h-7 text-gray-400" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">
            {isDragging ? 'Lepaskan file di sini' : 'Seret & lepas gambar, atau klik untuk memilih'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            JPG / PNG, maks. {MAX_FILES} file sekaligus
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </div>
      )}
    </div>
  );
}
