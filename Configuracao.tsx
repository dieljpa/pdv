import { useState, useEffect } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Settings, AlertTriangle, Server, Monitor, RefreshCw, Trash2, Users, Shield, Plus } from 'lucide-react';
import { ConfigService } from '@/services/configService';
import { useNavigate } from 'react-router-dom';

export function Configuracao() {
  const { config, atualizarConfig, resetarSistema, currentUser } = useErp();
  const navigate = useNavigate();
  const [nomeEmpresa, setNomeEmpresa] = useState(config.empresa.nome);
  const [logoEmpresa, setLogoEmpresa] = useState(config.empresa.logo || '');
  const [mostrarReset, setMostrarReset] = useState(false);
  const [confirmacaoReset, setConfirmacaoReset] = useState('');
  
  // Estados do modo
  const [modoAtual, setModoAtual] = useState<'server' | 'client' | null>(null);
  const [serverUrl, setServerUrl] = useState('');
  const [showConfirmChangeMode, setShowConfirmChangeMode] = useState(false);

  useEffect(() => {
    const loadMode = async () => {
      const configService = ConfigService.getInstance();
      const appConfig = await configService.loadConfig();
      setModoAtual(appConfig.mode);
      setServerUrl(appConfig.client?.serverUrl || '');
    };
    loadMode();
  }, []);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoEmpresa(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSalvarEmpresa = () => {
    atualizarConfig({
      empresa: { nome: nomeEmpresa, logo: logoEmpresa }
    });
    alert('Configurações salvas!');
  };

  const handleReset = () => {
    if (confirmacaoReset.toUpperCase() === 'RESETAR') {
      resetarSistema();
      setMostrarReset(false);
      setConfirmacaoReset('');
      alert('Sistema resetado com sucesso!');
    } else {
      alert('Digite "RESETAR" para confirmar');
    }
  };

  const handleClearMode = async () => {
    setShowConfirmChangeMode(true);
  };

  const confirmClearMode = async () => {
    const configService = ConfigService.getInstance();
    const appConfig = await configService.loadConfig();
    
    appConfig.mode = null;
    appConfig.mode_locked = false;
    
    await configService.saveConfig(appConfig);
    
    // Reiniciar aplicação
    if (window.electronAPI) {
      window.electronAPI.restart();
    } else {
      window.location.reload();
    }
  };

  const isDev = currentUser?.cargo === 'DEV';
  const isAdmin = currentUser?.cargo === 'ADMIN' || isDev;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="w-8 h-8 text-blue-600" />
        <h1 className="text-3xl font-bold text-slate-900">Configurações</h1>
      </div>

      {/* Modo do Sistema */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Sistema</h2>
        <p className="text-sm text-slate-600 mb-4">
          Modo de operação atual do sistema
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Modo Atual */}
          <div className={`p-4 rounded-xl border-2 ${
            modoAtual === 'server' 
              ? 'bg-green-50 border-green-300' 
              : modoAtual === 'client'
              ? 'bg-blue-50 border-blue-300'
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center gap-3">
              {modoAtual === 'server' ? (
                <>
                  <Server className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="font-bold text-green-800">Modo Servidor</p>
                    <p className="text-sm text-green-600">Gerencia múltiplos clientes</p>
                  </div>
                </>
              ) : modoAtual === 'client' ? (
                <>
                  <Monitor className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="font-bold text-blue-800">Modo Cliente</p>
                    <p className="text-sm text-blue-600">Conectado ao servidor</p>
                  </div>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-8 h-8 text-orange-500" />
                  <div>
                    <p className="font-bold text-orange-800">Modo não definido</p>
                    <p className="text-sm text-orange-600">Selecione um modo</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Info de Conexão */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            {modoAtual === 'server' ? (
              <div>
                <p className="text-sm text-slate-600 mb-1">IP do Servidor:</p>
                <p className="font-mono font-bold text-slate-900">Visível na rede local</p>
                <p className="text-xs text-slate-500 mt-2">
                  Outros terminais podem conectar via este IP
                </p>
              </div>
            ) : modoAtual === 'client' ? (
              <div>
                <p className="text-sm text-slate-600 mb-1">Conectado a:</p>
                <p className="font-mono font-bold text-slate-900">{serverUrl || 'Não configurado'}</p>
              </div>
            ) : (
              <div>
                <p className="text-sm text-slate-600">
                  Nenhum modo selecionado
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Alterar Modo - Apenas Admin/DEV */}
        {isAdmin && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <p className="text-sm text-slate-600 mb-3">
              <strong>Admin/DEV:</strong> Você pode alterar o modo do sistema
            </p>
            <button
              onClick={handleClearMode}
              className="flex items-center gap-2 px-4 py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 font-medium rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Alterar Modo de Operação
            </button>
          </div>
        )}
      </div>

      {/* Configurações da Empresa */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Empresa</h2>
        <p className="text-sm text-slate-600 mb-4">
          Configurações visíveis para: {isDev ? 'ADMIN + DEV' : 'ADMIN'}
        </p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Nome da Empresa</label>
            <input
              type="text"
              value={nomeEmpresa}
              onChange={(e) => setNomeEmpresa(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Logo da Empresa</label>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden border-2 border-slate-300">
                {logoEmpresa ? (
                  <img src={logoEmpresa} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center p-4">
                    <svg className="w-12 h-12 mx-auto text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-xs text-slate-500 mt-2">Sem logo</p>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-slate-500 mt-2">
                  Recomendado: PNG ou JPG, tamanho máximo 2MB
                </p>
                {logoEmpresa && (
                  <button
                    onClick={() => setLogoEmpresa('')}
                    className="mt-2 text-sm text-red-600 hover:text-red-700"
                  >
                    Remover logo
                  </button>
                )}
              </div>
            </div>
          </div>
          
          <button
            onClick={handleSalvarEmpresa}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg"
          >
            Salvar Configurações
          </button>
        </div>
      </div>

      {/* Informações do Projeto */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-lg p-6 mb-6 text-white">
        <h2 className="text-xl font-bold mb-4">Projeto</h2>
        <p className="text-sm text-slate-400 mb-4">Visível apenas para DEV</p>
        
        <div className="space-y-2">
          <p><strong>Nome:</strong> {config.projeto.nome}</p>
          <p><strong>Desenvolvedor:</strong> {config.projeto.desenvolvedor}</p>
          <p className="text-xs text-slate-400 mt-4">
            © 2024 {config.projeto.nome} - Desenvolvido por {config.projeto.desenvolvedor}
          </p>
        </div>
      </div>

      {/* Controle da Sidebar */}
      {isDev && (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Controle da Sidebar</h2>
          <p className="text-sm text-slate-600 mb-4">Visível apenas para DEV</p>
          
          <div className="space-y-2">
            {config.sidebarItems.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="font-medium text-slate-900">{item.label}</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.isVisible}
                    onChange={(e) => {
                      const updatedItems = config.sidebarItems.map(i =>
                        i.id === item.id ? { ...i, isVisible: e.target.checked } : i
                      );
                      atualizarConfig({ sidebarItems: updatedItems });
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-600">
                    {item.isVisible ? 'Visível' : 'Oculto'}
                  </span>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gerenciar Cargos - Apenas DEV */}
      {isDev && (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-purple-600" />
              <h2 className="text-xl font-bold text-slate-900">Gerenciar Cargos</h2>
            </div>
            <button
              onClick={() => navigate('/gerenciar-cargos')}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              Gerenciar
            </button>
          </div>
          <p className="text-sm text-slate-600">
            Crie, edite ou exclua cargos personalizados. Apenas DEV pode acessar.
          </p>
        </div>
      )}

      {/* Atribuir Permissões - DEV, ADMIN, GERENTE */}
      {(isDev || currentUser?.cargo === 'ADMIN' || currentUser?.cargo === 'MANAGER') && (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-indigo-600" />
              <h2 className="text-xl font-bold text-slate-900">Atribuir Permissões</h2>
            </div>
            <button
              onClick={() => navigate('/atribuir-permissoes')}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
            >
              <Shield className="w-5 h-5" />
              Atribuir
            </button>
          </div>
          <p className="text-sm text-slate-600">
            {isDev || currentUser?.cargo === 'ADMIN' 
              ? 'Atribua qualquer aba visível para qualquer cargo. Sem restrições.'
              : 'Atribua abas para cargos inferiores ao seu.'}
          </p>
        </div>
      )}

      {/* Reset do Sistema */}
      {isDev && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-xl font-bold text-red-900">Reset do Sistema</h2>
              <p className="text-sm text-red-700 mt-1">
                Visível apenas para DEV. Esta ação apagará todos os dados do sistema!
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => setMostrarReset(true)}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2 rounded-lg"
            >
              Resetar Sistema
            </button>
            <button
              onClick={() => navigate('/reset-dados')}
              className="flex-1 flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2 rounded-lg"
            >
              <Trash2 className="w-5 h-5" />
              Reset Completo
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Mudança de Modo */}
      {showConfirmChangeMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
            <div className="flex items-start gap-3 mb-6">
              <RefreshCw className="w-8 h-8 text-orange-500 flex-shrink-0" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Alterar Modo</h2>
                <p className="text-slate-600 mt-2">
                  O sistema será reiniciado e você poderá escolher um novo modo de operação.
                </p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmChangeMode(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={confirmClearMode}
                className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Reset */}
      {mostrarReset && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
            <div className="flex items-start gap-3 mb-6">
              <AlertTriangle className="w-8 h-8 text-red-600 flex-shrink-0" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Confirmar Reset</h2>
                <p className="text-slate-600 mt-2">
                  Esta ação é irreversível e apagará todos os dados do sistema.
                </p>
              </div>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Digite <strong>RESETAR</strong> para confirmar:
              </label>
              <input
                type="text"
                value={confirmacaoReset}
                onChange={(e) => setConfirmacaoReset(e.target.value)}
                className="w-full px-4 py-2 border border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="RESETAR"
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => { setMostrarReset(false); setConfirmacaoReset(''); }}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg"
              >
                Confirmar Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
