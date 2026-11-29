import {
  FileCode2,
  FolderPlus,
  Loader2,
  Lock,
  Power,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Zap,
} from 'lucide-react';
import {
  ConnectionStatus,
  VpnProtocol,
  VpnServer,
} from '../types/vpn';
import { FlagIcon } from './FlagIcon';

interface ConnectionCoreProps {
  server: VpnServer;
  status: ConnectionStatus;
  protocol: VpnProtocol;
  killSwitch: boolean;
  elapsedSeconds: number;
  downloadMbps: number;
  uploadMbps: number;
  latencyMs: number;
  onToggleConnect: () => void;
  onSelectFastest: () => void;
  onProtocolChange: (protocol: VpnProtocol) => void;
  onToggleKillSwitch: () => void;
  onOpenConfig: () => void;
  onOpenImport: () => void;
}

function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function ConnectionCore({
  server,
  status,
  protocol,
  killSwitch,
  elapsedSeconds,
  downloadMbps,
  uploadMbps,
  latencyMs,
  onToggleConnect,
  onSelectFastest,
  onProtocolChange,
  onToggleKillSwitch,
  onOpenConfig,
  onOpenImport,
}: ConnectionCoreProps) {
  const isConnected = status === 'connected';
  const isConnecting = status === 'connecting';

  const protocols: { id: VpnProtocol; label: string }[] = [
    { id: 'WireGuard', label: 'وايرجارد (WireGuard)' },
    { id: 'OpenVPN', label: 'أوبن في بي إن' },
    { id: 'IKEv2', label: 'IKEv2 السريع' },
  ];

  return (
    <section
      aria-label="مركز الاتصال"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800"
    >
      {/* Status & Main Connect Action */}
      <div className="p-6 sm:p-8 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 text-sm font-semibold">
          {isConnected ? (
            <>
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-emerald-700 dark:text-emerald-400">
                متصل ومحمّي بالكامل
              </span>
            </>
          ) : isConnecting ? (
            <>
              <Loader2 className="w-5 h-5 text-amber-600 dark:text-amber-400 animate-spin shrink-0" />
              <span className="text-amber-700 dark:text-amber-400">
                جاري تأمين النفق المشفّر...
              </span>
            </>
          ) : (
            <>
              <ShieldOff className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-slate-600 dark:text-slate-400">
                الاتصال غير مفعّل
              </span>
            </>
          )}
        </div>

        {/* Central Power Button */}
        <div className="my-7">
          <button
            type="button"
            onClick={onToggleConnect}
            disabled={isConnecting}
            aria-label={isConnected ? 'قطع الاتصال' : 'بدء الاتصال بالخادم'}
            className={`group relative w-36 h-36 rounded-full flex flex-col items-center justify-center gap-2 border transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-500/30 active:scale-[0.98] disabled:cursor-wait ${
              isConnected
                ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-700 dark:border-emerald-400 text-white dark:text-slate-950 shadow-sm hover:bg-emerald-700 dark:hover:bg-emerald-400'
                : isConnecting
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                  : 'bg-slate-950 dark:bg-slate-100 border-slate-900 dark:border-slate-200 text-white dark:text-slate-950 hover:bg-teal-800 dark:hover:bg-teal-400 hover:border-teal-800 dark:hover:border-teal-400'
            }`}
          >
            <Power className="w-8 h-8 transition-transform duration-150 group-hover:scale-105" />
            <span className="text-sm font-semibold whitespace-nowrap">
              {isConnected
                ? 'إيقاف الاتصال'
                : isConnecting
                  ? 'جاري الربط'
                  : 'اتصال الآن'}
            </span>
          </button>
        </div>

        {/* Selected Server Summary */}
        <div className="w-full flex items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 text-right min-w-0">
            <FlagIcon code={server.countryCode} className="w-8 h-6" />
            <div className="min-w-0">
              <div className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                {server.cityAr}، {server.countryAr}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                <span className="font-mono tabular-nums" dir="ltr">
                  {server.uplinkGbps} Gbps
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums" dir="ltr">
                  {latencyMs} ms
                </span>
                <span aria-hidden="true">·</span>
                <span>ضغط {server.loadPercent}%</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onSelectFastest}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 border border-teal-200 dark:border-teal-800 rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>الأقوى تلقائياً</span>
          </button>
        </div>
      </div>

      {/* Live Tunnel Metrics Row */}
      <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 dark:divide-slate-800">
        <div className="p-4 text-center">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            مدة الاتصال
          </div>
          <div
            className="text-sm sm:text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100"
            dir="ltr"
          >
            {isConnected ? formatDuration(elapsedSeconds) : '00:00:00'}
          </div>
        </div>
        <div className="p-4 text-center">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            التنزيل
          </div>
          <div
            className="text-sm sm:text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100"
            dir="ltr"
          >
            {isConnected ? `${downloadMbps.toFixed(1)} Mbps` : '—'}
          </div>
        </div>
        <div className="p-4 text-center">
          <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            الرفع
          </div>
          <div
            className="text-sm sm:text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100"
            dir="ltr"
          >
            {isConnected ? `${uploadMbps.toFixed(1)} Mbps` : '—'}
          </div>
        </div>
      </div>

      {/* Virtual IP & Encryption Summary */}
      <div className="px-6 py-4 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span>عنوان الخروج الافتراضي:</span>
          </div>
          <span
            className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100"
            dir="ltr"
          >
            {isConnected ? server.ip : 'غير مخفي (مباشر)'}
          </span>
        </div>
        {isConnected && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            لإظهار علامة <strong>VPN</strong> في شريط هاتفك أو جهازك وتوجيه كل التطبيقات فعلياً، اضغط على <strong>تصدير ملف .conf</strong> أدناه وشغّله عبر تطبيق WireGuard.
          </p>
        )}
      </div>

      {/* Quick Controls: Protocol + Kill Switch + Export/Import Config */}
      <div className="p-6 space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              بروتوكول التشفير
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {protocol === 'WireGuard'
                ? 'أعلى سرعة واستقرار'
                : protocol === 'OpenVPN'
                  ? 'توافق قياسي واسع'
                  : 'تنقل سريع للشبكات'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {protocols.map((p) => {
              const active = protocol === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onProtocolChange(p.id)}
                  className={`py-2 px-1.5 text-xs font-medium rounded-md truncate transition-colors duration-150 ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            role="switch"
            aria-checked={killSwitch}
            onClick={onToggleKillSwitch}
            className="flex items-center justify-between w-full gap-3 py-1 text-right group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {killSwitch ? (
                <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  مفتاح الإيقاف التلقائي
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  يمنع تسرب الاتصال عند انقطاع النفق فجأة
                </div>
              </div>
            </div>
            <span
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 ${
                killSwitch
                  ? 'bg-teal-700 dark:bg-teal-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
                  killSwitch ? '-translate-x-6' : '-translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[42px] text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 dark:hover:bg-teal-900/50 border border-teal-200 dark:border-teal-800 rounded-lg transition-colors duration-150 whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4 shrink-0" />
            <span>استيراد Config من موقع</span>
          </button>

          <button
            type="button"
            onClick={onOpenConfig}
            className="inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[42px] text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors duration-150 whitespace-nowrap"
          >
            <FileCode2 className="w-4 h-4 shrink-0" />
            <span>تصدير ملف .conf</span>
          </button>
        </div>
      </div>
    </section>
  );
}
