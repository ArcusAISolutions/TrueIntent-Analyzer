import React from 'react';

interface FileUploadAreaProps {
  imagePreview?: string | null;
  onTextLoaded: (text: string) => void;
  onImageLoaded: (base64: string, name: string) => void;
  onClearImage: () => void;
}

const FileUploadArea: React.FC<FileUploadAreaProps> = ({ imagePreview, onTextLoaded, onImageLoaded, onClearImage }) => {
  const handleFile = (file: File) => {
    const reader = new FileReader();

    if (file.type.startsWith('image/')) {
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        if (result) {
          onImageLoaded(result, file.name);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        onTextLoaded(result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      <label className="text-sm font-bold text-slate-200 ml-1 uppercase tracking-wide">
        File Upload (Text or Image)
      </label>
      <div className="glass-button rounded-xl border border-white/10 p-4">
        <input
          type="file"
          accept=".txt,.md,.csv,.json,.log,text/plain,image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          className="w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-500"
        />
        <p className="text-xs text-slate-500 mt-2">
          Upload screenshots or exports. Images will be analyzed directly with Gemini vision.
        </p>
      </div>

      {imagePreview && (
        <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-widest text-indigo-300">Screenshot Ready</p>
            <button
              onClick={onClearImage}
              className="text-xs text-slate-400 hover:text-white"
              type="button"
            >
              Clear Image
            </button>
          </div>
          <img src={imagePreview} alt="Uploaded screenshot" className="rounded-lg border border-slate-700/60 w-full" />
        </div>
      )}
    </div>
  );
};

export default FileUploadArea;
