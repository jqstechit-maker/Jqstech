import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import ChecklistItem, { ChecklistStatus } from './ChecklistItem';

interface ChecklistData {
  [key: string]: ChecklistStatus | null;
}

interface ChecklistFormProps {
  onSave: (data: { km_inicial: number; checklist: { [key: string]: ChecklistStatus | null }, observacoes?: string }) => void;
  onCancel: () => void;
}

const checklistItems = [
  { key: 'pneus', label: 'Pneus' },
  { key: 'pintura', label: 'Pintura' },
  { key: 'oleo_agua', label: 'Óleo e Água' },
  { key: 'freios', label: 'Freios' },
  { key: 'limpeza', label: 'Limpeza' },
  { key: 'farois', label: 'Faróis' },
  { key: 'lanternas', label: 'Lanternas' },
  { key: 'vidros', label: 'Vidros' },
];

export default function ChecklistForm({ onSave, onCancel }: ChecklistFormProps) {
  const [km, setKm] = useState('');
  const [checklist, setChecklist] = useState<ChecklistData>({});
  const [obs, setObs] = useState('');

  const handleStatusChange = (key: string, status: ChecklistStatus) => {
    setChecklist(prev => ({ ...prev, [key]: status }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(checklist).some(v => v === 'ruim')) {
      if (!window.confirm('Atenção: Um ou mais itens foram marcados como "Ruim". Deseja continuar e registrar uma observação?')) {
        return;
      }
    }
    if (Object.keys(checklist).length < checklistItems.length) {
        alert('Por favor, avalie todos os itens do checklist.');
        return;
    }
    onSave({ km_inicial: parseFloat(km), checklist, observacoes: obs });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Quilometragem Inicial</label>
        <input 
          type="number" 
          value={km} 
          onChange={e => setKm(e.target.value)} 
          placeholder="Ex: 45230" 
          required 
          className="form-input"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {checklistItems.map(item => (
          <ChecklistItem 
            label={item.label} 
            status={checklist[item.key]}
            onStatusChange={(status) => handleStatusChange(item.key, status)}
          />
        ))}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Observações (Obrigatório se algum item estiver "Ruim")</label>
        <textarea 
          value={obs} 
          onChange={e => setObs(e.target.value)} 
          placeholder="Descreva qualquer irregularidade..." 
          required={Object.values(checklist).some(v => v === 'ruim')}
          className="form-input min-h-[100px]"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancelar
        </button>
        <button type="submit" className="btn-primary flex-1">
          <CheckCircle2 className="w-5 h-5" />
          Confirmar e Iniciar
        </button>
      </div>
    </form>
  );
}
