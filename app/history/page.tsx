'use client';

import { useEffect, useState } from 'react';
import { Trash2, FileText, Calendar, ChevronLeft, ChevronRight, AlertCircle, History as HistoryIcon } from 'lucide-react';

interface Summary {
  id: string;
  fileName: string | null;
  summaryResult: string;
  lengthType: string;
  wordCount: number;
  summaryWordCount: number;
  createdAt: string;
  originalText: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function HistoryPage() {
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchHistory = async (page: number = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/history?page=${page}&limit=10`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch history');
      }

      setSummaries(result.data.summaries);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this summary?')) {
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/history?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete summary');
      }

      // Refresh the list
      await fetchHistory(pagination.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const truncateText = (text: string, maxLength: number = 200) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">Loading history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <button
          onClick={() => fetchHistory()}
          className="mt-4 btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <HistoryIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
          No summaries yet
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          Generate your first summary to see it here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Summary History</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {pagination.total} {pagination.total === 1 ? 'summary' : 'summaries'} saved
          </p>
        </div>
      </div>

      {/* Summary List */}
      <div className="space-y-4">
        {summaries.map((summary) => (
          <div
            key={summary.id}
            className="card overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {summary.fileName || 'Text Input'}
                  </h3>
                  <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(summary.createdAt)}
                    </span>
                    <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-xs capitalize">
                      {summary.lengthType}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDelete(summary.id)}
                disabled={deletingId === summary.id}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {expandedId === summary.id
                  ? summary.summaryResult
                  : truncateText(summary.summaryResult)}
              </p>
              {summary.summaryResult.length > 200 && (
                <button
                  onClick={() => setExpandedId(expandedId === summary.id ? null : summary.id)}
                  className="text-primary-600 dark:text-primary-400 text-sm font-medium mt-2 hover:underline"
                >
                  {expandedId === summary.id ? 'Show less' : 'Show more'}
                </button>
              )}
            </div>

            {/* Stats */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
              <div className="flex gap-4 text-sm text-gray-600 dark:text-gray-300">
                <span>
                  <span className="font-medium">Original:</span> {summary.wordCount} words
                </span>
                <span>
                  <span className="font-medium">Summary:</span> {summary.summaryWordCount} words
                </span>
                <span>
                  <span className="font-medium">Reduction:</span>{' '}
                  <span className="text-green-600 dark:text-green-400">
                    {Math.round((1 - summary.summaryWordCount / summary.wordCount) * 100)}%
                  </span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => fetchHistory(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => fetchHistory(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
