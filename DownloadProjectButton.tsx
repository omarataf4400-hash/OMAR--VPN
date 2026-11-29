import { Check, Download, FolderArchive, Loader2 } from 'lucide-react';
import { useState } from 'react';

interface DownloadProjectButtonProps {
  variant?: 'primary' | 'secondary' | 'compact';
}

export function DownloadProjectButton({
  variant = 'secondary',
}: DownloadProjectButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch('/api/download-project');
      if (!response.ok) {
        throw new Error('فشل جلب ملف المشروع.');
      }
      const rawBlob = await response.blob();
      const zipBlob = new Blob([rawBlob], { type: 'application/zip' });
      const blobUrl = window.URL.createObjectURL(zipBlob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'OMAR_VPN_Project.zip';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 500);

      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (e) {
      console.error(e);
      // Fallback direct navigation
      window.location.href = '/api/download-project';
    } finally {
      setIsDownloading(false);
    }
  };

  if (variant === 'primary') {
    return (
      <button
        type="button"
        onClick={handleDownload}
        disabled={isDownloading}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg whitespace-nowrap shrink-0 transition-colors shadow-xs"
      >
        {isDownloading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : downloaded ? (
          <Check className="w-3.5 h-3.5" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{downloaded ? 'تم التحميل بنجاح' : 'تحميل كود المشروع (ZIP)'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={isDownloading}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors border ${
        downloaded
          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
      }`}
    >
      {isDownloading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : downloaded ? (
        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <FolderArchive className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
      )}
      <span>{downloaded ? 'تم التحميل بنجاح' : 'تحميل المشروع (ZIP)'}</span>
    </button>
  );
}
