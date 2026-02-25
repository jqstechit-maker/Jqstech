import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Play, CheckCircle2, Clock, User, ChevronDown } from 'lucide-react';

interface EntregaCardProps {
  entrega: any;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onActionClick: (type: 'checklist' | 'finalizar') => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

const EntregaCard: React.FC<EntregaCardProps> = ({ entrega, isExpanded, onToggleExpand, onActionClick, getStatusBadge }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="premium-card p-4 space-y-3"
    >
      <div className="flex justify-between items-center cursor-pointer" onClick={onToggleExpand}>
        <div>
          <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">NF: {entrega.nota_fiscal}</span>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            <span>{new Date(entrega.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {getStatusBadge(entrega.status)}
          <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}>
            <ChevronDown className="w-5 h-5 text-slate-400" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cliente</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{entrega.cliente}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 text-slate-500" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Endereço</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">{entrega.endereco}</div>
                </div>
              </div>
              <div className="pt-3 flex gap-3">
                {entrega.status === 'nao_iniciada' && (
                  <button 
                    onClick={() => onActionClick('checklist')}
                    className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Iniciar
                  </button>
                )}
                {entrega.status === 'em_andamento' && (
                  <button 
                    onClick={() => onActionClick('finalizar')}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Finalizar
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default EntregaCard;
