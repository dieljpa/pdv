import { useState, useEffect } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Shield, Check, X, RefreshCw } from 'lucide-react';

// Cargos fixos do sistema
const CARGOS_FIXOS = ['DEV', 'ADMIN', 'MANAGER', 'SALESPERSON', 'TECHNICIAN'];

// Abas que NUNCA podem ser atribuídas via esta tela
// (são controladas por hierarquia fixa no Sidebar)
const ABAS_RESTRITAS = ['8', '9', '10']; // Funcionários, Administração, Configuração

export default function AtribuirPermissoes() {
  const { currentUser, config } = useErp();
  const cargo = currentUser?.cargo || '';
  const isDev     = cargo === 'DEV';
  const isAdmin   = cargo === 'ADMIN';
  const isManager = cargo === 'MANAGER';

  const [cargoSelecionado, setCargoSelecionado] = useState('');
  const [permissoes, setPermissoes] = useState<string[]>([]);
  const [sucesso, setSucesso] = useState('');
  const [erro, setErro] = useState('');

  // Cargos que o usuário logado pode editar
  const getCargosEditaveis = (): string[] => {
    // Carrega cargos personalizados
    let custom: string[] = [];
    try {
      const raw = localStorage.getItem('cargos_personalizados');
      if (raw) {
        const parsed = JSON.parse(raw);
        custom = parsed.map((c: { nome: string }) => c.nome);
      }
    } catch { /* ignora */ }

    const todos = [...CARGOS_FIXOS, ...custom];

    if (isDev) {
      // DEV edita todos exceto DEV ele mesmo
      return todos.filter(c => c !== 'DEV');
    }
    if (isAdmin) {
      // ADMIN edita todos exceto DEV e ADMIN
      return todos.filter(c => c !== 'DEV' && c !== 'ADMIN');
    }
    if (isManager) {
      // MANAGER edita apenas SALESPERSON, TECHNICIAN e personalizados
      return todos.filter(c => !['DEV', 'ADMIN', 'MANAGER'].includes(c));
    }
    return [];
  };

  // Abas disponíveis para atribuir (excluindo as restritas)
  const abasDisponiveis = config.sidebarItems.filter(
    item => item.isVisible && !ABAS_RESTRITAS.includes(item.id)
  );

  // Ao trocar o cargo selecionado, carrega as permissões salvas
  useEffect(() => {
    if (!cargoSelecionado) { setPermissoes([]); return; }
    try {
      const raw = localStorage.getItem(`permissoes_${cargoSelecionado}`);
      setPermissoes(raw ? JSON.parse(raw) : []);
    } catch {
      setPermissoes([]);
    }
  }, [cargoSelecionado]);

  if (!isDev && !isAdmin && !isManager) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <h2 className="text-xl font-bold text-red-700 mb-2">Acesso Negado</h2>
          <p className="text-red-600">Apenas DEV, ADMIN e MANAGER podem acessar esta página.</p>
        </div>
      </div>
    );
  }

  const cargosEditaveis = getCargosEditaveis();

  const togglePermissao = (id: string) => {
    setPermissoes(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSalvar = () => {
    if (!cargoSelecionado) {
      setErro('Selecione um cargo antes de salvar.');
      setTimeout(() => setErro(''), 3000);
      return;
    }

    // Salva permissões do cargo no localStorage
    localStorage.setItem(`permissoes_${cargoSelecionado}`, JSON.stringify(permissoes));

    // Atualiza todos os usuários que têm este cargo E não têm permissões individuais definidas
    try {
      const raw = localStorage.getItem('users');
      if (raw) {
        const users = JSON.parse(raw);
        const atualizados = users.map((u: any) => {
          // Só atualiza usuários deste cargo que não têm permissões individuais
          if (u.cargo === cargoSelecionado && (!u.sidebarPermissions || u.sidebarPermissions.length === 0)) {
            return { ...u, sidebarPermissions: permissoes };
          }
          return u;
        });
        localStorage.setItem('users', JSON.stringify(atualizados));
      }
    } catch { /* ignora */ }

    setSucesso(`✅ Permissões do cargo "${cargoSelecionado}" salvas com sucesso!`);
    setErro('');
    setTimeout(() => setSucesso(''), 4000);
  };

  const handleSelecionarTodas = () => {
    setPermissoes(abasDisponiveis.map(i => i.id));
  };

  const handleLimpar = () => {
    setPermissoes([]);
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-100 rounded-xl">
          <Shield className="w-7 h-7 text-indigo-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Atribuir Permissões</h1>
          <p className="text-slate-500 text-sm">
            Defina quais abas cada cargo pode acessar
          </p>
        </div>
      </div>

      {/* Mensagens */}
      {sucesso && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700">
          <Check className="w-5 h-5 flex-shrink-0" />
          <p className="font-medium">{sucesso}</p>
        </div>
      )}
      {erro && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700">
          <X className="w-5 h-5 flex-shrink-0" />
          <p className="font-medium">{erro}</p>
        </div>
      )}

      {/* Seleção de Cargo */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        <label className="block text-sm font-bold text-slate-700 mb-3">
          Selecione o Cargo para editar as permissões:
        </label>
        <div className="flex flex-wrap gap-2">
          {cargosEditaveis.map(c => (
            <button
              key={c}
              onClick={() => setCargoSelecionado(c)}
              className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all border-2 ${
                cargoSelecionado === c
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-400 hover:text-indigo-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        {cargosEditaveis.length === 0 && (
          <p className="text-slate-400 text-sm mt-2">
            Nenhum cargo disponível para editar.
          </p>
        )}
      </div>

      {/* Permissões */}
      {cargoSelecionado && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Abas para: <span className="text-indigo-600">{cargoSelecionado}</span>
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {permissoes.length} de {abasDisponiveis.length} abas selecionadas
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSelecionarTodas}
                className="text-xs px-3 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg font-semibold"
              >
                Todas
              </button>
              <button
                onClick={handleLimpar}
                className="text-xs px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold"
              >
                Limpar
              </button>
            </div>
          </div>

          {abasDisponiveis.length === 0 ? (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-center">
              <p className="text-amber-700 text-sm">
                Nenhuma aba visível encontrada. O DEV precisa marcar abas como visíveis em Configuração.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {abasDisponiveis.map(item => {
                const checked = permissoes.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all select-none ${
                      checked
                        ? 'bg-indigo-50 border-indigo-500'
                        : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermissao(item.id)}
                      className="w-5 h-5 text-indigo-600 rounded"
                    />
                    <span className={`font-medium text-sm ${checked ? 'text-indigo-900' : 'text-slate-700'}`}>
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          <div className="mt-4 p-3 bg-slate-50 rounded-xl text-xs text-slate-500">
            <strong>Nota:</strong> Configuração, Administração e Funcionários têm acesso controlado
            por hierarquia e não aparecem aqui.
          </div>

          {/* Botão Salvar */}
          <button
            onClick={handleSalvar}
            className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all active:scale-95"
          >
            <RefreshCw className="w-5 h-5" />
            Salvar Permissões para {cargoSelecionado}
          </button>
        </div>
      )}

      {/* Info */}
      <div className="p-5 bg-blue-50 border border-blue-200 rounded-2xl text-sm text-blue-800">
        <p className="font-bold mb-2">📋 Como funciona:</p>
        <ul className="space-y-1 list-disc list-inside">
          <li>Selecione um cargo e marque as abas que ele pode ver</li>
          <li>Clique em "Salvar" para aplicar imediatamente</li>
          <li>Usuários sem permissões individuais herdam as permissões do cargo</li>
          <li>Permissões individuais (definidas em Funcionários) têm prioridade</li>
          <li>DEV controla quais abas estão visíveis em Configuração</li>
        </ul>
      </div>
    </div>
  );
}
