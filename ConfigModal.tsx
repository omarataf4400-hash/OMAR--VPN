import { Check, Copy, Download, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DNS_PROVIDERS,
  generateWireGuardConfig,
  resolveDnsAddress,
} from '../data/servers';
import { DnsProviderId, MtuPreset, VpnServer } from '../types/vpn';
import { FlagIcon } from './FlagIcon';

interface ConfigModalProps {
  server: VpnServer | null;
  dnsProvider: DnsProviderId;
  customDnsAddress: string;
  mtu: MtuPreset;
  onClose: () => void;
}

export function ConfigModal({
  server,
  dnsProvider,
  customDnsAddress,
  mtu,
  onClose,
}: ConfigModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!server) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [server, onClose]);

  if (!server) return null;

  const dnsAddress = resolveDnsAddress(dnsProvider, customDnsAddress);
  const dnsLabel =
    dnsProvider === 'custom'
      ? `DNS مخصص (${dnsAddress})`
      : `${DNS_PROVIDERS[dnsProvider].nameAr} (${dnsAddress})`;

  const configText = generateWireGuardConfig(server, dnsAddress, mtu);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(configText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([configText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OMAR_VPN-${server.id}.conf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="config-modal-title"
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <FlagIcon code={server.countryCode} />
            <div className="min-w-0">
              <h2
                id="config-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                ملف تهيئة OMAR_VPN — {server.cityAr}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                جاهز للاستيراد في تطبيق WireGuard أو تطبيقات الأنفاق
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
          <pre
            dir="ltr"
            className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto border border-slate-800 max-h-72"
          >
            {configText}
          </pre>

          {!server.isCustom && (
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              ملاحظة: استبدل <span className="font-mono" dir="ltr">&lt;YOUR_CLIENT_PRIVATE_KEY&gt;</span> بمفتاحك الخاص قبل الاستيراد. خادم DNS المحدد حالياً هو{' '}
              <span className="font-medium text-slate-900 dark:text-slate-200">
                {dnsLabel}
              </span>
              .
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ الإعدادات</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>تحميل ملف .conf</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
