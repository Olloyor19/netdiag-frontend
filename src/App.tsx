import { useState } from 'react';
import { Activity, Loader2 } from 'lucide-react';
import type { DiagnosticResult } from './types';

const mockData: DiagnosticResult = {
  ping: {
    status: 'online',
    responseTime: 23,
    packetLoss: 0
  },
  traceroute: [
    { hop: 1, ip: '192.168.1.1', latency: 1.2 },
    { hop: 2, ip: '10.0.0.1', latency: 8.5 },
    { hop: 3, ip: '172.217.14.206', latency: 23.1 }
  ],
  dns: [
    { type: 'A', value: '172.217.14.206', ttl: 300 },
    { type: 'MX', value: 'alt1.aspmx.l.google.com', ttl: 3600 }
  ],
  ports: [
    { port: 80, service: 'HTTP', status: 'open' },
    { port: 443, service: 'HTTPS', status: 'open' },
    { port: 22, service: 'SSH', status: 'closed' },
    { port: 3389, service: 'RDP', status: 'closed' }
  ]
};

function App() {
  const [target, setTarget] = useState('');
  const [data, setData] = useState<DiagnosticResult>(mockData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runDiagnostics = async () => {
    if (!target.trim()) {
      setError('Please enter a domain or IP address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const apiUrl = `${import.meta.env.VITE_API_URL}/diagnose`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ target })
      });

      if (!response.ok) {
        throw new Error('Diagnostics failed');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run diagnostics');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      runDiagnostics();
    }
  };

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#0F1117' }}>
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Activity size={32} style={{ color: '#378ADD' }} />
            <h1 className="text-3xl font-bold text-white">NetDiag</h1>
          </div>
          <div className="text-gray-400 text-sm">Network Diagnostics Tool</div>
        </header>

        <div className="mb-8 p-6 rounded-lg" style={{ backgroundColor: '#1A1D2E' }}>
          <div className="flex gap-4">
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter domain or IP — e.g. google.com"
              className="flex-1 px-4 py-3 rounded-lg bg-gray-900 text-white placeholder-gray-500 border border-gray-700 focus:border-blue-500 focus:outline-none text-lg transition-colors"
            />
            <button
              onClick={runDiagnostics}
              disabled={loading}
              className="px-8 py-3 rounded-lg font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-lg"
              style={{ backgroundColor: '#378ADD' }}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Running...
                </>
              ) : (
                'Run Diagnostics'
              )}
            </button>
          </div>
          {error && (
            <div className="mt-3 text-red-400 text-sm">{error}</div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div
            className="p-6 rounded-lg transition-all duration-300 animate-fadeIn"
            style={{ backgroundColor: '#1A1D2E' }}
          >
            <h2 className="text-xl font-semibold text-white mb-4">Ping and Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Host Status</span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    data.ping.status === 'online'
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {data.ping.status === 'online' ? 'Online' : 'Offline'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Response Time</span>
                <span className="text-white font-mono">{data.ping.responseTime} ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Packet Loss</span>
                <span className="text-white font-mono">{data.ping.packetLoss}%</span>
              </div>
            </div>
          </div>

          <div
            className="p-6 rounded-lg transition-all duration-300 animate-fadeIn"
            style={{ backgroundColor: '#1A1D2E', animationDelay: '100ms' }}
          >
            <h2 className="text-xl font-semibold text-white mb-4">Traceroute</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left text-gray-400 font-medium pb-2">Hop</th>
                    <th className="text-left text-gray-400 font-medium pb-2">IP Address</th>
                    <th className="text-right text-gray-400 font-medium pb-2">Latency</th>
                  </tr>
                </thead>
                <tbody>
                  {data.traceroute.map((hop) => (
                    <tr key={hop.hop} className="border-b border-gray-800">
                      <td className="py-3 text-white font-mono">{hop.hop}</td>
                      <td className="py-3 text-white font-mono">{hop.ip}</td>
                      <td className="py-3 text-right text-white font-mono">{hop.latency} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div
            className="p-6 rounded-lg transition-all duration-300 animate-fadeIn"
            style={{ backgroundColor: '#1A1D2E', animationDelay: '200ms' }}
          >
            <h2 className="text-xl font-semibold text-white mb-4">DNS Records</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left text-gray-400 font-medium pb-2">Type</th>
                    <th className="text-left text-gray-400 font-medium pb-2">Value</th>
                    <th className="text-right text-gray-400 font-medium pb-2">TTL</th>
                  </tr>
                </thead>
                <tbody>
                  {data.dns.map((record, idx) => (
                    <tr key={idx} className="border-b border-gray-800">
                      <td className="py-3">
                        <span
                          className="px-2 py-1 rounded text-sm font-medium"
                          style={{ backgroundColor: '#378ADD', color: 'white' }}
                        >
                          {record.type}
                        </span>
                      </td>
                      <td className="py-3 text-white font-mono text-sm">{record.value}</td>
                      <td className="py-3 text-right text-white font-mono">{record.ttl}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div
            className="p-6 rounded-lg transition-all duration-300 animate-fadeIn"
            style={{ backgroundColor: '#1A1D2E', animationDelay: '300ms' }}
          >
            <h2 className="text-xl font-semibold text-white mb-4">Port Scan</h2>
            <div className="grid grid-cols-2 gap-4">
              {data.ports.map((port) => (
                <div
                  key={port.port}
                  className="p-4 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
                >
                  <div className="text-2xl font-bold text-white mb-1">{port.port}</div>
                  <div className="text-sm text-gray-400 mb-2">{port.service}</div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      port.status === 'open'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-500/20 text-gray-400'
                    }`}
                  >
                    {port.status === 'open' ? 'Open' : 'Closed'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
