import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import {
  Trash2, Plus, Activity, AlertCircle, CheckCircle, Server, Clock, Zap, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [targets, setTargets] = useState([]);
  const [history, setHistory] = useState({});
  const [newTarget, setNewTarget] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const [targetsRes, historyRes] = await Promise.all([
        axios.get(`${API_BASE}/targets`),
        axios.get(`${API_BASE}/history`)
      ]);
      setTargets(targetsRes.data);
      setHistory(historyRes.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const addTarget = async (e) => {
    e.preventDefault();
    if (!newTarget) return;
    try {
      await axios.post(`${API_BASE}/targets`, { url: newTarget });
      setNewTarget('');
      fetchData();
    } catch (err) {
      alert("Failed to add target");
    }
  };

  const removeTarget = async (url) => {
    try {
      await axios.delete(`${API_BASE}/targets`, { data: { url } });
      fetchData();
    } catch (err) {
      alert("Failed to remove target");
    }
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  // Stats calculation
  const totalTargets = targets.length;
  const activeTargets = targets.filter(t => {
    const h = history[t];
    return h && h.length > 0 && h[h.length - 1].status === 200;
  }).length;

  const avgLatency = targets.reduce((acc, t) => {
    const h = history[t];
    if (!h || h.length === 0) return acc;
    const last = h[h.length - 1];
    return acc + (last.latency || 0);
  }, 0) / (totalTargets || 1);

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-900 via-[#0a0a0a] to-black text-white p-4 md:p-8 font-sans selection:bg-blue-500/30">

      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6 max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-500 blur-xl opacity-20 rounded-full"></div>
            <Activity className="w-10 h-10 text-blue-400 relative z-10" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 font-display tracking-tight">
              Pulse Monitor
            </h1>
            <p className="text-gray-400 text-sm mt-1">Real-time local infrastructure tracking</p>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex gap-4 md:gap-8 glass-panel px-6 py-3 rounded-2xl">
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Targets</span>
            <span className="text-xl font-bold font-display">{totalTargets}</span>
          </div>
          <div className="w-px bg-white/10 h-8 self-center"></div>
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Online</span>
            <span className={clsx("text-xl font-bold font-display", activeTargets === totalTargets ? "text-green-400" : "text-yellow-400")}>
              {activeTargets}/{totalTargets}
            </span>
          </div>
          <div className="w-px bg-white/10 h-8 self-center"></div>
          <div className="flex flex-col items-center">
            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Avg Latency</span>
            <span className="text-xl font-bold font-display text-blue-400">{Math.round(avgLatency)}ms</span>
          </div>
        </div>
      </motion.header>

      <div className="max-w-7xl mx-auto">
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-500/10 backdrop-blur border border-red-500/50 text-red-200 p-4 rounded-xl mb-8 flex items-center gap-3"
            >
              <AlertCircle className="w-6 h-6 shrink-0" />
              <span className="font-medium">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Target Form */}
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={addTarget}
          className="mb-12 relative group z-10"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <div className="relative flex p-2 glass-panel rounded-2xl">
            <input
              type="url"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              placeholder="Add a new endpoint to monitor (e.g., https://api.example.com)..."
              className="flex-1 bg-transparent border-none px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-0 text-lg"
              required
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Monitor</span>
            </button>
          </div>
        </motion.form>

        {/* Targets Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 xl:grid-cols-2 gap-6"
        >
          <AnimatePresence>
            {targets.map(target => {
              const targetHistory = history[target] || [];
              const lastStatus = targetHistory.length > 0 ? targetHistory[targetHistory.length - 1] : null;
              const isUp = lastStatus && lastStatus.status === 200;

              // Color schemes
              const statusColor = isUp ? 'text-green-400' : 'text-red-400';
              const chartColor = isUp ? '#4ade80' : '#f87171'; // green-400 : red-400
              const gradientId = `gradient-${target.replace(/[^a-zA-Z0-9]/g, '')}`;

              // Calculate Error Count (last 50 checks)
              const errorCount = targetHistory.slice(-50).filter(h => h.status !== 200).length;

              // Prepare chart data
              const chartData = targetHistory.map(h => ({
                time: formatTime(h.timestamp),
                latency: h.latency,
                status: h.status
              })).slice(-30);

              // Status Blocks Data (Last 20)
              const statusBlocks = targetHistory.slice(-20);

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={target}
                  className="glass-panel rounded-2xl p-0 overflow-hidden group hover:border-blue-500/30 transition-colors"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-start gap-4 overflow-hidden w-full">
                        <div className={clsx("p-3 rounded-xl shrink-0 mt-1 shadow-inner", isUp ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400")}>
                          {isUp ? <Server className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between items-center pr-4">
                            <h3 className="text-lg font-bold truncate text-gray-100 font-display" title={target}>
                              {target.replace(/^https?:\/\//, '')}
                            </h3>

                            {/* Error Counter Badge */}
                            {errorCount > 0 && (
                              <div className="flex items-center gap-1.5 px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-full text-xs font-bold text-red-300 animate-pulse">
                                <AlertTriangle className="w-3 h-3" />
                                {errorCount} Error{errorCount !== 1 ? 's' : ''}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-3 mt-1 text-sm">
                            <span className={clsx("flex items-center gap-1.5 font-medium", statusColor)}>
                              <span className="relative flex h-2.5 w-2.5">
                                <span className={clsx("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", isUp ? "bg-green-400" : "bg-red-400")}></span>
                                <span className={clsx("relative inline-flex rounded-full h-2.5 w-2.5", isUp ? "bg-green-500" : "bg-red-500")}></span>
                              </span>
                              {lastStatus ? (
                                <span className="flex items-center gap-1.5">
                                  <span className="font-bold font-mono">{lastStatus.status}</span>
                                  <span className="opacity-75">{isUp ? 'OK' : 'Error'}</span>
                                </span>
                              ) : 'Pending...'}
                            </span>
                            {lastStatus && (
                              <>
                                <span className="text-gray-600">•</span>
                                <span className="flex items-center gap-1.5 text-gray-400">
                                  <Clock className="w-4 h-4" />
                                  {lastStatus.latency}ms
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeTarget(target)}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                        title="Remove Target"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Status History Blocks */}
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status History</span>
                        <span className="text-xs text-gray-600">Last 20 checks</span>
                      </div>
                      <div className="flex gap-1 h-8 w-full">
                        {Array.from({ length: 20 }).map((_, i) => {
                          // Map history to blocks from right to left (newest on right)
                          // If history length is < 20, fill with empty/grey
                          const historyIndex = statusBlocks.length - (20 - i);
                          const entry = historyIndex >= 0 ? statusBlocks[historyIndex] : null;

                          let bgClass = "bg-gray-800/50"; // Empty
                          let title = "No Data";

                          if (entry) {
                            if (entry.status === 200) bgClass = "bg-green-500 hover:bg-green-400";
                            else if (entry.status === 503) bgClass = "bg-red-500 hover:bg-red-400";
                            else bgClass = "bg-yellow-500 hover:bg-yellow-400"; // Other errors

                            title = `${formatTime(entry.timestamp)} - Status: ${entry.status} (${entry.latency}ms)`;
                          }

                          return (
                            <div
                              key={i}
                              className={clsx("flex-1 rounded-sm transition-all duration-300 relative group/block", bgClass)}
                              title={title}
                            >
                              {/* Tooltip for block */}
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover/block:opacity-100 whitespace-nowrap pointer-events-none z-20 border border-white/10 shadow-lg">
                                {title}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Stepped Colorful Chart */}
                    <div className="h-[150px] w-full -mx-2 opacity-80 hover:opacity-100 transition-opacity">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id={`${gradientId}-rainbow`} x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#3b82f6" />
                              <stop offset="50%" stopColor="#8b5cf6" />
                              <stop offset="100%" stopColor="#ec4899" />
                            </linearGradient>
                            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                              <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <Tooltip
                            content={({ active, payload, label }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="bg-gray-900/90 backdrop-blur border border-white/10 p-3 rounded-lg shadow-xl text-xs">
                                    <p className="text-gray-400 mb-1">{label}</p>
                                    <p className="text-white font-bold flex items-center gap-2">
                                      <Zap className="w-3 h-3 text-yellow-400" />
                                      {payload[0].value}ms
                                    </p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Area
                            type="stepAfter"
                            dataKey="latency"
                            stroke={`url(#${gradientId}-rainbow)`}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill={`url(#${gradientId})`}
                            animationDuration={1000}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {targets.length === 0 && !loading && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mb-6 animate-pulse">
                <Activity className="w-10 h-10 text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2 font-display">No active monitors</h3>
              <p className="text-gray-400 max-w-md mx-auto mb-8">
                Your dashboard is looking a bit empty. Add an endpoint URL above to start tracking performance in real-time.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default App;
