import { Chrome, Download, ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'compact';
}

export function PWAInstallButton({
  variant = 'default',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) return;
      return;
    }
    setShowGuide(true);
  };

  const isEmbeddedIframe =
    typeof window !== 'undefined' && window.self !== window.top;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'compact'
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 border border-teal-200 dark:border-teal-800 rounded-lg whitespace-nowrap shrink-0 transition-colors'
            : 'inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg whitespace-nowrap shrink-0 transition-colors'
        }
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Chrome className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{isIOS ? 'تثبيت على الجهاز' : 'تثبيت في Chrome'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Chrome className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
                <h2
                  id="pwa-guide-title"
                  className="text-base font-semibold text-slate-900 dark:text-slate-100"
                >
                  {isIOS
                    ? 'تثبيت OMAR_VPN على iPhone / iPad'
                    : 'إضافة OMAR_VPN إلى Chrome'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {isIOS ? (
                <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm">
                  <li>
                    اضغط على أيقونة <strong>المشاركة (Share)</strong> في شريط Safari.
                  </li>
                  <li>
                    اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                  </li>
                  <li>
                    اضغط <strong>إضافة</strong> ليظهر تطبيق <span dir="ltr">OMAR_VPN</span> على شاشتك.
                  </li>
                </ol>
              ) : (
                <>
                  {isEmbeddedIframe && (
                    <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-lg p-3">
                      متصفح Chrome لا يسمح بالتثبيت المباشر من داخل نافذة المعاينة المدمجة. افتح التطبيق في تبويب مستقل ثم ثبّته بضغطة واحدة.
                    </p>
                  )}

                  <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm">
                    {isEmbeddedIframe && (
                      <li>
                        اضغط على زر <strong>فتح في تبويب Chrome مستقل</strong> أدناه.
                      </li>
                    )}
                    <li>
                      اضغط على أيقونة <strong>التثبيت</strong> في شريط العنوان أعلى المتصفح، أو من قائمة Chrome (<span dir="ltr">⋮</span>) اختر{' '}
                      <strong>البث والحفظ والمشاركة ← تثبيت OMAR_VPN</strong>.
                    </li>
                    <li>
                      سيتم إنشاء اختصار مستقل للتطبيق على سطح المكتب أو شاشة الهاتف مع دعم العمل دون إنترنت.
                    </li>
                  </ol>
                </>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                {!isIOS && isEmbeddedIframe && (
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg whitespace-nowrap transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>فتح في تبويب Chrome مستقل</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  حسناً
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
