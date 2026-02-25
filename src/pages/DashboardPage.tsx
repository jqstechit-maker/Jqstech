import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area 
} from 'recharts';
import { 
  TrendingUp, Users, Truck, DollarSign, 
  ArrowUpRight, ArrowDownRight, Calendar 
} from 'lucide-react';
import { motion } from 'framer-motion';

interface Metrics {
  totalEntregas: number;
  totalKmRodado: number;
  totalGasto: number;
  rankingMotoristas: { motorista: string; entregas: number }[];
}

const mockChartData = [
  { name: 'Seg', entregas: 12, km: 450 },
  { name: 'Ter', entregas: 19, km: 520 },
  { name: 'Qua', entregas: 15, km: 480 },
  { name: 'Qui', entregas: 22, km: 610 },
  { name: 'Sex', entregas: 30, km: 750 },
  { name: 'Sáb', entregas: 25, km: 580 },
  { name: 'Dom', entregas: 10, km: 320 },
];

import FleetMap from '../components/FleetMap';

const TabButton = ({ label, isActive, onClick }: { label: string, isActive: boolean, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold transition-colors ${
            isActive 
                ? 'text-brand-600 border-b-2 border-brand-600'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
        }`}>
        {label}
    </button>
);

const DashboardMetrics = () => {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then(res => setMetrics(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
    </div>
  );

  const stats = [
    { label: 'Total de Entregas', value: metrics?.totalEntregas, icon: Truck, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', trend: '+12.5%', isUp: true },
    { label: 'KM Rodado', value: `${metrics?.totalKmRodado} km`, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20', trend: '+5.2%', isUp: true },
    { label: 'Custo Total', value: `R$ ${(metrics?.totalGasto || 0).toFixed(2)}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20', trend: '-2.4%', isUp: false },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="premium-card p-6"
          >
            <div className="flex items-start justify-between">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-medium ${stat.isUp ? 'text-emerald-600' : 'text-rose-600'}`}>
                {stat.trend}
                {stat.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</h3>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="premium-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-900 dark:text-white">Volume de Entregas</h3>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="w-3 h-3 bg-brand-500 rounded-full" />
              Entregas Realizadas
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData}>
                <defs>
                  <linearGradient id="colorEntregas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="entregas" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorEntregas)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="premium-card p-6"
        >
          <h3 className="font-bold text-slate-900 dark:text-white mb-6">Ranking de Motoristas</h3>
          <div className="space-y-4">
            {(metrics?.rankingMotoristas || []).map((m, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sm font-bold text-slate-600 dark:text-slate-400">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">{m.motorista}</span>
                    <span className="text-sm text-slate-500">{m.entregas} entregas</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(m.entregas / (metrics?.rankingMotoristas[0]?.entregas || 1)) * 100}%` }}
                      className="bg-brand-500 h-2 rounded-full"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default function DashboardPage() {
    const [activeTab, setActiveTab] = useState('visao-geral');

    return (
        <div className="space-y-6 h-full flex flex-col">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Dashboard</h1>
                    <p className="text-slate-500 dark:text-slate-400">Visão geral da sua operação logística.</p>
                </div>
            </header>

            <div className="border-b border-slate-200 dark:border-slate-800">
                <nav className="-mb-px flex space-x-6">
                    <TabButton label="Visão Geral" isActive={activeTab === 'visao-geral'} onClick={() => setActiveTab('visao-geral')} />
                    <TabButton label="Mapa da Frota" isActive={activeTab === 'mapa'} onClick={() => setActiveTab('mapa')} />
                </nav>
            </div>

            <div className="flex-1 min-h-0">
                {activeTab === 'visao-geral' && <DashboardMetrics />}
                {activeTab === 'mapa' && <FleetMap />}
            </div>
        </div>
    );
}
