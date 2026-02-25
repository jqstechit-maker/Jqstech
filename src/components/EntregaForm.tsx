import React, { useState, useEffect } from 'react';
import { Truck, User, MapPin, Hash, DollarSign, Save, X } from 'lucide-react';

interface Motorista {
  id: string;
  nome: string;
}

interface Veiculo {
  id: string;
  placa: string;
  modelo: string;
}

interface Entrega {
  id?: string;
  nota_fiscal: string;
  cliente: string;
  endereco: string;
  motoristaId: string;
  veiculoId: string;
  custo_viagem?: number;
}

interface EntregaFormProps {
  entrega: Partial<Entrega> | null;
  motoristas: Motorista[];
  veiculos: Veiculo[];
  onSave: (entrega: Omit<Entrega, 'id'>) => void;
  onCancel: () => void;
}

export default function EntregaForm({ entrega, motoristas, veiculos, onSave, onCancel }: EntregaFormProps) {
  const [formData, setFormData] = useState({ 
    nota_fiscal: '', 
    cliente: '', 
    endereco: '', 
    motoristaId: '', 
    veiculoId: '',
    custo_viagem: ''
  });

  useEffect(() => {
    if (entrega) {
      setFormData({
        nota_fiscal: entrega.nota_fiscal || '',
        cliente: entrega.cliente || '',
        endereco: entrega.endereco || '',
        motoristaId: entrega.motoristaId || '',
        veiculoId: entrega.veiculoId || '',
        custo_viagem: entrega.custo_viagem?.toString() || '',
      });
    }
  }, [entrega]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      custo_viagem: formData.custo_viagem ? parseFloat(formData.custo_viagem) : 0
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Nota Fiscal</label>
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              name="nota_fiscal" 
              value={formData.nota_fiscal} 
              onChange={handleChange} 
              placeholder="000.000.000" 
              required 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Custo Estimado (R$)</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="number" 
              name="custo_viagem" 
              value={formData.custo_viagem} 
              onChange={handleChange} 
              placeholder="0.00" 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Cliente</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            name="cliente" 
            value={formData.cliente} 
            onChange={handleChange} 
            placeholder="Nome do destinatário" 
            required 
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Endereço de Entrega</label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            name="endereco" 
            value={formData.endereco} 
            onChange={handleChange} 
            placeholder="Rua, Número, Bairro, Cidade - UF" 
            required 
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Motorista Responsável</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <select 
              name="motoristaId" 
              value={formData.motoristaId} 
              onChange={handleChange} 
              required 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all appearance-none"
            >
              <option value="">Selecione...</option>
              {motoristas.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
            </select>
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Veículo</label>
          <div className="relative">
            <Truck className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <select 
              name="veiculoId" 
              value={formData.veiculoId} 
              onChange={handleChange} 
              required 
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all appearance-none"
            >
              <option value="">Selecione...</option>
              {veiculos.map(v => <option key={v.id} value={v.id}>{v.modelo} ({v.placa})</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button 
          type="button" 
          onClick={onCancel} 
          className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
        >
          <X className="w-5 h-5" />
          Cancelar
        </button>
        <button 
          type="submit" 
          className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          Salvar Entrega
        </button>
      </div>
    </form>
  );
}
