import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle2, Eraser, PenTool } from 'lucide-react';

interface FinalizarData {
  km_final: number;
  gasto_combustivel?: number;
  gasto_pedagio?: number;
  custo_viagem?: number;
  assinatura?: string;
}

interface FinalizarFormProps {
  onSave: (data: FinalizarData) => void;
  onCancel: () => void;
}

export default function FinalizarEntregaForm({ onSave, onCancel }: FinalizarFormProps) {
  const [formData, setFormData] = useState({ 
    km_final: '', 
    gasto_combustivel: '', 
    gasto_pedagio: '',
    custo_viagem: '' 
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
      }
    }
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.beginPath();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const assinatura = canvas?.toDataURL();

    onSave({
      km_final: parseFloat(formData.km_final),
      gasto_combustivel: formData.gasto_combustivel ? parseFloat(formData.gasto_combustivel) : undefined,
      gasto_pedagio: formData.gasto_pedagio ? parseFloat(formData.gasto_pedagio) : undefined,
      custo_viagem: formData.custo_viagem ? parseFloat(formData.custo_viagem) : undefined,
      assinatura,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Quilometragem Final</label>
          <input 
            type="number" 
            name="km_final" 
            value={formData.km_final} 
            onChange={handleChange} 
            placeholder="Ex: 45350" 
            required 
            className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Custo da Viagem (R$)</label>
          <input 
            type="number" 
            name="custo_viagem" 
            value={formData.custo_viagem} 
            onChange={handleChange} 
            placeholder="Ex: 150.00" 
            className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Gasto Combustível (R$)</label>
          <input 
            type="number" 
            name="gasto_combustivel" 
            value={formData.gasto_combustivel} 
            onChange={handleChange} 
            placeholder="Opcional" 
            className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Gasto Pedágio (R$)</label>
          <input 
            type="number" 
            name="gasto_pedagio" 
            value={formData.gasto_pedagio} 
            onChange={handleChange} 
            placeholder="Opcional" 
            className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Sua Assinatura (Motorista)</label>
          <button 
            type="button" 
            onClick={clearSignature}
            className="text-xs font-bold text-rose-600 flex items-center gap-1 hover:underline"
          >
            <Eraser className="w-3 h-3" />
            Limpar
          </button>
        </div>
        <div className="relative bg-white rounded-xl border border-slate-200 overflow-hidden touch-none">
          <canvas
            ref={canvasRef}
            width={400}
            height={150}
            onMouseDown={startDrawing}
            onMouseUp={stopDrawing}
            onMouseMove={draw}
            onMouseOut={stopDrawing}
            onTouchStart={startDrawing}
            onTouchEnd={stopDrawing}
            onTouchMove={draw}
            className="w-full h-[150px] cursor-crosshair"
          />
          <div className="absolute bottom-2 right-2 pointer-events-none opacity-20">
            <PenTool className="w-8 h-8 text-slate-900" />
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button 
          type="button" 
          onClick={onCancel} 
          className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
        >
          Cancelar
        </button>
        <button 
          type="submit" 
          className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5" />
          Finalizar Entrega
        </button>
      </div>
    </form>
  );
}
