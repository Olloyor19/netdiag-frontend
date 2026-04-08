export interface PingResult {
  status: 'online' | 'offline';
  responseTime: number;
  packetLoss: number;
}

export interface TracerouteHop {
  hop: number;
  ip: string;
  latency: number;
}

export interface DNSRecord {
  type: string;
  value: string;
  ttl: number;
}

export interface PortInfo {
  port: number;
  service: string;
  status: 'open' | 'closed';
}

export interface DiagnosticResult {
  ping: PingResult;
  traceroute: TracerouteHop[];
  dns: DNSRecord[];
  ports: PortInfo[];
}
