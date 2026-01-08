
import React, { useState } from 'react';
import { editProductImage } from '../services/geminiService';

interface ImageEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  onSave: (newUrl: string) => void;
}

export const ImageEditModal: React.FC<ImageEditModalProps> = ({ isOpen, onClose, imageUrl, onSave }) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(imageUrl);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEdit = async () => {
    if (!prompt.trim()) return;
    setIsProcessing(true);
    setError(null);
    try {
      const result = await editProductImage(imageUrl, prompt);
      if (result) {
        setPreviewUrl(result);
        setPrompt('');
      } else {
        setError("无法生成编辑后的图像。");
      }
    } catch (err) {
      setError("编辑图像时发生错误。");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row">
        {/* Preview Area */}
        <div className="flex-1 bg-gray-100 p-8 flex items-center justify-center relative min-h-[300px]">
          {isProcessing && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 font-medium text-blue-800">Gemini 正在编辑...</p>
            </div>
          )}
          <img 
            src={previewUrl} 
            alt="预览" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
          />
        </div>

        {/* Controls Area */}
        <div className="w-full md:w-80 p-6 flex flex-col bg-white border-l border-gray-100">
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-xl font-bold text-gray-900">AI 图像编辑器</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p className="text-sm text-gray-500 mb-4">
            描述您想如何修改图像。例如：“将背景改为白色”，“使其看起来像复古风格”。
          </p>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="请输入编辑指令..."
            className="flex-1 p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-4"
          />

          {error && <p className="text-xs text-red-500 mb-4">{error}</p>}

          <div className="flex flex-col gap-2 mt-auto">
            <button
              onClick={handleEdit}
              disabled={isProcessing || !prompt.trim()}
              className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-200"
            >
              应用修改
            </button>
            <button
              onClick={() => onSave(previewUrl)}
              disabled={isProcessing || previewUrl === imageUrl}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors shadow-lg shadow-green-200"
            >
              保存至目录
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
