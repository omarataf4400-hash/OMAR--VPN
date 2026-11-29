import {
  Download,
  FileCode2,
  FolderArchive,
  FolderPlus,
  Info,
  Moon,
  Shield,
  Smartphone,
  Sun,
} from 'lucide-react';
import { DNS_PROVIDERS } from '../data/servers';
import {
  DnsProviderId,
  MtuPreset,
  SplitTunnelMode,
  VpnProtocol,
  VpnServer,
  VpnSettings,
} from '../types/vpn';
import { DownloadProjectButton } from './DownloadProjectButton';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsPanelProps {
  settings: VpnSettings;
  selectedServer: VpnServer;
  onUpdateSettings: (partial: Partial<VpnSettings>) => void;
  onOpenConfig: () => void;
  onOpenImportModal: () => void;
}

export function SettingsPanel({
  settings,
  selectedServer,
  onUpdateSettings,
  onOpenConfig,
  onOpenImportModal,
}: SettingsPanelProps) {
  const protocols: { id: VpnProtocol; title: string; badge?: string; desc: string }[] = [
    {
      id: 'WireGuard',
      title: 'وايرجارد (WireGuard)',
      badge: 'الأسرع',
      desc: 'بروتوكول حديث وخفيف الوزن بأعلى سرعة وأقل استهلاك للبطارية.',
    },
    {
      id: 'OpenVPN',
      title: 'أوبن في بي إن (OpenVPN)',
      desc: 'معيار تشفير مفتوح المصدر موثوق ومتوافق مع أغلب الشبكات المقيدة.',
    },
    {
      id: 'IKEv2',
      title: 'آيك في 2 (IKEv2)',
      desc: 'ممتاز للتنقل المستمر بين شبكة الواي فاي وبيانات الهاتف.',
    },
  ];

  const toggles: {
    key:
      | 'killSwitch'
      | 'dnsLeakProtection'
      | 'adBlocker'
      | 'autoReconnect'
      | 'obfuscation'
      | 'autoConnectWifi';
    title: string;
    description: string;
  }[] = [
    {
      key: 'killSwitch',
      title: 'مفتاح الإيقاف التلقائي (Kill Switch)',
      description:
        'يوقف حركة الإنترنت فوراً إذا انقطع الاتصال بالسيرفر لمنع كشف عنوان IP الحقيقي.',
    },
    {
      key: 'dnsLeakProtection',
      title: 'حماية تسرب DNS ومنع IPv6',
      description:
        'يفرض تمرير جميع استعلامات الأسماء عبر النفق المشفّر ويمنع تسرب عناوين IPv6.',
    },
    {
      key: 'adBlocker',
      title: 'حظر الإعلانات والمتتبعات الضارة',
      description:
        'يقوم بتصفية نطاقات التتبع والإعلانات والبرمجيات الخبيثة على مستوى DNS قبل تحميلها.',
    },
    {
      key: 'autoReconnect',
      title: 'إعادة الاتصال التلقائي عند الانقطاع',
      description:
        'يعيد ربط الجلسة تلقائياً بأقرب سيرفر قوي إذا تذبذب الاتصال أو تغيّرت الشبكة.',
    },
    {
      key: 'obfuscation',
      title: 'تمويه الاتصال لتجاوز الحجب',
      description:
        'يُخفي بصمة بروتوكول VPN لتبدو كحركة تصفح عادية في الشبكات المقيدة.',
    },
    {
      key: 'autoConnectWifi',
      title: 'اتصال تلقائي على شبكات الواي فاي العامة',
      description:
        'يفعّل الحماية تلقائياً عند الاتصال بشبكات الفنادق أو المقاهي أو المطارات.',
    },
  ];

  const mtuOptions: { value: MtuPreset; label: string; note: string }[] = [
    { value: 1420, label: '1420 (قياسي متوازن)', note: 'موصى به لمعظم الشبكات' },
    { value: 1280, label: '1280 (للشبكات الضعيفة)', note: 'يمنع تقطع الحزم في الشبكات المقيدة' },
    { value: 1480, label: '1480 (أقصى سرعة)', note: 'لخطوط الألياف البصرية السريعة' },
  ];

  const splitOptions: { value: SplitTunnelMode; label: string; desc: string }[] = [
    {
      value: 'all',
      label: 'توجيه كامل لحركة الإنترنت',
      desc: 'جميع الاتصالات تمر عبر السيرفر المشفّر لحماية شاملة.',
    },
    {
      value: 'bypass-lan',
      label: 'استثناء الشبكة المحلية (LAN)',
      desc: 'يسمح بالوصول للطابعات والأجهزة المنزلية مع حماية باقي التصفح.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
              إعدادات الحماية والشبكة — <span dir="ltr">OMAR_VPN</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              تحكم بجميع خصائص الأمان والتشفير وخادم DNS واستيراد الملفات باللغة العربية.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <DownloadProjectButton />
            <PWAInstallButton />
            <button
              type="button"
              onClick={onOpenImportModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 border border-teal-200 dark:border-teal-800 rounded-lg whitespace-nowrap shrink-0 transition-colors"
            >
              <FolderPlus className="w-4 h-4 shrink-0" />
              <span>استيراد Config</span>
            </button>
          </div>
        </div>

        {/* Security Toggles */}
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {toggles.map((item) => {
            const enabled = settings[item.key];
            return (
              <div
                key={item.key}
                className="px-6 py-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.description}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => onUpdateSettings({ [item.key]: !enabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    enabled
                      ? 'bg-teal-700 dark:bg-teal-500'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
                      enabled ? '-translate-x-6' : '-translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Protocol Selection */}
        <div className="p-6 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            بروتوكول الاتصال الافتراضي
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {protocols.map((p) => {
              const active = settings.protocol === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdateSettings({ protocol: p.id })}
                  className={`p-4 text-right rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    active
                      ? 'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {p.title}
                    </span>
                    {p.badge && (
                      <span className="text-xs font-medium text-teal-700 dark:text-teal-400 shrink-0">
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {p.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* DNS Provider */}
        <div className="p-6 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            خادم الأسماء (DNS) المخصص
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              Object.keys(DNS_PROVIDERS) as Exclude<DnsProviderId, 'custom'>[]
            ).map((dnsId) => {
              const provider = DNS_PROVIDERS[dnsId];
              const active = settings.dnsProvider === dnsId;
              return (
                <button
                  key={dnsId}
                  type="button"
                  onClick={() => onUpdateSettings({ dnsProvider: dnsId })}
                  className={`p-4 text-right rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    active
                      ? 'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {provider.nameAr}
                    </span>
                    <span
                      className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400"
                      dir="ltr"
                    >
                      {provider.address}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {provider.descriptionAr}
                  </p>
                </button>
              );
            })}

            {/* Custom DNS Option */}
            <div
              onClick={() => onUpdateSettings({ dnsProvider: 'custom' })}
              className={`p-4 text-right rounded-lg border cursor-pointer transition-colors duration-150 ${
                settings.dnsProvider === 'custom'
                  ? 'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/30'
                  : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  عنوان DNS يدوي مخصص
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  يدوي
                </span>
              </div>
              <input
                type="text"
                dir="ltr"
                value={settings.customDnsAddress}
                onFocus={() => onUpdateSettings({ dnsProvider: 'custom' })}
                onChange={(e) =>
                  onUpdateSettings({
                    dnsProvider: 'custom',
                    customDnsAddress: e.target.value,
                  })
                }
                placeholder="8.8.8.8"
                aria-label="عنوان DNS اليدوي"
                className="w-full px-3 py-1.5 text-xs font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>
        </div>

        {/* MTU & Split Tunneling */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <label
              htmlFor="mtu-select"
              className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              حجم حزمة النقل (MTU)
            </label>
            <select
              id="mtu-select"
              value={settings.mtu}
              onChange={(e) =>
                onUpdateSettings({ mtu: Number(e.target.value) as MtuPreset })
              }
              className="w-full px-3 py-2 min-h-[40px] text-xs font-medium bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {mtuOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mtuOptions.find((m) => m.value === settings.mtu)?.note}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              وضع توجيه الشبكة
            </div>
            <div className="space-y-2">
              {splitOptions.map((opt) => {
                const active = settings.splitTunnelMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ splitTunnelMode: opt.value })
                    }
                    className={`w-full p-2.5 text-right rounded-lg border text-xs transition-colors ${
                      active
                        ? 'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/30 text-slate-950 dark:text-white font-semibold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div>{opt.label}</div>
                    <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
              مظهر التطبيق
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              اختر بين الوضع الفاتح الهادئ أو الوضع الداكن المريح للعين
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>فاتح</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>داكن</span>
            </button>
          </div>
        </div>

        {/* Export Config */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                تصدير ملف التهيئة لنظامك ({selectedServer.cityAr})
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                قم بتحميل ملف التهيئة (<span className="font-mono" dir="ltr">.conf</span>) لتشغيل الاتصال على Windows أو macOS أو Android أو iOS.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenConfig}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg whitespace-nowrap shrink-0 transition-colors"
          >
            <FileCode2 className="w-4 h-4" />
            <span>عرض وتحميل الملف</span>
          </button>
        </div>

        {/* Download Complete Project ZIP with Android Starter */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-teal-50/50 dark:bg-teal-950/20">
          <div className="flex items-start gap-3">
            <FolderArchive className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>تحميل كود المشروع كاملاً (ملف ZIP)</span>
                <span className="text-xs font-medium text-teal-700 dark:text-teal-400">· يشمل ملفات Android APK</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                حمّل ملف <span className="font-mono font-medium" dir="ltr">OMAR_VPN_Project.zip</span> كاملاً بنقرة واحدة، ويحتوي على الكود المصدري وخدمة أندرويد الجاهزة لإظهار علامة المفتاح 🔑 ونفق VPN الحقيقي.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <DownloadProjectButton variant="primary" />
          </div>
        </div>
      </section>

      {/* Honest Browser Scope Note */}
      <div className="px-5 py-4 bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
        <p>
          ملاحظة تقنية: يمكنك استيراد ملفات Config من المواقع أو جهازك وتجربتها وتوليد ملفات WireGuard المخصّصة مباشرة من هذه الواجهة. وبسبب قيود أمان المتصفحات التي تمنع تعديل مسارات شبكة النظام مباشرة، يمكنك تصدير الملف واستيراده في تطبيق WireGuard الرسمي لتطبيق النفق الفعلي على جهازك.
        </p>
      </div>
    </div>
  );
}
