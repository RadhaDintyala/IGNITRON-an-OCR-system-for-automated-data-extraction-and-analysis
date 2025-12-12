import React, { useCallback, useState } from 'react';
import { Upload, FileText, Loader2, AlertCircle } from 'lucide-react';

interface FileUploadProps {
  onAnalyze: (file: File) => void;
  isAnalyzing: boolean;
  error: string | null;
}

const FileUpload: React.FC<FileUploadProps> = ({ onAnalyze, isAnalyzing, error }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onAnalyze(e.dataTransfer.files[0]);
    }
  }, [onAnalyze]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onAnalyze(e.target.files[0]);
    }
  }, [onAnalyze]);

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-16 text-center transition-all duration-300 bg-white
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }
          ${isAnalyzing ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-blue-100 rounded-full text-blue-600">
            {isAnalyzing ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              <Upload className="w-8 h-8" />
            )}
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-900">
              {isAnalyzing ? 'Analyzing Note...' : 'Upload Medical Note'}
            </h3>
            <p className="text-gray-500 max-w-sm mx-auto">
              Drag and drop your handwritten notes, prescriptions, or lab reports here, or click to browse.
            </p>
          </div>

          {!isAnalyzing && (
            <label className="relative">
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileInput}
              />
              <span className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 cursor-pointer transition-colors">
                Select File
              </span>
            </label>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3 text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {/* Feature capabilities hint */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: FileText, title: 'OCR & Transcription', desc: 'Instantly converts handwritten text to digital format.' },
          { icon: Loader2, title: 'Pattern Recognition', desc: 'Identifies trends in vitals across multiple visits.' },
          { icon: AlertCircle, title: 'Risk Analysis', desc: 'AI-driven assessment of patient chronic risk factors.' }
        ].map((item, idx) => (
          <div key={idx} className="flex flex-col items-center text-center p-4">
            <div className="p-3 bg-gray-100 rounded-xl text-gray-600 mb-3">
              <item.icon className="w-6 h-6" />
            </div>
            <h4 className="font-medium text-gray-900">{item.title}</h4>
            <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FileUpload;