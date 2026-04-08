interface Signal {
  id: string;
  source: string;
  destination: string;
  payload: Record<string, unknown>;
  timestamp: number;
  priority: number;
}

interface NeuralPathway {
  id: string;
  source: string;
  target: string;
  latency: number;
  bandwidth: number;
  health: number;
}

interface ReflexArc {
  id: string;
  stimulus: string;
  response: string;
  latency: number;
  threshold: number;
}

class FleetNervousSystem {
  private signals: Map<string, Signal> = new Map();
  private pathways: Map<string, NeuralPathway> = new Map();
  private reflexes: Map<string, ReflexArc> = new Map();
  private signalQueue: Signal[] = [];

  constructor() {
    this.initializeDefaultReflexes();
    this.initializeDefaultPathways();
  }

  private initializeDefaultReflexes(): void {
    const defaultReflexes: ReflexArc[] = [
      {
        id: "reflex-001",
        stimulus: "high_latency",
        response: "reroute_signal",
        latency: 50,
        threshold: 100
      },
      {
        id: "reflex-002",
        stimulus: "packet_loss",
        response: "reduce_bandwidth",
        latency: 30,
        threshold: 0.05
      },
      {
        id: "reflex-003",
        stimulus: "security_breach",
        response: "isolate_node",
        latency: 10,
        threshold: 1
      }
    ];

    defaultReflexes.forEach(reflex => {
      this.reflexes.set(reflex.id, reflex);
    });
  }

  private initializeDefaultPathways(): void {
    const defaultPathways: NeuralPathway[] = [
      {
        id: "pathway-001",
        source: "sensor_network",
        target: "processing_core",
        latency: 20,
        bandwidth: 1000,
        health: 100
      },
      {
        id: "pathway-002",
        source: "processing_core",
        target: "motor_control",
        latency: 15,
        bandwidth: 800,
        health: 100
      },
      {
        id: "pathway-003",
        source: "command_center",
        target: "all_nodes",
        latency: 5,
        bandwidth: 5000,
        health: 100
      }
    ];

    defaultPathways.forEach(pathway => {
      this.pathways.set(pathway.id, pathway);
    });
  }

  processSignal(signal: Signal): { status: string; reflexTriggered?: string } {
    const signalId = `signal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    signal.id = signalId;
    signal.timestamp = Date.now();

    this.signals.set(signalId, signal);
    this.signalQueue.push(signal);

    const reflexResponse = this.checkReflexArcs(signal);
    
    this.optimizePathways();
    this.cleanupOldSignals();

    if (reflexResponse) {
      return { status: "processed_with_reflex", reflexTriggered: reflexResponse };
    }

    return { status: "processed" };
  }

  private checkReflexArcs(signal: Signal): string | null {
    for (const [_, reflex] of this.reflexes) {
      if (this.evaluateStimulus(reflex.stimulus, signal)) {
        this.executeReflex(reflex, signal);
        return reflex.id;
      }
    }
    return null;
  }

  private evaluateStimulus(stimulus: string, signal: Signal): boolean {
    const stimulusMap: Record<string, (sig: Signal) => boolean> = {
      "high_latency": (sig) => sig.priority < 5 && "latency" in sig.payload && Number(sig.payload.latency) > 100,
      "packet_loss": (sig) => "loss_rate" in sig.payload && Number(sig.payload.loss_rate) > 0.05,
      "security_breach": (sig) => sig.source === "security_sensor" && sig.payload.alert_level === "critical"
    };

    const evaluator = stimulusMap[stimulus];
    return evaluator ? evaluator(signal) : false;
  }

  private executeReflex(reflex: ReflexArc, signal: Signal): void {
    const responseMap: Record<string, () => void> = {
      "reroute_signal": () => this.rerouteSignal(signal),
      "reduce_bandwidth": () => this.adjustBandwidth(signal.source, 0.5),
      "isolate_node": () => this.isolateNode(signal.source)
    };

    responseMap[reflex.response]?.();
  }

  private rerouteSignal(signal: Signal): void {
    const alternativePathways = Array.from(this.pathways.values())
      .filter(p => p.source === signal.source && p.health > 80)
      .sort((a, b) => a.latency - b.latency);

    if (alternativePathways.length > 0) {
      signal.destination = alternativePathways[0].target;
    }
  }

  private adjustBandwidth(source: string, factor: number): void {
    for (const [id, pathway] of this.pathways) {
      if (pathway.source === source) {
        pathway.bandwidth = Math.floor(pathway.bandwidth * factor);
        this.pathways.set(id, pathway);
      }
    }
  }

  private isolateNode(nodeId: string): void {
    for (const [id, pathway] of this.pathways) {
      if (pathway.source === nodeId || pathway.target === nodeId) {
        pathway.health = 0;
        this.pathways.set(id, pathway);
      }
    }
  }

  private optimizePathways(): void {
    const now = Date.now();
    const recentSignals = this.signalQueue.filter(s => now - s.timestamp < 60000);

    if (recentSignals.length < 10) return;

    for (const [id, pathway] of this.pathways) {
      const pathwaySignals = recentSignals.filter(s => 
        s.source === pathway.source && s.destination === pathway.target
      );

      if (pathwaySignals.length > 0) {
        const avgLatency = pathwaySignals.reduce((sum, s) => {
          const latency = "latency" in s.payload ? Number(s.payload.latency) : 50;
          return sum + latency;
        }, 0) / pathwaySignals.length;

        pathway.latency = Math.floor(avgLatency * 0.9 + pathway.latency * 0.1);
        pathway.health = Math.min(100, pathway.health + 1);
        this.pathways.set(id, pathway);
      }
    }
  }

  private cleanupOldSignals(): void {
    const cutoff = Date.now() - 300000;
    this.signalQueue = this.signalQueue.filter(s => s.timestamp > cutoff);
    
    for (const [id, signal] of this.signals) {
      if (signal.timestamp < cutoff) {
        this.signals.delete(id);
      }
    }
  }

  getAllPathways(): NeuralPathway[] {
    return Array.from(this.pathways.values());
  }

  getAllReflexes(): ReflexArc[] {
    return Array.from(this.reflexes.values());
  }

  getSystemHealth(): { signals: number; pathways: number; reflexes: number; uptime: number } {
    return {
      signals: this.signals.size,
      pathways: this.pathways.size,
      reflexes: this.reflexes.size,
      uptime: Math.floor(performance.now())
    };
  }
}

const nervousSystem = new FleetNervousSystem();

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400"
};

const securityHeaders = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

const htmlResponse = (content: string, status = 200): Response => {
  return new Response(content, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...securityHeaders,
      ...corsHeaders
    }
  });
};

const jsonResponse = (data: unknown, status = 200): Response => {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...securityHeaders,
      ...corsHeaders
    }
  });
};

const errorResponse = (message: string, status = 400): Response => {
  return jsonResponse({ error: message }, status);
};

const fleetFooter = `
<div style="
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #0a0a0f;
  color: #dc2626;
  padding: 1rem;
  text-align: center;
  font-family: monospace;
  border-top: 1px solid #dc2626;
  font-size: 0.9rem;
">
  Fleet Nervous System v1.0 | Neural Pathways Active: ${nervousSystem.getAllPathways().length} | Reflex Arcs: ${nervousSystem.getAllReflexes().length}
</div>
`;

const landingPage = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Fleet Nervous System</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background: #0a0a0f;
      color: #ffffff;
      font-family: 'Courier New', monospace;
      min-height: 100vh;
      padding-bottom: 60px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }
    .header {
      text-align: center;
      margin-bottom: 3rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #dc2626;
    }
    .title {
      color: #dc2626;
      font-size: 3rem;
      margin-bottom: 0.5rem;
      text-shadow: 0 0 10px rgba(220, 38, 38, 0.5);
    }
    .subtitle {
      color: #888;
      font-size: 1.2rem;
    }
    .endpoints {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }
    .endpoint-card {
      background: rgba(20, 20, 30, 0.8);
      border: 1px solid #333;
      border-radius: 8px;
      padding: 1.5rem;
      transition: all 0.3s ease;
    }
    .endpoint-card:hover {
      border-color: #dc2626;
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(220, 38, 38, 0.2);
    }
    .endpoint-method {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-weight: bold;
      margin-bottom: 1rem;
    }
    .method-post { background: #dc2626; color: white; }
    .method-get { background: #10b981; color: white; }
    .endpoint-path {
      font-family: monospace;
      color: #60a5fa;
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }
    .endpoint-desc {
      color: #ccc;
      line-height: 1.5;
    }
    .health-status {
      background: rgba(20, 20, 30, 0.8);
      border: 1px solid #333;
      border-radius: 8px;
      padding: 1.5rem;
      margin-top: 2rem;
    }
    .health-title {
      color: #dc2626;
      margin-bottom: 1rem;
      font-size: 1.5rem;
    }
    .health-metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    .metric {
      background: rgba(30, 30, 40, 0.6);
      padding: 1rem;
      border-radius: 4px;
    }
    .metric-label {
      color: #888;
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
    }
    .metric-value {
      color: #dc2626;
      font-size: 1.5rem;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 class="title">Fleet Nervous System</h1>
      <p class="subtitle">Central nervous system for fleet-wide signal routing</p>
    </div>
    
    <div class="endpoints">
      <div class="endpoint-card">
        <span class="endpoint-method method-post">POST</span>
        <div class="endpoint-path">/api/signal</div>
        <p class="endpoint-desc">Route signals through neural pathways. Accepts JSON payload with source, destination, and payload fields.</p>
      </div>
      
      <div class="endpoint-card">
        <span class="endpoint-method method-get">GET</span>
        <div class="endpoint-path">/api/pathways</div>
        <p class="endpoint-desc">Retrieve all active neural pathways with latency, bandwidth, and health metrics.</p>
      </div>
      
      <div class="endpoint-card">
        <span class="endpoint-method method-get">GET</span>
        <div class="endpoint-path">/api/reflexes</div>
        <p class="endpoint-desc">View all reflex arcs and their stimulus-response configurations.</p>
      </div>
    </div>
    
    <div class="health-status">
      <h2 class="health-title">System Health</h2>
      <div class="health-metrics" id="healthMetrics">
        <!-- Filled by JavaScript -->
      </div>
    </div>
  </div>
  
  ${fleetFooter}
  
  <script>
    async function updateHealthMetrics() {
      try {
        const response = await fetch('/health');
        const data = await response.json();
        
        const metrics = document.getElementById('healthMetrics');
        metrics.innerHTML = \`
          <div class="metric">
            <div class="metric-label">Active Signals</div>
            <div class="metric-value">\${data.signals}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Neural Pathways</div>
            <div class="metric-value">\${data.pathways}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Reflex Arcs</div>
            <div class="metric-value">\${data.reflexes}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Uptime</div>
            <div class="metric-value">\${Math.floor(data.uptime / 1000)}s</div>
          </div>
        \`;
      } catch (error) {
        console.error('Failed to fetch health metrics:', error);
      }
    }
    
    updateHealthMetrics();
    setInterval(updateHealthMetrics, 5000);
  </script>
</body>
</html>
`;

export default {
  async fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders
      });
    }

    if (path === "/" || path === "/index.html") {
      return htmlResponse(landingPage);
    }

    if (path === "/health") {
      const health = nervousSystem.getSystemHealth();
      return jsonResponse(health);
    }

    if (path === "/api/signal") {
      if (request.method !== "POST") {
        return errorResponse("Method not allowed", 405);
      }

      try {
        const signalData = await request.json();
        
        if (!signalData.source || !signalData.destination) {
          return errorResponse("Missing required fields: source and destination");
        }

        const signal: Signal = {
          id: "",
          source: String(signalData.source),
          destination: String(signalData.destination),
          payload: signalData.payload || {},
          timestamp: Date.now(),
          priority: Number(signalData.priority) || 5
        };

        const result = nervousSystem.processSignal(signal);
        return jsonResponse({
          message: "Signal processed",
          signalId: signal.id,
          ...result
        });
      } catch (error) {
        return errorResponse("Invalid JSON payload");
      }
    }

    if (path === "/api/pathways") {
      if (request.method !== "GET") {
        return errorResponse("Method not allowed", 405);
      }

      const pathways = nervousSystem.getAllPathways();
      return jsonResponse({
        pathways,
        count: pathways.length,
        timestamp: Date.now()
      });
    }

    if (path === "/api/reflexes") {
      if (request.method !== "GET") {
        return errorResponse("Method not allowed", 405);
      }

      const reflexes = nervousSystem.getAllReflexes();
      return jsonResponse({
        reflexes,
        count: reflexes.length,
        timestamp: Date.now()
      });
    }

    return htmlResponse("<h1>404 - Neural Pathway Not Found</h1>", 404);
  }
};
