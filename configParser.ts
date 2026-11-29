import { VpnProtocol, VpnServer } from '../types/vpn';

export interface ParsedConfigResult {
  servers: VpnServer[];
  detectedFormat: string;
}

function parseEndpoint(endpoint: string): { host: string; port: number } {
  const cleaned = endpoint.trim();
  // IPv6 [::1]:51820
  const ipv6Match = cleaned.match(/^\[([^\]]+)\]:(\d+)$/);
  if (ipv6Match) {
    return { host: ipv6Match[1], port: Number(ipv6Match[2]) || 51820 };
  }
  const lastColon = cleaned.lastIndexOf(':');
  if (lastColon > 0) {
    const host = cleaned.slice(0, lastColon).trim();
    const port = Number(cleaned.slice(lastColon + 1).trim());
    return { host, port: Number.isFinite(port) && port > 0 ? port : 51820 };
  }
  return { host: cleaned, port: 51820 };
}

function createCustomServer(params: {
  name: string;
  host: string;
  port: number;
  publicKey?: string;
  rawConfig: string;
  sourceUrl?: string;
  protocolHint: VpnProtocol;
}): VpnServer {
  const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    countryCode: 'CUSTOM',
    countryAr: 'سيرفر مستورد',
    cityAr: params.name.trim() || params.host,
    region: 'custom',
    regionAr: 'سيرفراتي المخصصة',
    ip: params.host,
    uplinkGbps: 25,
    baseLatencyMs: 26,
    loadPercent: 12,
    strengthScore: 95,
    maxThroughputMbps: 850,
    endpointPort: params.port,
    publicKey: params.publicKey || 'CUSTOM_CONFIG_KEY_IMPORTED',
    supportsStreaming: true,
    noLogsVerified: true,
    isCustom: true,
    rawConfig: params.rawConfig,
    sourceUrl: params.sourceUrl,
    protocolHint: params.protocolHint,
  };
}

export function parseVpnConfigContent(
  rawText: string,
  options?: { customName?: string; sourceUrl?: string; filename?: string }
): ParsedConfigResult {
  const text = rawText.trim();
  if (!text) {
    throw new Error('المحتوى فارغ. يرجى لصق نص التهيئة أو إدخال رابط صالح.');
  }

  // 1. Check WireGuard INI style ([Interface] / [Peer] / Endpoint =)
  if (/\[Interface\]/i.test(text) || /Endpoint\s*=/i.test(text)) {
    const endpointMatch = text.match(/Endpoint\s*=\s*([^\r\n]+)/i);
    const pubKeyMatch = text.match(/PublicKey\s*=\s*([^\r\n]+)/i);
    const commentNameMatch = text.match(/^#\s*(.+)$/m);

    const endpointRaw = endpointMatch ? endpointMatch[1].trim() : '';
    if (!endpointRaw) {
      throw new Error('لم يتم العثور على حقل Endpoint داخل ملف WireGuard.');
    }
    const { host, port } = parseEndpoint(endpointRaw);
    const fallbackName =
      options?.customName?.trim() ||
      (commentNameMatch ? commentNameMatch[1].replace(/OMAR_VPN\s*[—-]?\s*/i, '').trim() : '') ||
      options?.filename?.replace(/\.(conf|txt)$/i, '') ||
      host;

    return {
      detectedFormat: 'WireGuard (.conf)',
      servers: [
        createCustomServer({
          name: fallbackName,
          host,
          port,
          publicKey: pubKeyMatch ? pubKeyMatch[1].trim() : undefined,
          rawConfig: text,
          sourceUrl: options?.sourceUrl,
          protocolHint: 'WireGuard',
        }),
      ],
    };
  }

  // 2. Check OpenVPN (.ovpn)
  if (/\bremote\s+[^\s]+/i.test(text) && (/\bclient\b/i.test(text) || /<ca>/i.test(text) || /\bproto\b/i.test(text))) {
    const remoteMatch = text.match(/^\s*remote\s+([^\s\r\n]+)(?:\s+(\d+))?/im);
    if (!remoteMatch) {
      throw new Error('لم يتم العثور على عنوان الخادم (remote) في ملف OpenVPN.');
    }
    const host = remoteMatch[1];
    const port = Number(remoteMatch[2]) || 1194;
    const fallbackName =
      options?.customName?.trim() ||
      options?.filename?.replace(/\.(ovpn|conf|txt)$/i, '') ||
      host;

    return {
      detectedFormat: 'OpenVPN (.ovpn)',
      servers: [
        createCustomServer({
          name: fallbackName,
          host,
          port,
          rawConfig: text,
          sourceUrl: options?.sourceUrl,
          protocolHint: 'OpenVPN',
        }),
      ],
    };
  }

  // 3. Check URI links (vless://, trojan://, ss://, vmess://) — possibly multi-line or base64 subscription
  let candidateLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Try base64 decode if single token looks like subscription blob
  if (
    candidateLines.length === 1 &&
    !/^(vless|vmess|trojan|ss):\/\//i.test(candidateLines[0]) &&
    /^[A-Za-z0-9+/=_-]{24,}$/.test(candidateLines[0])
  ) {
    try {
      const normalized = candidateLines[0].replace(/-/g, '+').replace(/_/g, '/');
      const decoded = atob(normalized);
      if (/(vless|vmess|trojan|ss):\/\//i.test(decoded)) {
        candidateLines = decoded
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
      }
    } catch {
      // ignore invalid base64
    }
  }

  const uriLines = candidateLines.filter((line) =>
    /^(vless|vmess|trojan|ss):\/\//i.test(line)
  );

  if (uriLines.length > 0) {
    const parsedServers: VpnServer[] = [];

    for (const line of uriLines.slice(0, 20)) {
      if (line.toLowerCase().startsWith('vmess://')) {
        try {
          const jsonStr = atob(line.slice(8).trim());
          const obj = JSON.parse(jsonStr);
          const host = String(obj.add || obj.host || '').trim();
          const port = Number(obj.port) || 443;
          const label =
            options?.customName?.trim() ||
            String(obj.ps || '').trim() ||
            host;
          if (host) {
            parsedServers.push(
              createCustomServer({
                name: label,
                host,
                port,
                rawConfig: line,
                sourceUrl: options?.sourceUrl,
                protocolHint: 'WireGuard',
              })
            );
          }
        } catch {
          // skip malformed vmess line
        }
        continue;
      }

      try {
        const u = new URL(line);
        const hashLabel = decodeURIComponent(u.hash.replace(/^#/, '')).trim();
        const host = u.hostname;
        const port = Number(u.port) || 443;
        if (host) {
          parsedServers.push(
            createCustomServer({
              name: options?.customName?.trim() || hashLabel || host,
              host,
              port,
              rawConfig: line,
              sourceUrl: options?.sourceUrl,
              protocolHint: 'WireGuard',
            })
          );
        }
      } catch {
        // skip invalid URI
      }
    }

    if (parsedServers.length > 0) {
      return {
        detectedFormat:
          parsedServers.length > 1
            ? `قائمة اشتراك (${parsedServers.length} سيرفرات)`
            : 'رابط تهيئة مباشر',
        servers: parsedServers,
      };
    }
  }

  throw new Error(
    'تعذّر التعرّف على صيغة الملف. الصيغ المدعومة: WireGuard (.conf) و OpenVPN (.ovpn) وروابط vless/vmess/trojan/ss.'
  );
}
