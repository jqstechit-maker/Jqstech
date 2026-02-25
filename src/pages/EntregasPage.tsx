import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import EntregaForm from '../components/EntregaForm';
import { Plus, Search, Filter, MoreVertical, Edit2, Trash2, Package, User, Car, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Entrega {
  id: string;
  nota_fiscal: string;
  cliente: string;
  status: string;
  motorista: { nome: string };
  veiculo: { placa: string };
}
interface Motorista { id: string; nome: string; }
interface Veiculo { id: string; placa: string; modelo: string; }

export default function EntregasPage() {
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntrega, setSelectedEntrega] = useState<Partial<Entrega> | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [entregasRes, motoristasRes, veiculosRes] = await Promise.all([
        api.get('/entregas'),
        api.get('/motoristas'),
        api.get('/veiculos'),
      ]);
      setEntregas(entregasRes.data);
      setMotoristas(motoristasRes.data);
      setVeiculos(veiculosRes.data);
    } catch (err) {
      setError('Falha ao carregar dados.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSave = async (entregaData: any) => {
    try {
      if (selectedEntrega && selectedEntrega.id) {
        await api.put(`/entregas/${selectedEntrega.id}`, entregaData);
      } else {
        await api.post('/entregas', entregaData);
      }
      fetchData();
      setIsModalOpen(false);
    } catch (err) {
      setError('Falha ao salvar entrega.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta entrega?')) {
      try {
        await api.delete(`/entregas/${id}`);
        fetchData();
      } catch (err) {
        setError('Falha ao excluir entrega.');
      }
    }
  };

  const filteredEntregas = entregas.filter(e => 
    e.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.nota_fiscal.includes(searchTerm)
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'nao_iniciada': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      case 'em_andamento': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'finalizada': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
      default: return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'nao_iniciada': return 'Não Iniciada';
      case 'em_andamento': return 'Em Rota';
      case 'finalizada': return 'Finalizada';
      default: return status;
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Entregas</h1>
          <p className="text-slate-500 dark:text-slate-400">Gerencie e acompanhe todas as suas remessas em tempo real.</p>
        </div>
        <button 
          onClick={() => { setSelectedEntrega(null); setIsModalOpen(true); }} 
          className="inline-flex items-center justify-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-brand-500/20 gap-2"
        >
          <Plus className="w-5 h-5" />
          Nova Entrega
        </button>
      </header>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-sm">
          {error}
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text"
            placeholder="Buscar por cliente ou NF..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
          />
        </div>
        <button className="inline-flex items-center px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all gap-2">
          <Filter className="w-5 h-5" />
          Filtros
        </button>
      </div>

      {/* Table / Cards */}
      <div className="premium-card overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nota Fiscal</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Motorista</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Veículo</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <AnimatePresence>
                {filteredEntregas.map((entrega) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    key={entrega.id} 
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <Package className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="font-mono text-sm font-medium text-slate-900 dark:text-white">{entrega.nota_fiscal}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-slate-900 dark:text-white">{entrega.cliente}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <User className="w-4 h-4" />
                        {entrega.motorista.nome}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Car className="w-4 h-4" />
                        {entrega.veiculo.placa}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(entrega.status)}`}>
                        {getStatusLabel(entrega.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => { setSelectedEntrega(entrega); setIsModalOpen(true); }}
                          className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(entrega.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
          {filteredEntregas.map((entrega) => (
            <div key={entrega.id} className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-slate-400" />
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">NF: {entrega.nota_fiscal}</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(entrega.status)}`}>
                  {getStatusLabel(entrega.status)}
                </span>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{entrega.cliente}</div>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {entrega.motorista.nome}
                  </div>
                  <div className="flex items-center gap-1">
                    <Car className="w-3 h-3" />
                    {entrega.veiculo.placa}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => { setSelectedEntrega(entrega); setIsModalOpen(true); }}
                  className="flex-1 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg"
                >
                  Editar
                </button>
                <button 
                  onClick={() => handleDelete(entrega.id)}
                  className="flex-1 py-2 text-xs font-bold bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={selectedEntrega ? 'Editar Entrega' : 'Nova Entrega'}>
        <EntregaForm entrega={selectedEntrega} motoristas={motoristas} veiculos={veiculos} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}
