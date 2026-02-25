import React, { useState, useEffect } from 'react';

interface Veiculo {
  id?: string;
  marca: string;
  modelo: string;
  placa: string;
  ano: number;
}

interface VeiculoFormProps {
  veiculo: Veiculo | null;
  onSave: (veiculo: Omit<Veiculo, 'id'>) => void;
  onCancel: () => void;
}

export default function VeiculoForm({ veiculo, onSave, onCancel }: VeiculoFormProps) {
  const [formData, setFormData] = useState({ marca: '', modelo: '', placa: '', ano: new Date().getFullYear() });

  useEffect(() => {
    if (veiculo) {
      setFormData({ marca: veiculo.marca, modelo: veiculo.modelo, placa: veiculo.placa, ano: veiculo.ano });
    } else {
      setFormData({ marca: '', modelo: '', placa: '', ano: new Date().getFullYear() });
    }
  }, [veiculo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'ano' ? parseInt(value, 10) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="marca" className="block text-sm font-medium text-gray-700 dark:text-gray-200">Marca</label>
        <input type="text" name="marca" id="marca" value={formData.marca} onChange={handleChange} placeholder="Ex: Volvo" required className="mt-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm" />
      </div>
      <div>
        <label htmlFor="modelo" className="block text-sm font-medium text-gray-700 dark:text-gray-200">Modelo</label>
        <input type="text" name="modelo" id="modelo" value={formData.modelo} onChange={handleChange} placeholder="Ex: FH 540" required className="mt-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm" />
      </div>
      <div>
        <label htmlFor="placa" className="block text-sm font-medium text-gray-700 dark:text-gray-200">Placa</label>
        <input type="text" name="placa" id="placa" value={formData.placa} onChange={handleChange} placeholder="Ex: ABC-1234" required className="mt-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm" />
      </div>
      <div>
        <label htmlFor="ano" className="block text-sm font-medium text-gray-700 dark:text-gray-200">Ano</label>
        <input type="number" name="ano" id="ano" value={formData.ano} onChange={handleChange} placeholder="Ex: 2023" required className="mt-1 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm" />
      </div>
      <div className="flex justify-end space-x-4 pt-4">
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancelar</button>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Salvar</button>
      </div>
    </form>
  );
}
