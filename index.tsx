
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Activity, 
  X, 
  Copy, 
  CheckCircle2, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  Terminal,
  ChevronDown,
  ChevronUp,
  Database,
  Globe,
  Cpu
} from 'lucide-react';

/**
 * TYPE DEFINITIONS
 */
interface TraceDetail {
  latency: string;
  payloadSize: string;
  endpoint: string;
  protocol: string;
  retries: number;
}

interface DiagnosisLog {
  id: string;
  timestamp: string;
  type: 'DISCONNECT' | 'RECONNECT' | 'ERROR' | 'CONNECTED' | 'HEARTBEAT';
  errorCode?: string;
  status: 'online' | 'offline' | 'connecting';
  traceId: string;
  details: TraceDetail;
}

/**
 * MOCK DATA GENERATOR
 */
const LOG_TYPES = ['DISCONNECT', 'RECONNECT', 'ERROR', 'CONNECTED', 'HEARTBEAT'] as const;
const ERROR_CODES = ['1006', '1001', '404', '500', 'TIMEOUT'];
const ENDPOINTS = ['/v1/stream', '/v1/chat', '/v1/auth', '/socket.io'];

const generateMockLog = (): DiagnosisLog => {
  const type = LOG_TYPES[Math.floor(Math.random() * LOG_TYPES.length)];
  const statusMap: Record<string, 'online' | 'offline' | 'connecting'> = {
    'DISCONNECT': 'offline',
    'RECONNECT': 'connecting',
    'ERROR': 'offline',
    'CONNECTED': 'online',
    'HEARTBEAT': 'online'
  };

  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    type,
    errorCode: type === 'ERROR' ? ERROR_CODES[Math.floor(Math.random() * ERROR_CODES.length)] : undefined,
    status: statusMap[type],
    traceId: `TRC-${Math.random().toString(36).toUpperCase().substr(2, 12)}`,
    details: {
      latency: `${Math.floor(Math.random() * 200) + 20}ms`,
      payloadSize: `${(Math.random() * 5).toFixed(2)}KB`,
      endpoint: ENDPOINTS[Math.floor(Math.random() * ENDPOINTS.length)],
      protocol: 'WSS',
      retries: Math.floor(Math.random() * 3)
    }
  };
};

/**
 * STYLES (macOS Tahoe Glassmorphism)
 */
const glassStyle = {
  background: 'rgba(255, 255, 255, 0.85)',
  backdropFilter: 'blur(35px) saturate(200%)',
  WebkitBackdropFilter: 'blur(35px) saturate(200%)',
  border: '1px solid rgba(255, 255, 255, 0.5)',
  boxShadow: '0 30px 70px rgba(0, 0, 0, 0.15), 0 10px 25px rgba(0, 0, 0, 0.05)',
};

// Fix: Explicitly type TraceItem as React.FC to allow React built-in props like 'key'
const TraceItem: React.FC<{ log: DiagnosisLog; index: number }> = ({ log, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <Wifi className="w-4 h-4 text-green-500" />;
      case 'offline': return <WifiOff className="w-4 h-4 text-red-500" />;
      case 'connecting': return <RefreshCw className="w-4 h-4 text-amber-500 animate-spin" />;
      default: return null;
    }
  };

  return (
    <div className={`relative pl-10 animate-in slide-in-from-left duration-500 delay-${index * 30}`}>
      {/* Timeline Node */}
      <div className={`absolute left-2.5 top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm z-10 transition-colors duration-300
        ${log.type === 'ERROR' ? 'bg-red-500' : log.type === 'CONNECTED' ? 'bg-green-500' : 'bg-amber-500'}`} 
      />
      
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-400 font-mono tracking-tighter">
                {log.timestamp}
              </span>
              <span className={`text-[11px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider
                ${log.type === 'ERROR' ? 'bg-red-50 text-red-600' : 
                  log.type === 'CONNECTED' ? 'bg-green-50 text-green-600' : 
                  'bg-gray-100 text-gray-600'}`}
              >
                {log.type} {log.errorCode && `(${log.errorCode})`}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <Terminal className="w-3 h-3 text-gray-300" />
              <span className="text-[11px] font-mono text-gray-400 select-all">{log.traceId}</span>
              <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className="ml-1 p-0.5 hover:bg-black/5 rounded transition-colors text-blue-500 flex items-center gap-0.5 text-[10px] font-bold"
              >
                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {isExpanded ? '收起' : '详情'}
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/60 rounded-xl shadow-sm border border-gray-100/40">
            {getStatusIcon(log.status)}
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">{log.status}</span>
          </div>
        </div>

        {/* Expandable Details */}
        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
          <div className="bg-black/[0.03] rounded-2xl p-4 border border-black/[0.02] grid grid-cols-2 gap-y-3 gap-x-4">
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-gray-400" />
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">Endpoint</span>
                <span className="text-[11px] font-mono text-gray-600">{log.details.endpoint}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-gray-400" />
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">Payload</span>
                <span className="text-[11px] font-mono text-gray-600">{log.details.payloadSize}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-gray-400" />
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">Latency</span>
                <span className="text-[11px] font-mono text-gray-600">{log.details.latency}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-gray-400" />
              <div className="flex flex-col">
                <span className="text-[9px] text-gray-400 uppercase font-bold tracking-tight">Retries</span>
                <span className="text-[11px] font-mono text-gray-600">{log.details.retries} attempts</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DiagnosisApp = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [logs, setLogs] = useState<DiagnosisLog[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [sessionId] = useState(`SID-${Math.random().toString(36).toUpperCase().substr(2, 8)}`);
  // Fix: Correct invalid date string "2025-12-32" to "2025-12-31"
  const [startTime] = useState("2025-12-31 11:30:34");
  const [copied, setCopied] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (logs.length === 0) {
      setIsInitialLoading(true);
      const timer = setTimeout(() => {
        setLogs(Array.from({ length: 4 }, generateMockLog));
        setIsInitialLoading(false);
      }, 1000);
      return () => clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setLogs(prev => [generateMockLog(), ...prev].slice(0, 20));
    }, 5000);

    return () => clearInterval(interval);
  }, [isOpen]);

  const handleCopy = () => {
    const logEntries = logs.map(log => 
      `[${log.timestamp}] ${log.type} | Trace: ${log.traceId} | Status: ${log.status} | Details: ${JSON.stringify(log.details)}`
    ).join('\n');

    const text = `Session Diagnostics Report\nSession ID: ${sessionId}\nStart Time: ${startTime}\n\nLogs:\n${logEntries}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 font-sans text-gray-900 selection:bg-blue-100 relative overflow-hidden bg-[#F5F5F7]">
      <div className="fixed top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-100/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-100/30 rounded-full blur-[140px] pointer-events-none" />

      <button 
        onClick={() => setIsOpen(true)}
        className="group px-8 py-3.5 bg-white text-gray-800 rounded-full font-bold shadow-sm border border-gray-200/80 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 active:scale-95 flex items-center gap-3 relative z-10"
      >
        <Activity className="w-5 h-5 text-blue-500 group-hover:rotate-12 transition-transform" />
        执行一键诊断
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 transition-all duration-300">
          <div className="absolute inset-0 bg-black/5 backdrop-blur-[4px]" />
          
          <div 
            style={glassStyle}
            className="relative w-full max-w-lg rounded-[40px] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-500"
          >
            {/* Header */}
            <div className="p-8 border-b border-gray-100/60 bg-white/30 text-gray-900">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                    系统诊断面板
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  </h2>
                  <p className="text-sm text-gray-500 font-medium mt-1">正在实时捕获 WebSocket 运行轨迹</p>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-full hover:bg-black/5 text-gray-400 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex gap-4">
                <div className="flex-1 bg-gray-900/[0.03] p-4 rounded-3xl border border-white/50">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Session Identifier</p>
                  <code className="text-xs font-mono text-blue-600 font-bold">{sessionId}</code>
                </div>
                <div className="flex-1 bg-gray-900/[0.03] p-4 rounded-3xl border border-white/50">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Created At</p>
                  <span className="text-xs font-bold text-gray-600">{startTime}</span>
                </div>
              </div>
            </div>

            {/* Content / Timeline */}
            <div className="flex-1 overflow-y-auto max-h-[500px] p-8 relative min-h-[300px] scroll-smooth">
              {isInitialLoading ? (
                <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-40">
                  <RefreshCw className="w-10 h-10 animate-spin text-blue-500" />
                  <p className="text-sm font-black tracking-widest text-gray-400">CONNECTING...</p>
                </div>
              ) : (
                <div className="relative space-y-8 pb-4">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-100/80" />
                  
                  {logs.map((log, index) => (
                    <TraceItem key={log.id} log={log} index={index} />
                  ))}

                  <div className="flex justify-center pt-4">
                    <div className="flex items-center gap-2 px-5 py-2 bg-blue-50 text-blue-600 rounded-full text-[9px] font-black tracking-[0.3em] animate-pulse border border-blue-100 shadow-sm">
                      STREAMING ENGINE ACTIVE
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-8 bg-white/40 border-t border-gray-100/60 flex items-center gap-4">
              <button 
                onClick={handleCopy}
                className="flex-1 h-14 bg-gray-900 text-white rounded-3xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-[0.96] shadow-xl shadow-gray-900/20"
              >
                {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                {copied ? '已复制完整日志' : '一键复制诊断报告'}
              </button>
              
              <button 
                onClick={() => setIsOpen(false)}
                className="px-10 h-14 bg-white border border-gray-200 text-gray-700 rounded-3xl text-sm font-bold hover:bg-gray-50 transition-all active:scale-[0.96]"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<DiagnosisApp />);
}
