'use client';

import { useState } from 'react';
import TextInput from '@/components/TextInput';
import FileUpload from '@/components/FileUpload';
import SummaryResult from '@/components/SummaryResult';
import LengthSelector from '@/components/LengthSelector';
import { SummaryLength } from '@/lib/huggingface';
import { FileText, Type, AlertCircle, Sparkles } from 'lucide-react';

type InputMode = 'text' | 'file';

interface SummaryData {
  summary: string;
  originalWordCount: number;
  summaryWordCount: number;
  lengthType: string;
}

export default function Home() {
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [lengthType, setLengthType] = useState<SummaryLength>('medium');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
  };

  const handleSubmit = async () => {
    setError(null);
    setSummaryData(null);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('lengthType', lengthType);

      if (inputMode === 'file' && file) {
        formData.append('file', file);
      } else if (inputMode === 'text' && text.trim()) {
        formData.append('text', text);
      } else {
        throw new Error('Please provide text or upload a file');
      }

      const response = await fetch('/api/summarize', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate summary');
      }

      setSummaryData({
        summary: result.data.summary,
        originalWordCount: result.data.originalWordCount,
        summaryWordCount: result.data.summaryWordCount,
        lengthType: result.data.lengthType,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const canSubmit = (inputMode === 'text' && text.trim().length >= 50) || 
                   (inputMode === 'file' && file !== null);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
          AI Summary Generator
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Upload a document or paste text to get an AI-powered summary in seconds.
          Powered by advanced language models for accurate and concise results.
        </p>
      </div>

      {/* Main Card */}
      <div className="card p-6 space-y-6">
        {/* Input Mode Tabs */}
        <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg w-fit">
          <button
            onClick={() => {
              setInputMode('text');
              setError(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
              inputMode === 'text'
                ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Type className="w-4 h-4" />
            Paste Text
          </button>
          <button
            onClick={() => {
              setInputMode('file');
              setError(null);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
              inputMode === 'file'
                ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Upload File
          </button>
        </div>

        {/* Input Section */}
        {inputMode === 'text' ? (
          <TextInput
            value={text}
            onChange={setText}
            disabled={isLoading}
            placeholder="Paste your text here (minimum 50 characters)..."
          />
        ) : (
          <FileUpload onFileSelect={handleFileSelect} disabled={isLoading} />
        )}

        {/* Length Selector */}
        <LengthSelector
          value={lengthType}
          onChange={setLengthType}
          disabled={isLoading}
        />

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit || isLoading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          {isLoading ? 'Generating Summary...' : 'Generate Summary'}
        </button>
      </div>

      {/* Summary Result */}
      {(isLoading || summaryData) && (
        <SummaryResult
          summary={summaryData?.summary || ''}
          originalWordCount={summaryData?.originalWordCount || 0}
          summaryWordCount={summaryData?.summaryWordCount || 0}
          lengthType={summaryData?.lengthType || lengthType}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
