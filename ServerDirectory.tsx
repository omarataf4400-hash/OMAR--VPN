import {
  Activity,
  Check,
  FileCode2,
  FolderPlus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ConnectionStatus,
  RegionId,
  SortMode,
  VpnServer,
} from '../types/vpn';
import { FlagIcon } from './FlagIcon';

interface ServerDirectoryProps {
  servers: VpnServer[];
  latencies: Record<string, number>;
  selectedServerId: string;
  connectionStatus: ConnectionStatus;
  favorites: string[];
  isTestingLatency: boolean;
  compact?: boolean;
  onSelectAndConnect: (serverId: string) => void;
  onToggleFavorite: (serverId: string) => void;
  onDeleteCustomServer: (serverId: string) => void;
  onRunLatencyTest: () => void;
  onOpenConfigForServer: (server: VpnServer) => void;
  onOpenImportModal: () => void;
}

const REGIONS: { id: RegionId; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'middle-east', label: 'الشرق الأوسط' },
  { id: 'europe', label: 'أوروبا' },
  { id: 'americas', label: 'أمريكا' },
  { id: 'asia', label: 'آسيا وأوقيانوسيا' },
  { id: 'custom', label: 'سيرفراتي المخصصة' },
];

export function ServerDirectory({
  servers,
  latencies,
  selectedServerId,
  connectionStatus,
  favorites,
  isTestingLatency,
  compact = false,
  onSelectAndConnect,
  onToggleFavorite,
  onDeleteCustomServer,
  onRunLatencyTest,
  onOpenConfigForServer,
  onOpenImportModal,
}: ServerDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId>('all');
  const [sortMode, setSortMode] = useState<SortMode>('strength');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const customCount = useMemo(
    () => servers.filter((s) => s.isCustom).length,
    [servers]
  );

  const filteredServers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return servers
      .filter((s) => {
        if (onlyFavorites && !favorites.includes(s.id)) return false;
        if (regionFilter !== 'all' && s.region !== regionFilter) return false;
        if (!q) return true;
        return (
          s.countryAr.toLowerCase().includes(q) ||
          s.cityAr.toLowerCase().includes(q) ||
          s.regionAr.toLowerCase().includes(q) ||
          s.ip.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Always prioritize custom servers when user views 'custom'
        if (sortMode === 'latency') {
          return (
            (latencies[a.id] ?? a.baseLatencyMs) -
            (latencies[b.id] ?? b.baseLatencyMs)
          );
        }
        if (sortMode === 'load') {
          return a.loadPercent - b.loadPercent;
        }
        if (b.strengthScore !== a.strengthScore) {
          return b.strengthScore - a.strengthScore;
        }
        return (
          (latencies[a.id] ?? a.baseLatencyMs) -
          (latencies[b.id] ?? b.baseLatencyMs)
        );
      });
  }, [servers, searchQuery, regionFilter, sortMode, onlyFavorites, favorites, latencies]);

  const resetFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setOnlyFavorites(false);
    setSortMode('strength');
  };

  return (
    <section
      aria-label="قائمة أقوى السيرفرات"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col"
    >
      {/* Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
              أقوى السيرفرات العالمية ({servers.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              خوادم فائقة السرعة بسعة تصل إلى 40 Gbps مع دعم استيراد ملفات Config
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenImportModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 border border-teal-200 dark:border-teal-800 rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              <FolderPlus className="w-3.5 h-3.5 shrink-0" />
              <span>استيراد Config</span>
            </button>

            <button
              type="button"
              onClick={onRunLatencyTest}
              disabled={isTestingLatency}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 shrink-0 ${isTestingLatency ? 'animate-spin' : ''}`}
              />
              <span>
                {isTestingLatency ? 'جاري الفحص...' : 'فحص الاستجابة'}
              </span>
            </button>
          </div>
        </div>

        {/* Search + Sort Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن دولة أو مدينة أو عنوان..."
              aria-label="ابحث عن دولة أو مدينة"
              className="w-full pr-9 pl-9 py-2 min-h-[40px] text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setOnlyFavorites((prev) => !prev)}
              aria-pressed={onlyFavorites}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border whitespace-nowrap transition-colors duration-150 ${
                onlyFavorites
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-500 text-amber-500' : ''}`}
              />
              <span>المفضلة</span>
            </button>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="ترتيب السيرفرات"
              className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="strength">الأقوى أداءً</option>
              <option value="latency">الأقل تأخيراً (Ping)</option>
              <option value="load">الأقل ضغطاً</option>
            </select>
          </div>
        </div>

        {/* Region Filter Tabs */}
        <div
          role="tablist"
          aria-label="تصفية حسب المنطقة"
          className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto"
        >
          {REGIONS.map((region) => {
            const active = regionFilter === region.id;
            const label =
              region.id === 'custom' && customCount > 0
                ? `${region.label} (${customCount})`
                : region.label;

            return (
              <button
                key={region.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRegionFilter(region.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Server List Body */}
      {isTestingLatency ? (
        <div
          className="divide-y divide-slate-200 dark:divide-slate-800"
          aria-busy="true"
        >
          {Array.from({ length: compact ? 6 : 8 }).map((_, idx) => (
            <div
              key={idx}
              className="px-5 py-3.5 flex items-center justify-between gap-4 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-5 rounded-xs bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-1.5">
                  <div className="w-32 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="w-44 h-2.5 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-3.5 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="w-20 h-9 rounded-lg bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredServers.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <Activity className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {regionFilter === 'custom'
              ? 'لم تقم باستيراد أي ملفات Config بعد'
              : 'لا توجد سيرفرات مطابقة للبحث الحالي'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {regionFilter === 'custom'
              ? 'اضغط على "استيراد Config" لإضافة ملف تهيئة من رابط موقع أو من جهازك.'
              : 'جرّب مسح الفلاتر أو البحث باسم مدينة أخرى لعرض كافة السيرفرات القوية.'}
          </p>
          <div className="flex items-center justify-center gap-2">
            {regionFilter === 'custom' ? (
              <button
                type="button"
                onClick={onOpenImportModal}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white dark:text-slate-950 bg-teal-700 dark:bg-teal-400 hover:bg-teal-800 dark:hover:bg-teal-300 rounded-lg transition-colors"
              >
                <FolderPlus className="w-4 h-4" />
                <span>استيراد ملف Config الآن</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-xs font-medium text-white dark:text-slate-950 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors"
              >
                إعادة ضبط البحث
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {filteredServers.map((server, index) => {
            const isSelected = server.id === selectedServerId;
            const isConnectedHere =
              isSelected && connectionStatus === 'connected';
            const isFavorite = favorites.includes(server.id);
            const ping = latencies[server.id] ?? server.baseLatencyMs;
            const pingClass =
              ping <= 35
                ? 'text-emerald-700 dark:text-emerald-400'
                : ping <= 80
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-slate-600 dark:text-slate-400';

            return (
              <div
                key={server.id}
                className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 transition-colors duration-150 ${
                  isSelected
                    ? 'bg-teal-50/50 dark:bg-teal-950/25'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                {/* Server Identity & Unboxed Metadata */}
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(server.id)}
                    aria-label={
                      isFavorite
                        ? `إزالة ${server.cityAr} من المفضلة`
                        : `إضافة ${server.cityAr} للمفضلة`
                    }
                    className="p-1.5 -mr-1 text-slate-400 hover:text-amber-500 transition-colors shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        isFavorite
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>

                  <FlagIcon code={server.countryCode} />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {server.cityAr}، {server.countryAr}
                      </span>
                      {server.isCustom ? (
                        <span className="text-xs font-medium text-teal-700 dark:text-teal-400 shrink-0">
                          · مستورد
                        </span>
                      ) : (
                        index < 3 &&
                        sortMode === 'strength' &&
                        regionFilter === 'all' &&
                        !searchQuery && (
                          <span className="text-xs font-medium text-teal-700 dark:text-teal-400 shrink-0">
                            · موصى به
                          </span>
                        )
                      )}
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap mt-0.5">
                      <span className="font-mono tabular-nums" dir="ltr">
                        {server.uplinkGbps} Gbps
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums" dir="ltr">
                        {server.maxThroughputMbps} Mbps
                      </span>
                      {(!compact || server.isCustom) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums" dir="ltr">
                            {server.ip}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Metrics & Action */}
                <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                  {/* Load bar (desktop) */}
                  <div className="hidden sm:flex flex-col items-end gap-1 w-20">
                    <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      ضغط {server.loadPercent}%
                    </span>
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          server.loadPercent <= 25
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${server.loadPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Latency */}
                  <div
                    className={`w-14 text-left text-xs font-mono tabular-nums font-semibold ${pingClass}`}
                    dir="ltr"
                  >
                    {ping} ms
                  </div>

                  {/* Delete custom server */}
                  {server.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomServer(server.id)}
                      aria-label={`حذف ${server.cityAr}`}
                      className="inline-flex items-center justify-center p-2 min-h-[38px] min-w-[38px] text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  {/* Config Export button */}
                  {!compact && (
                    <button
                      type="button"
                      onClick={() => onOpenConfigForServer(server)}
                      aria-label={`ملف تهيئة ${server.cityAr}`}
                      className="hidden md:inline-flex items-center justify-center p-2 min-h-[38px] min-w-[38px] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <FileCode2 className="w-4 h-4" />
                    </button>
                  )}

                  {/* Connect Button */}
                  <button
                    type="button"
                    onClick={() => onSelectAndConnect(server.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      isConnectedHere
                        ? 'bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950'
                        : isSelected
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-teal-700 hover:text-white dark:hover:bg-teal-500 dark:hover:text-slate-950'
                    }`}
                  >
                    {isConnectedHere && <Check className="w-3.5 h-3.5" />}
                    <span>
                      {isConnectedHere
                        ? 'متصل الآن'
                        : isSelected
                          ? 'إعادة اتصال'
                          : 'اتصال'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
