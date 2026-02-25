import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { ShieldCheck, Truck, User, Calendar, CheckCircle2, XCircle, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Checklist {
  id: string;
  pneus_ok: boolean;
  pintura_ok: boolean;
  oleo_ok: boolean;
  freios_ok: boolean;
  limpeza_ok: boolean;
  farois_ok: boolean;
  lanternas_ok: boolean;
  vidros_ok: boolean;
  observacoes: string | null;
  createdAt: string;
  entrega: {
    nota_fiscal: string;
    motorista: { nome: string };
    veiculo: { placa: string; modelo: string };
  };
}

export default function ChecklistsPage() {
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchChecklists = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/checklists');
      setChecklists(response.data);
    } catch (err) {
      setError('Falha ao carregar checklists.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchChecklists();
  }, [fetchChecklists]);

  const filteredChecklists = checklists.filter(c => 
    c.entrega.nota_fiscal.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.entrega.motorista.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.entrega.veiculo.placa.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const StatusIcon = ({ ok }: { ok: boolean }) => (
    ok ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Checklists de Veículos</h1>
        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">Histórico de inspeções realizadas pelos motoristas antes de cada viagem.</p>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input 
          type="text"
          placeholder="Buscar por NF, motorista ou placa..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnimatePresence>
          {filteredChecklists.map((checklist, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={checklist.id} 
              className="premium-card p-6 space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-brand-600" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">NF: {checklist.entrega.nota_fiscal}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(checklist.createdAt).toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Veículo</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{checklist.entrega.veiculo.placa}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.pneus_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Pneus</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.pintura_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Pintura</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.oleo_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Óleo</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.freios_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Freios</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.limpeza_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Limpeza</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.farois_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Faróis</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.lanternas_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Lanternas</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIcon ok={checklist.vidros_ok} />
                  <span className="text-xs text-slate-600 dark:text-slate-400">Vidros</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-[10px] font-bold text-brand-600">
                    {checklist.entrega.motorista.nome.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{checklist.entrega.motorista.nome}</span>
                </div>
                {checklist.observacoes && (
                  <div className="text-xs italic text-slate-500 max-w-[200px] truncate">
                    "{checklist.observacoes}"
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
