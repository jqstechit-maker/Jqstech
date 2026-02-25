import React, { useState, useEffect } from 'react';

interface Motorista {
  id?: string;
  nome: string;
  email: string;
  whatsapp?: string;
}

interface MotoristaFormProps {
  motorista: Motorista | null;
  onSave: (motorista: Motorista, senha?: string) => void;
  onCancel: () => void;
}

export default function MotoristaForm({ motorista, onSave, onCancel }: MotoristaFormProps) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [senha, setSenha] = useState('');

  useEffect(() => {
    if (motorista) {
      setNome(motorista.nome);
      setEmail(motorista.email);
      setWhatsapp(motorista.whatsapp || '');
    } else {
      setNome('');
      setEmail('');
      setWhatsapp('');
      setSenha('');
    }
  }, [motorista]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ id: motorista?.id, nome, email, whatsapp }, senha);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="nome" className="block text-sm font-medium text-gray-700 dark:text-gray-200">Nome</label>
        <input
          id="nome"
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-200">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 dark:text-gray-200">WhatsApp</label>
        <input
          id="whatsapp"
          type="text"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="(XX) XXXXX-XXXX"
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div>
        <label htmlFor="senha" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Senha {motorista ? '(Deixe em branco para não alterar)' : ''}
        </label>
        <input
          id="senha"
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required={!motorista} // Senha é obrigatória apenas na criação
          className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>
      <div className="flex justify-end space-x-4 pt-4">
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
          Cancelar
        </button>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Salvar
        </button>
      </div>
    </form>
  );
}
