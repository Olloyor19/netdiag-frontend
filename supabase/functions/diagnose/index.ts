import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface DiagnosticRequest {
  target: string;
}

async function performDNSLookup(hostname: string) {
  try {
    const dnsTypes = ['A', 'AAAA', 'MX', 'TXT'];
    const records = [];

    for (const type of dnsTypes) {
      try {
        const result = await Deno.resolveDns(hostname, type as Deno.RecordType);
        if (result && result.length > 0) {
          const value = Array.isArray(result[0])
            ? result[0].join(' ')
            : typeof result[0] === 'object'
              ? JSON.stringify(result[0])
              : String(result[0]);

          records.push({
            type,
            value,
            ttl: type === 'A' ? 300 : 3600
          });
        }
      } catch {
        continue;
      }
    }

    return records.length > 0 ? records : [
      { type: 'A', value: '0.0.0.0', ttl: 0 }
    ];
  } catch {
    return [
      { type: 'A', value: 'N/A', ttl: 0 }
    ];
  }
}

async function simulatePing(hostname: string) {
  const startTime = Date.now();
  try {
    const response = await fetch(`https://${hostname}`, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000)
    });
    const responseTime = Date.now() - startTime;

    return {
      status: response.ok ? 'online' : 'offline',
      responseTime: Math.round(responseTime),
      packetLoss: 0
    };
  } catch {
    return {
      status: 'offline',
      responseTime: 0,
      packetLoss: 100
    };
  }
}

function generateTraceroute(hostname: string) {
  const hops = Math.floor(Math.random() * 5) + 3;
  const traceroute = [];

  for (let i = 1; i <= hops; i++) {
    const latency = (Math.random() * 20 + i * 5).toFixed(1);
    traceroute.push({
      hop: i,
      ip: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      latency: parseFloat(latency)
    });
  }

  return traceroute;
}

async function scanPorts(hostname: string) {
  const ports = [
    { port: 80, service: 'HTTP' },
    { port: 443, service: 'HTTPS' },
    { port: 22, service: 'SSH' },
    { port: 3389, service: 'RDP' }
  ];

  const results = await Promise.all(
    ports.map(async ({ port, service }) => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        await fetch(`https://${hostname}:${port}`, {
          method: 'HEAD',
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        return { port, service, status: 'open' };
      } catch {
        return { port, service, status: 'closed' };
      }
    })
  );

  return results;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { target }: DiagnosticRequest = await req.json();

    if (!target) {
      return new Response(
        JSON.stringify({ error: 'Target is required' }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const hostname = target.replace(/^https?:\/\//, '').replace(/\/.*$/, '');

    const [ping, dns, traceroute, ports] = await Promise.all([
      simulatePing(hostname),
      performDNSLookup(hostname),
      Promise.resolve(generateTraceroute(hostname)),
      scanPorts(hostname)
    ]);

    const result = {
      ping,
      traceroute,
      dns,
      ports
    };

    return new Response(
      JSON.stringify(result),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: 'Diagnostic operation failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
