import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Package, MapPin, Play, CheckCircle2, Clock, User, ChevronDown, Wrench, Bell } from 'lucide-react';
import { usePushNotifications } from '../hooks/usePushNotifications';
import TabButton from '../components/TabButton';
import ChecklistForm from '../components/ChecklistForm';
import FinalizarEntregaForm from '../components/FinalizarEntregaForm';
import Modal from '../components/Modal';
import { motion, AnimatePresence } from 'framer-motion';
import EntregaCard from '../components/EntregaCard';

interface Entrega {
  id: string;
  nota_fiscal: string;
  cliente: string;
  endereco: string;
  status: string;
  createdAt: string;
}

import { useLocationTracker } from '../hooks/useLocationTracker';

export default function MotoristaDashboard() {
  const { user, logout } = useAuth();
  const { isSubscribed, subscribeToPush, error } = usePushNotifications();
  const [activeTab, setActiveTab] = useState<'entregas' | 'gastos'>('entregas');
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntrega, setSelectedEntrega] = useState<Entrega | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'checklist' | 'finalizar' | null>(null);

  const entregaEmAndamento = entregas.find(e => e.status === 'em_andamento');
  const { startTracking, stopTracking } = useLocationTracker(entregaEmAndamento?.id || null);

  const fetchEntregas = useCallback(() => {
    setLoading(true);
    api.get('/motorista/entregas')
      .then(response => setEntregas(response.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchEntregas();
  }, [fetchEntregas]);

  useEffect(() => {
    if (entregaEmAndamento) {
      startTracking();
    } else {
      stopTracking();
    }

    return () => stopTracking(); // Cleanup
  }, [entregaEmAndamento, startTracking, stopTracking]);

  const handleIniciar = async (data: any) => {
    if (!selectedEntrega) return;
    try {
      await api.post(`/motorista/entregas/${selectedEntrega.id}/iniciar`, data);
      setModalType(null);
      fetchEntregas();
    } catch (error) {
      alert('Erro ao iniciar entrega.');
    }
  };

  const handleFinalizar = async (data: any) => {
    if (!selectedEntrega) return;
    try {
      await api.post(`/motorista/entregas/${selectedEntrega.id}/finalizar`, data);
      setModalType(null);
      fetchEntregas();
    } catch (error) {
      alert('Erro ao finalizar entrega.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'nao_iniciada':
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 uppercase tracking-wider">Não Iniciada</span>;
      case 'em_andamento':
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 uppercase tracking-wider animate-pulse">Em Rota</span>;
      case 'finalizada':
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 uppercase tracking-wider">Finalizada</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 uppercase tracking-wider">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Package className="text-white w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate">Minhas Entregas</h1>
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <User className="w-2.5 h-2.5" />
              {user?.nome}
            </div>
          </div>
        </div>
        <button 
          onClick={logout} 
          className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
        {!isSubscribed && (
            <button 
                onClick={subscribeToPush}
                className="p-2 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors relative"
            >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900"></span>
            </button>
        )}
      </header>

      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex sticky top-16 z-20">
        <TabButton 
          label="Minhas Entregas"
          isActive={activeTab === 'entregas'}
          onClick={() => setActiveTab('entregas')}
          icon={Package}
        />
        <TabButton 
          label="Meus Gastos"
          isActive={activeTab === 'gastos'}
          onClick={() => setActiveTab('gastos')}
          icon={Wrench}
        />
      </div>

      <main className="p-4 max-w-2xl mx-auto space-y-6 pb-20">
        {activeTab === 'entregas' && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Roteiro do Dia</h2>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date().toLocaleDateString('pt-BR')}
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
                <p className="text-sm text-slate-500">Sincronizando entregas...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence>
                  {entregas.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                      <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500 font-medium">Nenhuma entrega pendente para hoje.</p>
                    </div>
                  ) : (
                    entregas.map((entrega) => (
                      <EntregaCard 
                        key={entrega.id}
                        entrega={entrega}
                        isExpanded={expandedId === entrega.id}
                        onToggleExpand={() => setExpandedId(expandedId === entrega.id ? null : entrega.id)}
                        onActionClick={(type) => {
                          setSelectedEntrega(entrega);
                          setModalType(type);
                        }}
                        getStatusBadge={getStatusBadge}
                      />
                    ))
                  )}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
        {activeTab === 'gastos' && (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <Wrench className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Registro de Gastos</h3>
                <p className="text-slate-500 font-medium mt-2">Funcionalidade em desenvolvimento.</p>
            </div>
        )}
      </main>

      <Modal isOpen={modalType === 'checklist'} onClose={() => setModalType(null)} title="Checklist de Saída">
        <div className="p-1">
          <p className="text-sm text-slate-500 mb-6">Verifique as condições do veículo e da carga antes de iniciar o trajeto.</p>
          <ChecklistForm onSave={handleIniciar} onCancel={() => setModalType(null)} />
        </div>
      </Modal>

      <Modal isOpen={modalType === 'finalizar'} onClose={() => setModalType(null)} title="Confirmar Entrega">
        <div className="p-1">
          <p className="text-sm text-slate-500 mb-6">Registre a conclusão da entrega e anexe o comprovante assinado.</p>
          <FinalizarEntregaForm onSave={handleFinalizar} onCancel={() => setModalType(null)} />
        </div>
      </Modal>
    </div>
  );
}
