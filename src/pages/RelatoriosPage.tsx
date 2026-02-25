import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Download, Filter, User, Truck, Building, Calendar } from 'lucide-react';

interface Entrega {
  id: string;
  nota_fiscal: string;
  cliente: string;
  endereco: string;
  status: string;
  createdAt: string;
  data_entrega: string | null;
  motorista: { nome: string } | null;
  veiculo: { placa: string } | null;
  km_inicial: number | null;
  km_final: number | null;
}

export default function RelatoriosPage() {
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filtros, setFiltros] = useState({
    dataInicio: '',
    dataFim: '',
    agruparPor: 'motorista',
  });

  const fetchEntregasFiltradas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/entregas', { params: filtros });
      setEntregas(response.data);
    } catch (err) {
      setError('Falha ao carregar relatório de entregas.');
    }
    setLoading(false);
  }, [filtros]);

  const handleExportCSV = () => {
    if (entregas.length === 0) {
      alert('Não há dados para exportar.');
      return;
    }

    const headers = ['NF', 'Cliente', 'Endereço', 'Status', 'Data Entrega', 'Motorista', 'Veículo', 'KM Total'];
    const rows = entregas.map(e => [
      e.nota_fiscal,
      e.cliente,
      e.endereco.replace(/,/g, ''), // Remover vírgulas para não quebrar o CSV
      e.status,
      e.data_entrega ? new Date(e.data_entrega).toLocaleDateString('pt-BR') : 'N/A',
      e.motorista?.nome || 'N/A',
      e.veiculo?.placa || 'N/A',
      e.km_final && e.km_inicial ? e.km_final - e.km_inicial : 'N/A'
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `relatorio_entregas_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const groupedData = entregas.reduce((acc, entrega) => {
    const key = filtros.agruparPor === 'motorista' ? entrega.motorista?.nome || 'Não Atribuído' :
                filtros.agruparPor === 'veiculo' ? entrega.veiculo?.placa || 'Não Atribuído' :
                entrega.cliente;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(entrega);
    return acc;
  }, {} as Record<string, Entrega[]>);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Relatórios de Entregas</h1>
        <p className="text-slate-500 dark:text-slate-400">Filtre e exporte o histórico de entregas da sua operação.</p>
      </header>

      <div className="premium-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="space-y-1">
            <label htmlFor="dataInicio" className="text-xs font-semibold text-slate-500">Data Início</label>
            <input type="date" id="dataInicio" value={filtros.dataInicio} onChange={e => setFiltros(f => ({ ...f, dataInicio: e.target.value }))} className="form-input" />
          </div>
          <div className="space-y-1">
            <label htmlFor="dataFim" className="text-xs font-semibold text-slate-500">Data Fim</label>
            <input type="date" id="dataFim" value={filtros.dataFim} onChange={e => setFiltros(f => ({ ...f, dataFim: e.target.value }))} className="form-input" />
          </div>
          <div className="space-y-1">
            <label htmlFor="agruparPor" className="text-xs font-semibold text-slate-500">Agrupar Por</label>
            <select id="agruparPor" value={filtros.agruparPor} onChange={e => setFiltros(f => ({ ...f, agruparPor: e.target.value }))} className="form-input">
              <option value="motorista">Motorista</option>
              <option value="veiculo">Veículo</option>
              <option value="cliente">Cliente</option>
            </select>
          </div>
          <div className="flex gap-3">
            <button onClick={fetchEntregasFiltradas} className="btn-primary w-full">
              <Filter className="w-4 h-4" />
              <span>Aplicar</span>
            </button>
            <button onClick={handleExportCSV} className="btn-secondary w-full">
              <Download className="w-4 h-4" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand-600 mx-auto"></div></div>
      ) : error ? (
        <div className="text-center py-10 text-red-500">{error}</div>
      ) : (
        <div className="premium-card overflow-x-auto">
          {Object.keys(groupedData).length > 0 ? (
            Object.entries(groupedData).map(([groupKey, groupEntregas]: [string, Entrega[]]) => (
              <div key={groupKey} className="mb-6 last:mb-0">
                <div className="bg-slate-50 dark:bg-slate-800/50 px-4 py-2 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-800 dark:text-slate-200">{groupKey} <span className="text-sm font-normal text-slate-500">({groupEntregas.length} entregas)</span></h3>
                </div>
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="p-3">NF</th>
                      <th className="p-3">Cliente</th>
                      <th className="p-3 hidden md:table-cell">Data</th>
                      <th className="p-3 hidden lg:table-cell">Motorista</th>
                      <th className="p-3 hidden lg:table-cell">Veículo</th>
                      <th className="p-3 text-right">KM Rodado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupEntregas.map(entrega => (
                      <tr key={entrega.id} className="border-b border-slate-100 dark:border-slate-800/50 last:border-b-0">
                        <td className="p-3 font-mono">{entrega.nota_fiscal}</td>
                        <td className="p-3">{entrega.cliente}</td>
                        <td className="p-3 hidden md:table-cell">{entrega.data_entrega ? new Date(entrega.data_entrega).toLocaleDateString('pt-BR') : 'N/A'}</td>
                        <td className="p-3 hidden lg:table-cell">{entrega.motorista?.nome || 'N/A'}</td>
                        <td className="p-3 hidden lg:table-cell">{entrega.veiculo?.placa || 'N/A'}</td>
                        <td className="p-3 text-right font-mono">{entrega.km_final && entrega.km_inicial ? entrega.km_final - entrega.km_inicial : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          ) : (
            <div className="text-center py-20 text-slate-500">
              <Filter className="w-10 h-10 mx-auto mb-2 text-slate-400" />
              Nenhum dado encontrado para os filtros selecionados.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
