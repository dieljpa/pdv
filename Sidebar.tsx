import { NavLink, useNavigate } from 'react-router-dom';
import { useErp } from '@/contexts/ErpContext';
import {
  LayoutDashboard, ShoppingCart, DollarSign, Users, Wrench,
  Package, Printer, UserCog, BarChart3, Settings, LogOut,
  Shield, Briefcase,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const iconMap: Record<string, any> = {
  LayoutDashboard, ShoppingCart, DollarSign, Users, Wrench,
  Package, Printer, UserCog, BarChart3, Settings, Shield,
};

// IDs fixos das abas restritas
const ID_FUNCIONARIOS = '8';
const ID_ADMINISTRACAO = '9';
const ID_CONFIGURACAO  = '10';

// Cargos fixos de alto nível
const CARGOS_ADMIN    = ['DEV', 'ADMIN'];
const CARGOS_MANAGER  = ['DEV', 'ADMIN', 'MANAGER'];

export function Sidebar() {
  const { currentUser, config, logout } = useErp();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const cargo  = currentUser.cargo;
  const isDev  = cargo === 'DEV';
  const isAdmin   = CARGOS_ADMIN.includes(cargo);
  const isManager = CARGOS_MANAGER.includes(cargo);

  // ─── Lógica de visibilidade de cada item ───────────────────────────────────
  const visibleItems = config.sidebarItems.filter(item => {
    // 1. Precisa estar marcado como visível pelo DEV
    if (!item.isVisible) return false;

    // 2. DEV vê tudo
    if (isDev) return true;

    // 3. Abas fixas por hierarquia (independente de permissões customizadas)
    if (item.id === ID_CONFIGURACAO) return isAdmin;
    if (item.id === ID_ADMINISTRACAO) return isAdmin;
    if (item.id === ID_FUNCIONARIOS)  return isManager;

    // 4. ADMIN e MANAGER: verifica permissões específicas do usuário
    if (isAdmin || isManager) {
      if (currentUser.sidebarPermissions && currentUser.sidebarPermissions.length > 0) {
        return currentUser.sidebarPermissions.includes(item.id);
      }
      // Sem permissões específicas → vê tudo visível (exceto as 3 restritas já tratadas acima)
      return true;
    }

    // 5. Qualquer outro cargo (SALESPERSON, TECHNICIAN, personalizados)
    //    Prioridade 1: permissões individuais do usuário (definidas em Funcionários)
    if (currentUser.sidebarPermissions && currentUser.sidebarPermissions.length > 0) {
      return currentUser.sidebarPermissions.includes(item.id);
    }
    //    Prioridade 2: permissões do cargo (definidas em Atribuir Permissões)
    try {
      const raw = localStorage.getItem(`permissoes_${cargo}`);
      if (raw) {
        const lista: string[] = JSON.parse(raw);
        return lista.includes(item.id);
      }
    } catch { /* ignora */ }

    // Sem nenhuma permissão definida → apenas Dashboard
    return item.id === '1';
  });

  // ─── Quem pode ver as seções de gestão ────────────────────────────────────
  const podeVerPermissoes = isManager; // DEV, ADMIN e MANAGER
  const podeVerCargos     = isAdmin;   // DEV e ADMIN

  return (
    <aside className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col shadow-2xl">

      {/* Logo e Nome */}
      <div className="p-6 border-b border-slate-700">
        {config.empresa.logo && (
          <div className="mb-4 flex justify-center">
            <img
              src={config.empresa.logo}
              alt={config.empresa.nome}
              className="h-16 object-contain"
            />
          </div>
        )}
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
          {config.empresa.nome}
        </h1>
        <p className="text-xs text-slate-400 mt-1">{config.projeto.nome}</p>
      </div>

      {/* Usuário Logado */}
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-violet-500 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
            {currentUser.foto ? (
              <img src={currentUser.foto} alt={currentUser.nome} className="w-full h-full object-cover" />
            ) : (
              <span className="text-sm font-bold">{currentUser.nome.charAt(0)}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser.nome}</p>
            <p className="text-xs text-slate-400">{cargo}</p>
          </div>
        </div>
      </div>

      {/* Navegação principal */}
      <nav className="flex-1 overflow-y-auto py-4">

        {visibleItems.map(item => {
          const Icon = iconMap[item.icon] || LayoutDashboard;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-6 py-3 transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white border-l-4 border-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white border-l-4 border-transparent'
                )
              }
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}

        {/* ── Seção Gestão (apenas para DEV / ADMIN / MANAGER) ── */}
        {podeVerPermissoes && (
          <>
            <div className="mx-4 my-3 border-t border-slate-600" />
            <p className="px-6 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Gestão
            </p>

            {/* Atribuir Permissões — DEV, ADMIN e MANAGER */}
            <NavLink
              to="/atribuir-permissoes"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-6 py-3 transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-l-4 border-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white border-l-4 border-transparent'
                )
              }
            >
              <Shield className="w-5 h-5" />
              <span className="font-medium">Permissões</span>
            </NavLink>

            {/* Gerenciar Cargos — apenas DEV e ADMIN */}
            {podeVerCargos && (
              <NavLink
                to="/gerenciar-cargos"
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-6 py-3 transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white border-l-4 border-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-700/50 hover:text-white border-l-4 border-transparent'
                  )
                }
              >
                <Briefcase className="w-5 h-5" />
                <span className="font-medium">Cargos</span>
              </NavLink>
            )}
          </>
        )}
      </nav>

      {/* Botão Sair */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
}
