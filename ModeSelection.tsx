import { useState } from 'react';
import { Server, Monitor, Loader2 } from 'lucide-react';
import { ConfigService } from '@/services/configService';

interface ModeSelectionProps {
  onModeSelected: (mode: 'server' | 'client') => void;
}

export function ModeSelection({ onModeSelected }: ModeSelectionProps) {
  const [loading, setLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'server' | 'client' | null>(null);

  const handleSelectMode = async (mode: 'server' | 'client') => {
    setLoading(true);
    setSelectedMode(mode);
    
    try {
      const configService = ConfigService.getInstance();
      const success = await configService.setMode(mode);
      
      if (success) {
        // Aguardar um pouco para mostrar o feedback visual
        setTimeout(() => {
          onModeSelected(mode);
        }, 500);
      } else {
        setLoading(false);
        setSelectedMode(null);
        alert('Erro ao salvar configuração. Tente novamente.');
      }
    } catch (error) {
      setLoading(false);
      setSelectedMode(null);
      console.error('Erro ao selecionar modo:', error);
      alert('Erro ao salvar configuração. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-violet-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Logo e Título */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-violet-500 rounded-3xl mb-6 shadow-2xl">
            <Server className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">HI Automações ERP</h1>
          <p className="text-xl text-blue-200">Escolha o modo de operação</p>
          <p className="text-sm text-slate-400 mt-2">Esta escolha é permanente e não poderá ser alterada depois</p>
        </div>

        {/* Cards de Seleção */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Modo Servidor */}
          <button
            onClick={() => handleSelectMode('server')}
            disabled={loading}
            className={`
              relative group p-8 rounded-3xl border-2 transition-all duration-300
              ${selectedMode === 'server' 
                ? 'bg-green-500/20 border-green-400 shadow-2xl shadow-green-500/20' 
                : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30'
              }
              ${loading ? 'cursor-wait' : 'cursor-pointer'}
            `}
          >
            {selectedMode === 'server' && loading && (
              <div className="absolute inset-0 bg-green-500/20 rounded-3xl flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
              </div>
            )}
            
            <div className={`flex flex-col items-center text-center ${loading && selectedMode === 'server' ? 'opacity-0' : ''}`}>
              <div className={`
                w-24 h-24 rounded-2xl flex items-center justify-center mb-6 transition-all
                ${selectedMode === 'server'
                  ? 'bg-green-500 shadow-lg shadow-green-500/50'
                  : 'bg-gradient-to-br from-green-400 to-emerald-500 group-hover:scale-110'
                }
              `}>
                <Server className="w-12 h-12 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">Servidor</h2>
              <p className="text-slate-300 mb-4">Modo Principal</p>
              
              <div className="space-y-2 text-sm text-slate-400">
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Gerencia múltiplos terminais
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Banco de dados centralizado
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Conexão via rede local (LAN)
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  IP visível para clientes
                </p>
              </div>
              
              <div className="mt-6 px-6 py-2 bg-green-500/20 rounded-full text-green-300 text-sm font-medium">
                Ideal para: Caixa principal
              </div>
            </div>
          </button>

          {/* Modo Cliente (Escravo) */}
          <button
            onClick={() => handleSelectMode('client')}
            disabled={loading}
            className={`
              relative group p-8 rounded-3xl border-2 transition-all duration-300
              ${selectedMode === 'client' 
                ? 'bg-blue-500/20 border-blue-400 shadow-2xl shadow-blue-500/20' 
                : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30'
              }
              ${loading ? 'cursor-wait' : 'cursor-pointer'}
            `}
          >
            {selectedMode === 'client' && loading && (
              <div className="absolute inset-0 bg-blue-500/20 rounded-3xl flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
              </div>
            )}
            
            <div className={`flex flex-col items-center text-center ${loading && selectedMode === 'client' ? 'opacity-0' : ''}`}>
              <div className={`
                w-24 h-24 rounded-2xl flex items-center justify-center mb-6 transition-all
                ${selectedMode === 'client'
                  ? 'bg-blue-500 shadow-lg shadow-blue-500/50'
                  : 'bg-gradient-to-br from-blue-400 to-cyan-500 group-hover:scale-110'
                }
              `}>
                <Monitor className="w-12 h-12 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-white mb-2">Cliente</h2>
              <p className="text-slate-300 mb-4">Modo Escravo</p>
              
              <div className="space-y-2 text-sm text-slate-400">
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                  Conecta ao servidor principal
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                  Sincronização automática
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                  Requer conexão com servidor
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                  Dados centralizados
                </p>
              </div>
              
              <div className="mt-6 px-6 py-2 bg-blue-500/20 rounded-full text-blue-300 text-sm font-medium">
                Ideal para: Terminais auxiliares
              </div>
            </div>
          </button>
        </div>

        {/* Informações Adicionais */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 bg-white/5 rounded-full px-6 py-3 border border-white/10">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">S</div>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">C</div>
            </div>
            <p className="text-sm text-slate-300">
              <strong>Dica:</strong> Você pode ter 1 servidor e múltiplos clientes na mesma rede
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-slate-500 text-sm">
            © 2024 HI Automações ERP - Desenvolvido por Denis
          </p>
        </div>
      </div>
    </div>
  );
}
