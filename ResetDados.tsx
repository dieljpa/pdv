import { useErp } from '@/contexts/ErpContext';
import { Trash2, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export function ResetDados() {
  const { resetarSistema } = useErp();
  const [resetado, setResetado] = useState(false);

  const handleReset = () => {
    if (confirm('ATENÇÃO: Isso apagará TODOS os dados do sistema (produtos, clientes, vendas, caixas, etc.) e resetará para o estado inicial.\n\nDeseja continuar?')) {
      if (confirm('CONFIRMAÇÃO FINAL: Tem certeza absoluta? Esta ação não pode ser desfeita.')) {
        resetarSistema();
        setResetado(true);
        setTimeout(() => setResetado(false), 5000);
      }
    }
  };

  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-6">Reset de Dados</h1>
        
        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-xl font-bold text-red-800 mb-3">⚠️ Área de Perigo</h2>
            <p className="text-red-700 mb-4">
              Esta página serve para resetar todo o banco de dados do sistema. 
              Use apenas quando houver problemas com dados corrompidos ou para 
              começar do zero.
            </p>
            <ul className="text-red-700 text-sm space-y-2 mb-4">
              <li>• Todos os produtos serão apagados</li>
              <li>• Todos os clientes serão apagados</li>
              <li>• Todas as vendas serão apagadas</li>
              <li>• Todos os caixas serão apagados</li>
              <li>• Todas as OS serão apagadas</li>
              <li>• Funcionários voltarão ao padrão</li>
            </ul>
            <p className="text-red-800 font-semibold">
              O que NÃO será apagado: Configurações da sidebar e logo da empresa.
            </p>
          </div>

          {resetado && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <span className="text-green-800 font-semibold">
                Sistema resetado com sucesso! Faça login novamente.
              </span>
            </div>
          )}

          <button
            onClick={handleReset}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 transition-colors"
          >
            <Trash2 className="w-6 h-6" />
            RESETAR TODO O SISTEMA
          </button>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">📝 Após o reset:</h3>
            <ul className="text-blue-800 text-sm space-y-1">
              <li>• Produtos voltarão a ter upload de fotos funcionando</li>
              <li>• Funcionários terão permissões de sidebar configuradas</li>
              <li>• Usuários DEV e ADMIN terão todas as permissões</li>
              <li>• Você poderá fazer login com:</li>
              <li>  - DEV: dev@hiautomacoes.com / dev123</li>
              <li>  - ADMIN: admin@hiautomacoes.com / admin123</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
