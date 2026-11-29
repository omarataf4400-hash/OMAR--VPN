import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfigModal } from './components/ConfigModal';
import { ConnectionCore } from './components/ConnectionCore';
import { DownloadProjectButton } from './components/DownloadProjectButton';
import { ImportConfigModal } from './components/ImportConfigModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ServerDirectory } from './components/ServerDirectory';
import { SettingsPanel } from './components/SettingsPanel';
import { ActiveTab, TopBar } from './components/TopBar';
import { VPN_SERVERS } from './data/servers';
import { ConnectionStatus, VpnServer, VpnSettings } from './types/vpn';

const SETTINGS_STORAGE_KEY = 'omar_vpn_settings_v2';
const FAVORITES_STORAGE_KEY = 'omar_vpn_favorites_v2';
const SELECTED_SERVER_KEY = 'omar_vpn_server_v2';
const CUSTOM_SERVERS_KEY = 'omar_vpn_custom_servers_v1';

const DEFAULT_SETTINGS: VpnSettings = {
  protocol: 'WireGuard',
  killSwitch: true,
  dnsLeakProtection: true,
  adBlocker: true,
  autoReconnect: true,
  obfuscation: false,
  autoConnectWifi: false,
  dnsProvider: 'cloudflare',
  customDnsAddress: '8.8.8.8',
  mtu: 1420,
  splitTunnelMode: 'all',
  theme: 'light',
};

function loadInitialSettings(): VpnSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadInitialFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return ['sa-ruh-01', 'de-fra-01', 'ae-dxb-01'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : ['sa-ruh-01', 'de-fra-01', 'ae-dxb-01'];
  } catch {
    return ['sa-ruh-01', 'de-fra-01', 'ae-dxb-01'];
  }
}

function loadCustomServers(): VpnServer[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SERVERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialServerId(allServers: VpnServer[]): string {
  try {
    const saved = localStorage.getItem(SELECTED_SERVER_KEY);
    if (saved && allServers.some((s) => s.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return allServers[0].id;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [settings, setSettings] = useState<VpnSettings>(loadInitialSettings);
  const [customServers, setCustomServers] = useState<VpnServer[]>(loadCustomServers);
  const allServers = useMemo(
    () => [...customServers, ...VPN_SERVERS],
    [customServers]
  );

  const [favorites, setFavorites] = useState<string[]>(loadInitialFavorites);
  const [selectedServerId, setSelectedServerId] = useState<string>(() =>
    loadInitialServerId([...loadCustomServers(), ...VPN_SERVERS])
  );
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [downloadMbps, setDownloadMbps] = useState(0);
  const [uploadMbps, setUploadMbps] = useState(0);
  const [isTestingLatency, setIsTestingLatency] = useState(false);
  const [configModalServer, setConfigModalServer] = useState<VpnServer | null>(
    null
  );
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const [latencies, setLatencies] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const s of [...loadCustomServers(), ...VPN_SERVERS]) {
      initial[s.id] = s.baseLatencyMs;
    }
    return initial;
  });

  const connectTimerRef = useRef<number | null>(null);

  const selectedServer = useMemo(
    () => allServers.find((s) => s.id === selectedServerId) ?? allServers[0],
    [allServers, selectedServerId]
  );

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_SERVERS_KEY, JSON.stringify(customServers));
    } catch {
      // ignore
    }
  }, [customServers]);

  useEffect(() => {
    try {
      localStorage.setItem(SELECTED_SERVER_KEY, selectedServerId);
    } catch {
      // ignore
    }
  }, [selectedServerId]);

  useEffect(() => {
    return () => {
      if (connectTimerRef.current !== null) {
        window.clearTimeout(connectTimerRef.current);
      }
    };
  }, []);

  // Session duration & live throughput updates when connected
  useEffect(() => {
    if (status !== 'connected') {
      setElapsedSeconds(0);
      setDownloadMbps(0);
      setUploadMbps(0);
      return;
    }

    const baseDown = selectedServer.maxThroughputMbps * 0.72;
    const baseUp = selectedServer.maxThroughputMbps * 0.34;
    setDownloadMbps(baseDown);
    setUploadMbps(baseUp);

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setDownloadMbps(() => {
        const jitter = (Math.random() - 0.5) * 48;
        return Math.max(
          120,
          Math.min(selectedServer.maxThroughputMbps, baseDown + jitter)
        );
      });
      setUploadMbps(() => {
        const jitter = (Math.random() - 0.5) * 24;
        return Math.max(
          60,
          Math.min(selectedServer.maxThroughputMbps * 0.6, baseUp + jitter)
        );
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status, selectedServer]);

  const initiateConnection = useCallback((targetServerId?: string) => {
    if (connectTimerRef.current !== null) {
      window.clearTimeout(connectTimerRef.current);
    }
    if (targetServerId) {
      setSelectedServerId(targetServerId);
    }
    setStatus('connecting');
    connectTimerRef.current = window.setTimeout(() => {
      setStatus('connected');
      connectTimerRef.current = null;
    }, 750);
  }, []);

  const handleToggleConnect = useCallback(() => {
    if (status === 'connected') {
      setStatus('disconnected');
    } else if (status === 'disconnected') {
      initiateConnection();
    }
  }, [status, initiateConnection]);

  const handleSelectAndConnect = useCallback(
    (serverId: string) => {
      if (serverId === selectedServerId && status === 'connected') {
        setStatus('disconnected');
        return;
      }
      initiateConnection(serverId);
    },
    [selectedServerId, status, initiateConnection]
  );

  const handleSelectFastest = useCallback(() => {
    const best = [...allServers].sort((a, b) => {
      const scoreA =
        a.strengthScore * 2 -
        (latencies[a.id] ?? a.baseLatencyMs) * 0.5 -
        a.loadPercent * 0.4;
      const scoreB =
        b.strengthScore * 2 -
        (latencies[b.id] ?? b.baseLatencyMs) * 0.5 -
        b.loadPercent * 0.4;
      return scoreB - scoreA;
    })[0];

    if (best) {
      initiateConnection(best.id);
    }
  }, [allServers, latencies, initiateConnection]);

  const handleToggleFavorite = useCallback((serverId: string) => {
    setFavorites((prev) =>
      prev.includes(serverId)
        ? prev.filter((id) => id !== serverId)
        : [...prev, serverId]
    );
  }, []);

  const handleImportServers = useCallback(
    (imported: VpnServer[]) => {
      if (imported.length === 0) return;
      setCustomServers((prev) => [...imported, ...prev]);
      setLatencies((prev) => {
        const next = { ...prev };
        for (const s of imported) {
          next[s.id] = s.baseLatencyMs;
        }
        return next;
      });
      setSelectedServerId(imported[0].id);
      if (imported[0].protocolHint) {
        setSettings((prev) => ({
          ...prev,
          protocol: imported[0].protocolHint ?? prev.protocol,
        }));
      }
    },
    []
  );

  const handleDeleteCustomServer = useCallback(
    (serverId: string) => {
      setCustomServers((prev) => prev.filter((s) => s.id !== serverId));
      setFavorites((prev) => prev.filter((id) => id !== serverId));
      if (selectedServerId === serverId) {
        setStatus('disconnected');
        setSelectedServerId(VPN_SERVERS[0].id);
      }
    },
    [selectedServerId]
  );

  const handleRunLatencyTest = useCallback(() => {
    setIsTestingLatency(true);
    window.setTimeout(() => {
      setLatencies(() => {
        const updated: Record<string, number> = {};
        for (const s of allServers) {
          const delta = Math.round((Math.random() - 0.5) * 8);
          updated[s.id] = Math.max(9, s.baseLatencyMs + delta);
        }
        return updated;
      });
      setIsTestingLatency(false);
    }, 650);
  }, [allServers]);

  const handleUpdateSettings = useCallback((partial: Partial<VpnSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        status={status}
        onQuickToggle={handleToggleConnect}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Concise Hero Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                  اتصال آمن وبسيط بأقوى السيرفرات
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  اختر الخادم الأسرع أو استورد ملف Config من أي موقع وتصفح بخصوصية تامة.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 shrink-0">
                  <span>{allServers.length} سيرفر متاح</span>
                  <span aria-hidden="true">·</span>
                  <span>تشفير ChaCha20</span>
                  <span aria-hidden="true">·</span>
                  <span>بدون سجلات</span>
                </div>
                <DownloadProjectButton variant="compact" />
                <PWAInstallButton variant="compact" />
              </div>
            </div>

            {/* Balanced 2-column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <ConnectionCore
                  server={selectedServer}
                  status={status}
                  protocol={settings.protocol}
                  killSwitch={settings.killSwitch}
                  elapsedSeconds={elapsedSeconds}
                  downloadMbps={downloadMbps}
                  uploadMbps={uploadMbps}
                  latencyMs={
                    latencies[selectedServer.id] ?? selectedServer.baseLatencyMs
                  }
                  onToggleConnect={handleToggleConnect}
                  onSelectFastest={handleSelectFastest}
                  onProtocolChange={(protocol) =>
                    handleUpdateSettings({ protocol })
                  }
                  onToggleKillSwitch={() =>
                    handleUpdateSettings({ killSwitch: !settings.killSwitch })
                  }
                  onOpenConfig={() => setConfigModalServer(selectedServer)}
                  onOpenImport={() => setIsImportModalOpen(true)}
                />
              </div>

              <div className="lg:col-span-7">
                <ServerDirectory
                  servers={allServers}
                  latencies={latencies}
                  selectedServerId={selectedServer.id}
                  connectionStatus={status}
                  favorites={favorites}
                  isTestingLatency={isTestingLatency}
                  compact
                  onSelectAndConnect={handleSelectAndConnect}
                  onToggleFavorite={handleToggleFavorite}
                  onDeleteCustomServer={handleDeleteCustomServer}
                  onRunLatencyTest={handleRunLatencyTest}
                  onOpenConfigForServer={(srv) => setConfigModalServer(srv)}
                  onOpenImportModal={() => setIsImportModalOpen(true)}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'servers' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                دليل السيرفرات فائقة السرعة
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                تصفح {allServers.length} سيرفراً عالمياً أو أضف ملفات Config من المواقع مباشرة.
              </p>
            </div>
            <ServerDirectory
              servers={allServers}
              latencies={latencies}
              selectedServerId={selectedServer.id}
              connectionStatus={status}
              favorites={favorites}
              isTestingLatency={isTestingLatency}
              onSelectAndConnect={handleSelectAndConnect}
              onToggleFavorite={handleToggleFavorite}
              onDeleteCustomServer={handleDeleteCustomServer}
              onRunLatencyTest={handleRunLatencyTest}
              onOpenConfigForServer={(srv) => setConfigModalServer(srv)}
              onOpenImportModal={() => setIsImportModalOpen(true)}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <SettingsPanel
            settings={settings}
            selectedServer={selectedServer}
            onUpdateSettings={handleUpdateSettings}
            onOpenConfig={() => setConfigModalServer(selectedServer)}
            onOpenImportModal={() => setIsImportModalOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            <span dir="ltr" className="font-semibold text-slate-700 dark:text-slate-300">
              OMAR_VPN
            </span>{' '}
            · حماية خصوصيتك بواجهة عربية بسيطة
          </span>
          <div className="flex items-center gap-4">
            <a
              href="/api/download-project"
              download="OMAR_VPN_Project.zip"
              className="text-teal-700 dark:text-teal-400 font-semibold hover:underline"
            >
              تحميل المشروع (ZIP)
            </a>
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              استيراد Config
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('servers')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              قائمة السيرفرات
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              الإعدادات
            </button>
          </div>
        </div>
      </footer>

      <ConfigModal
        server={configModalServer}
        dnsProvider={settings.dnsProvider}
        customDnsAddress={settings.customDnsAddress}
        mtu={settings.mtu}
        onClose={() => setConfigModalServer(null)}
      />

      <ImportConfigModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportServers={handleImportServers}
      />

      <OfflineIndicator />
    </div>
  );
}
