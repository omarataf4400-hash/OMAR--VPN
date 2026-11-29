import {
  CheckCircle2,
  FileUp,
  Globe,
  Link2,
  Loader2,
  ClipboardPaste,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { VpnServer } from '../types/vpn';
import { parseVpnConfigContent } from '../utils/configParser';

interface ImportConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportServers: (servers: VpnServer[]) => void;
}

type ImportSourceTab = 'url' | 'file' | 'paste';

export function ImportConfigModal({
  isOpen,
  onClose,
  onImportServers,
}: ImportConfigModalProps) {
  const [sourceTab, setSourceTab] = useState<ImportSourceTab>('url');
  const [urlInput, setUrlInput] = useState('');
  const [customName, setCustomName] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [fileName, setFileName] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleFetchFromUrl = async () => {
    resetMessages();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('يرجى إدخال رابط ملف Config أو رابط الاشتراك من الموقع.');
      return;
    }

    setIsFetching(true);
    try {
      const response = await fetch('/api/fetch-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data?.error || 'تعذّر تحميل الملف من الرابط.');
        return;
      }

      const content = String(data.content || '');
      const parsed = parseVpnConfigContent(content, {
        customName,
        sourceUrl: trimmed,
        filename: data.filename,
      });

      onImportServers(parsed.servers);
      setSuccessMsg(
        `تم استيراد ${parsed.servers.length} سيرفر بنجاح (${parsed.detectedFormat}).`
      );
      setUrlInput('');
      setCustomName('');
      window.setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 900);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء جلب الملف من الموقع.'
      );
    } finally {
      setIsFetching(false);
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    resetMessages();
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setRawContent(content);
    };
    reader.onerror = () => {
      setErrorMsg('تعذّر قراءة الملف المحدد.');
    };
    reader.readAsText(file);
  };

  const handleImportText = () => {
    resetMessages();
    try {
      const parsed = parseVpnConfigContent(rawContent, {
        customName,
        filename: fileName || undefined,
      });
      onImportServers(parsed.servers);
      setSuccessMsg(
        `تمت إضافة ${parsed.servers.length} سيرفر بنجاح (${parsed.detectedFormat}).`
      );
      setRawContent('');
      setFileName('');
      setCustomName('');
      window.setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 900);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذّر قراءة محتوى التهيئة.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-config-title"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Globe className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
            <div className="min-w-0">
              <h2
                id="import-config-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                إضافة واستيراد ملف Config
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                حمّل إعدادات السيرفر من رابط موقع أو ملف من جهازك وأضفه للتطبيق
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Source Selector Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setSourceTab('url');
                resetMessages();
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                sourceTab === 'url'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>من رابط موقع</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceTab('file');
                resetMessages();
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                sourceTab === 'file'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <FileUp className="w-3.5 h-3.5 shrink-0" />
              <span>رفع ملف</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceTab('paste');
                resetMessages();
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                sourceTab === 'paste'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5 shrink-0" />
              <span>لصق النص</span>
            </button>
          </div>

          {/* Optional Custom Name */}
          <div>
            <label
              htmlFor="custom-server-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              اسم السيرفر داخل التطبيق (اختياري)
            </label>
            <input
              id="custom-server-name"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="مثال: سيرفري السريع - ألمانيا"
              className="w-full px-3.5 py-2 min-h-[40px] text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          {/* Tab 1: Fetch from URL */}
          {sourceTab === 'url' && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="config-url-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  رابط ملف Config أو رابط الاشتراك من الموقع
                </label>
                <input
                  id="config-url-input"
                  type="url"
                  dir="ltr"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://example.com/server-wg0.conf"
                  className="w-full px-3.5 py-2 min-h-[42px] text-sm font-mono bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                يدعم جلب ملفات WireGuard (<span className="font-mono" dir="ltr">.conf</span>) و OpenVPN (<span className="font-mono" dir="ltr">.ovpn</span>) وروابط الاشتراك مباشرة عبر الخادم بدون قيود المتصفح.
              </p>
            </div>
          )}

          {/* Tab 2: Upload File */}
          {sourceTab === 'file' && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".conf,.ovpn,.txt,.json"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors flex flex-col items-center justify-center gap-2 text-center"
              >
                <FileUp className="w-6 h-6 text-teal-700 dark:text-teal-400" />
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {fileName ? `تم اختيار: ${fileName}` : 'اضغط لاختيار ملف .conf أو .ovpn من جهازك'}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  يدعم ملفات WireGuard و OpenVPN والملفات النصية
                </span>
              </button>
            </div>
          )}

          {/* Tab 3: Paste Raw Content */}
          {sourceTab === 'paste' && (
            <div>
              <label
                htmlFor="raw-config-textarea"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                محتوى التهيئة أو روابط السيرفرات
              </label>
              <textarea
                id="raw-config-textarea"
                dir="ltr"
                rows={6}
                value={rawContent}
                onChange={(e) => setRawContent(e.target.value)}
                placeholder={`[Interface]\nPrivateKey = ...\nAddress = 10.8.0.2/24\n\n[Peer]\nPublicKey = ...\nEndpoint = 185.217.68.14:51820`}
                className="w-full p-3 text-xs font-mono bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-lg flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              إلغاء
            </button>

            {sourceTab === 'url' ? (
              <button
                type="button"
                onClick={handleFetchFromUrl}
                disabled={isFetching}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
              >
                {isFetching && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isFetching ? 'جاري التحميل...' : 'تحميل وإضافة للتطبيق'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleImportText}
                disabled={!rawContent.trim()}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <span>حفظ وإضافة السيرفر</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
