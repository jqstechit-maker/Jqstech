import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import MotoristaForm from '../components/MotoristaForm';
import { Plus, Search, User, Mail, Edit2, Trash2, MoreVertical, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Motorista {
  id: string;
  nome: string;
  email: string;
  whatsapp?: string;
}

export default function MotoristasPage() {
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMotorista, setSelectedMotorista] = useState<Motorista | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchMotoristas = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/motoristas');
      setMotoristas(response.data);
      setError(null);
    } catch (err) {
      setError('Falha ao carregar motoristas.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMotoristas();
  }, [fetchMotoristas]);

  const handleOpenModal = (motorista: Motorista | null = null) => {
    setSelectedMotorista(motorista);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedMotorista(null);
    setIsModalOpen(false);
  };

  const handleSaveMotorista = async (motoristaData: Motorista, senha?: string) => {
    try {
      if (selectedMotorista) {
        await api.put(`/motoristas/${selectedMotorista.id}`, { ...motoristaData, senha });
      } else {
        await api.post('/motoristas', { ...motoristaData, senha });
      }
      fetchMotoristas();
      handleCloseModal();
    } catch (err) {
      setError('Falha ao salvar motorista. Verifique os dados e tente novamente.');
    }
  };

  const handleDeleteMotorista = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este motorista? As entregas não iniciadas atribuídas a ele serão desassociadas.')) {
      try {
        await api.delete(`/motoristas/${id}`);
        fetchMotoristas();
        setError(null); // Limpar erro anterior
      } catch (err: any) {
        // Exibir a mensagem de erro vinda da API
        const errorMessage = err.response?.data?.error || 'Falha ao excluir motorista.';
        setError(errorMessage);
      }
    }
  };

  const filteredMotoristas = motoristas.filter(m => 
    m.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Motoristas</h1>
          <p className="text-slate-500 dark:text-slate-400">Gerencie sua equipe de condutores e suas credenciais de acesso.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="inline-flex items-center justify-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-brand-500/20 gap-2"
        >
          <Plus className="w-5 h-5" />
          Adicionar Motorista
        </button>
      </header>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-sm">
          {error}
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input 
          type="text"
          placeholder="Buscar por nome ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
        />
      </div>

      <div className="premium-card overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Motorista</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">WhatsApp</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <AnimatePresence>
                {filteredMotoristas.map((motorista) => (
                  <motion.tr 
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    key={motorista.id} 
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 font-bold">
                          {motorista.nome.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-900 dark:text-white">{motorista.nome}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Mail className="w-4 h-4" />
                        {motorista.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        {motorista.whatsapp || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Ativo
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(motorista)}
                          className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteMotorista(motorista.id)}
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
          {filteredMotoristas.map((motorista) => (
            <div key={motorista.id} className="p-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 font-bold text-lg">
                  {motorista.nome.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{motorista.nome}</div>
                  <div className="text-xs text-slate-500 truncate">{motorista.email}</div>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700">
                  Ativo
                </span>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleOpenModal(motorista)}
                  className="flex-1 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg"
                >
                  Editar
                </button>
                <button 
                  onClick={() => handleDeleteMotorista(motorista.id)}
                  className="flex-1 py-2 text-xs font-bold bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={selectedMotorista ? 'Editar Motorista' : 'Adicionar Motorista'}>
        <MotoristaForm motorista={selectedMotorista} onSave={handleSaveMotorista} onCancel={handleCloseModal} />
      </Modal>
    </div>
  );
}
