import { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErpProvider, useErp } from '@/contexts/ErpContext';
import { Sidebar } from '@/components/Sidebar';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { PDV } from '@/pages/PDV';
import { Caixa } from '@/pages/Caixa';
import { Clientes } from '@/pages/Clientes';
import { OrdensServico } from '@/pages/OrdensServico';
import { Produtos } from '@/pages/Produtos';
import { Impressao } from '@/pages/Impressao';
import { Funcionarios } from '@/pages/Funcionarios';
import { Administracao } from '@/pages/Administracao';
import { Configuracao } from '@/pages/Configuracao';
import { ResetDados } from '@/pages/ResetDados';
import { ModeSelection } from '@/pages/ModeSelection';
import { ClientSetup } from '@/pages/ClientSetup';
import Permissoes from '@/pages/Permissoes';
import AtribuirPermissoes from '@/pages/AtribuirPermissoes';
import GerenciarCargos from '@/pages/GerenciarCargos';
import { ConfigService } from '@/services/configService';

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-violet-900 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-violet-500 rounded-2xl mb-4 animate-pulse">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">HI Automações ERP</h1>
        <p className="text-slate-400">Carregando...</p>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { currentUser } = useErp();
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'server' | 'client' | null>(null);
  const [modeLocked, setModeLocked] = useState(false);
  const [showClientSetup, setShowClientSetup] = useState(false);

  useEffect(() => {
    const checkMode = async () => {
      try {
        const configService = ConfigService.getInstance();
        const config = await configService.loadConfig();
        setMode(config.mode);
        setModeLocked(config.mode_locked);
        if (config.mode === 'client' && !config.client?.serverUrl) {
          setShowClientSetup(true);
        }
      } catch (error) {
        console.error('Erro ao carregar modo:', error);
      } finally {
        setLoading(false);
      }
    };
    checkMode();
  }, []);

  const handleModeSelected = (selectedMode: 'server' | 'client') => {
    setMode(selectedMode);
    setModeLocked(true);
    if (selectedMode === 'client') {
      setShowClientSetup(true);
    } else {
      if (window.electronAPI) {
        window.electronAPI.restart();
      } else {
        window.location.reload();
      }
    }
  };

  const handleClientConfigured = () => {
    setShowClientSetup(false);
    if (window.electronAPI) {
      window.electronAPI.restart();
    } else {
      window.location.reload();
    }
  };

  const handleBackToModeSelection = async () => {
    const configService = ConfigService.getInstance();
    const config = await configService.loadConfig();
    config.mode = null;
    config.mode_locked = false;
    await configService.saveConfig(config);
    setMode(null);
    setModeLocked(false);
    setShowClientSetup(false);
  };

  if (loading) return <LoadingScreen />;
  if (!mode || !modeLocked) return <ModeSelection onModeSelected={handleModeSelected} />;
  if (mode === 'client' && showClientSetup) {
    return <ClientSetup onConfigured={handleClientConfigured} onBack={handleBackToModeSelection} />;
  }
  if (!currentUser) return <Login />;

  return (
    <div className="flex h-screen bg-slate-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pdv" element={<PDV />} />
          <Route path="/caixa" element={<Caixa />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/os" element={<OrdensServico />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/impressao" element={<Impressao />} />
          <Route path="/funcionarios" element={<Funcionarios />} />
          <Route path="/administracao" element={<Administracao />} />
          <Route path="/configuracao" element={<Configuracao />} />
          <Route path="/reset-dados" element={<ResetDados />} />
          <Route path="/permissoes" element={<Permissoes />} />
          <Route path="/atribuir-permissoes" element={<AtribuirPermissoes />} />
          <Route path="/gerenciar-cargos" element={<GerenciarCargos />} />
        </Routes>
      </main>
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <ErpProvider>
        <AppRoutes />
      </ErpProvider>
    </HashRouter>
  );
}
