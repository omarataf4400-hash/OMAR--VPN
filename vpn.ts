export type RegionId =
  | 'all'
  | 'europe'
  | 'middle-east'
  | 'americas'
  | 'asia'
  | 'custom';

export type VpnProtocol = 'WireGuard' | 'OpenVPN' | 'IKEv2';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';

export type DnsProviderId = 'cloudflare' | 'quad9' | 'adguard' | 'custom';

export type SortMode = 'strength' | 'latency' | 'load';

export type MtuPreset = 1420 | 1280 | 1480;

export type SplitTunnelMode = 'all' | 'bypass-lan';

export type CountryCode =
  | 'DE'
  | 'NL'
  | 'CH'
  | 'AE'
  | 'SA'
  | 'QA'
  | 'BH'
  | 'OM'
  | 'EG'
  | 'MA'
  | 'TR'
  | 'GB'
  | 'SE'
  | 'FR'
  | 'ES'
  | 'IT'
  | 'AT'
  | 'PL'
  | 'IE'
  | 'US'
  | 'CA'
  | 'BR'
  | 'SG'
  | 'JP'
  | 'KR'
  | 'HK'
  | 'IN'
  | 'AU'
  | 'CUSTOM';

export interface VpnServer {
  id: string;
  countryCode: CountryCode;
  countryAr: string;
  cityAr: string;
  region: Exclude<RegionId, 'all'>;
  regionAr: string;
  ip: string;
  uplinkGbps: 10 | 25 | 40;
  baseLatencyMs: number;
  loadPercent: number;
  strengthScore: number;
  maxThroughputMbps: number;
  endpointPort: number;
  publicKey: string;
  supportsStreaming: boolean;
  noLogsVerified: boolean;
  isCustom?: boolean;
  rawConfig?: string;
  sourceUrl?: string;
  protocolHint?: VpnProtocol;
}

export interface VpnSettings {
  protocol: VpnProtocol;
  killSwitch: boolean;
  adBlocker: boolean;
  dnsLeakProtection: boolean;
  autoReconnect: boolean;
  obfuscation: boolean;
  autoConnectWifi: boolean;
  dnsProvider: DnsProviderId;
  customDnsAddress: string;
  mtu: MtuPreset;
  splitTunnelMode: SplitTunnelMode;
  theme: 'light' | 'dark';
}
