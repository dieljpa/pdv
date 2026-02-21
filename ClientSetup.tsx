import { useState } from 'react';
import { Wifi, Loader2, AlertCircle, Check, ArrowLeft } from 'lucide-react';
import { ConfigService } from '@/services/configService';

interface ClientSetupProps {
  onConfigured: () => void;
  onBack: () => void;
}

export function ClientSetup({ onConfigured, onBack }: ClientSetupProps) {
  const [serverIp, setServerIp] = useState('');
  const [serverPort, setServerPort] = useState('3000');
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const testConnection = async (): Promise<boolean> => {
    setTesting(true);
    setConnectionStatus('idle');
    setErrorMessage('');

    try {
      const serverUrl = `http://${serverIp}:${serverPort}`;
      
      // Tentar conectar ao servidor
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(`${serverUrl}/api/health`, {
          method: 'GET',
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          setConnectionStatus('success');
          return true;
        } else {
          setConnectionStatus('error');
          setErrorMessage('Servidor respondeu com erro');
          return false;
        }
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        
        if (fetchError.name === 'AbortError') {
          setErrorMessage('Tempo de conexão esgotado (5s)');
        } else {
          setErrorMessage('Não foi possível conectar ao servidor');
        }
        
        setConnectionStatus('error');
        return false;
      }
    } catch (error) {
      setConnectionStatus('error');
      setErrorMessage('Erro ao testar conexão');
      return false;
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (!serverIp.trim()) {
      alert('Digite o IP do servidor');
      return;
    }

    setLoading(true);

    try {
      // Testar conexão primeiro
      const isConnected = await testConnection();
      
      if (!isConnected) {
        setLoading(false);
        return;
      }

      // Salvar configuração
      const configService = ConfigService.getInstance();
      const config = await configService.loadConfig();
      
      config.client = {
        serverUrl: `http://${serverIp}:${serverPort}`,
        autoSync: true
      };
      
      const success = await configService.saveConfig(config);
      
      if (success) {
        setTimeout(() => {
          onConfigured();
        }, 500);
      } else {
        alert('Erro ao salvar configuração');
        setLoading(false);
      }
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar configuração');
      setLoading(false);
    }
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'success':
        return 'border-green-400 bg-green-500/10';
      case 'error':
        return 'border-red-400 bg-red-500/10';
      default:
        return 'border-white/10 bg-white/5';
    }
  };

  const getConnectionStatusIcon = () => {
    switch (connectionStatus) {
      case 'success':
        return <Check className="w-5 h-5 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Wifi className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-violet-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Botão Voltar */}
        <button
          onClick={onBack}
          disabled={loading}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar para seleção
        </button>

        {/* Card Principal */}
        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl mb-4 shadow-lg">
              <Wifi className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Configurar Conexão</h1>
            <p className="text-slate-400">Digite o IP do servidor para conectar</p>
          </div>

          {/* Status da Conexão */}
          <div className={`mb-6 p-4 rounded-xl border ${getConnectionStatusColor()}`}>
            <div className="flex items-center gap-3">
              {testing ? (
                <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
              ) : (
                getConnectionStatusIcon()
              )}
              <div>
                <p className="text-white font-medium">
                  {testing ? 'Testando conexão...' : 
                   connectionStatus === 'success' ? 'Conexão estabelecida!' :
                   connectionStatus === 'error' ? 'Falha na conexão' :
                   'Aguardando configuração'}
                </p>
                {errorMessage && (
                  <p className="text-red-400 text-sm mt-1">{errorMessage}</p>
                )}
              </div>
            </div>
          </div>

          {/* Formulário */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                IP do Servidor *
              </label>
              <input
                type="text"
                value={serverIp}
                onChange={(e) => {
                  setServerIp(e.target.value);
                  setConnectionStatus('idle');
                  setErrorMessage('');
                }}
                placeholder="Ex: 192.168.1.100"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-slate-500 mt-2">
                Digite o IP que aparece na tela do servidor
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Porta
              </label>
              <input
                type="text"
                value={serverPort}
                onChange={(e) => {
                  setServerPort(e.target.value);
                  setConnectionStatus('idle');
                  setErrorMessage('');
                }}
                placeholder="3000"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Botão Testar */}
            <button
              onClick={testConnection}
              disabled={!serverIp.trim() || testing}
              className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {testing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Testando...
                </>
              ) : (
                <>
                  <Wifi className="w-5 h-5" />
                  Testar Conexão
                </>
              )}
            </button>

            {/* Botão Salvar */}
            <button
              onClick={handleSave}
              disabled={!serverIp.trim() || loading || connectionStatus !== 'success'}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Conectar ao Servidor
                </>
              )}
            </button>
          </div>

          {/* Instruções */}
          <div className="mt-8 p-4 bg-blue-500/10 border border-blue-400/20 rounded-xl">
            <h3 className="text-blue-300 font-medium mb-2">Como encontrar o IP do servidor:</h3>
            <ol className="text-sm text-slate-400 space-y-1 list-decimal list-inside">
              <li>No computador servidor, abra o sistema</li>
              <li>Vá em <strong className="text-white">Configurações</strong></li>
              <li>O IP estará visível na seção "Servidor"</li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-slate-500 text-sm">
            Certifique-se de que o servidor está rodando antes de conectar
          </p>
        </div>
      </div>
    </div>
  );
}
