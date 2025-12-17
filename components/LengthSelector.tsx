'use client';

import { SummaryLength } from '@/lib/huggingface';

interface LengthSelectorProps {
  value: SummaryLength;
  onChange: (value: SummaryLength) => void;
  disabled?: boolean;
}

const LENGTH_OPTIONS: { value: SummaryLength; label: string; description: string }[] = [
  { value: 'short', label: 'Short', description: '20-50 words' },
  { value: 'medium', label: 'Medium', description: '50-130 words' },
  { value: 'long', label: 'Long', description: '100-250 words' },
];

export default function LengthSelector({ value, onChange, disabled = false }: LengthSelectorProps) {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Summary Length
      </label>
      <div className="grid grid-cols-3 gap-3">
        {LENGTH_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            disabled={disabled}
            className={`
              px-4 py-3 rounded-lg border-2 transition-all duration-200 text-center
              ${value === option.value
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                : 'border-gray-200 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-600 text-gray-700 dark:text-gray-300'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className="font-semibold">{option.label}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{option.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
