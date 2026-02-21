import { useState } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Plus, Edit, Trash2, User, Camera } from 'lucide-react';
import { format } from 'date-fns';

const CARGOS_FIXOS = [
  { value: 'TECHNICIAN', label: 'Técnico (TECHNICIAN)' },
  { value: 'SALESPERSON', label: 'Vendedor (SALESPERSON)' },
  { value: 'MANAGER', label: 'Gerente (MANAGER)' },
  { value: 'ADMIN', label: 'Administrador (ADMIN)' },
];

const STATUS_OPTIONS = [
  { value: 'ativo', label: 'Ativo', color: 'bg-green-100 text-green-800' },
  { value: 'inativo', label: 'Inativo', color: 'bg-red-100 text-red-800' },
  { value: 'ferias', label: 'Férias', color: 'bg-yellow-100 text-yellow-800' },
];

// Abas restritas por cargo
const ABAS_APENAS_ADMIN = ['9', '10'];
const ABAS_APENAS_MANAGER = ['8'];

export function Funcionarios() {
  const { funcionarios, adicionarFuncionario, atualizarFuncionario, removerFuncionario, currentUser, config } = useErp();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    cargo: 'SALESPERSON' as string,
    telefone: '',
    foto: '',
    dataAdmissao: new Date().toISOString().split('T')[0],
    status: 'ativo' as 'ativo' | 'inativo' | 'ferias',
    sidebarPermissions: [] as string[],
  });

  // Carregar cargos personalizados do localStorage
  const getAllCargos = () => {
    try {
      const custom = JSON.parse(localStorage.getItem('cargos_personalizados') || '[]');
      const customFormatted = custom.map((c: { nome: string }) => ({
        value: c.nome,
        label: `${c.nome} (Personalizado)`
      }));
      return [...CARGOS_FIXOS, ...customFormatted];
    } catch {
      return CARGOS_FIXOS;
    }
  };

  // DEV, ADMIN e MANAGER podem acessar
  if (currentUser?.cargo !== 'ADMIN' && currentUser?.cargo !== 'DEV' && currentUser?.cargo !== 'MANAGER') {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-900">Acesso Negado</h2>
          <p className="text-red-700">Você não tem permissão para acessar esta página.</p>
        </div>
      </div>
    );
  }

  // Filtrar funcionários visíveis por hierarquia
  let funcionariosVisiveis = funcionarios;
  if (currentUser.cargo === 'DEV') {
    funcionariosVisiveis = funcionarios;
  } else if (currentUser.cargo === 'ADMIN') {
    funcionariosVisiveis = funcionarios.filter(f => f.cargo !== 'DEV');
  } else if (currentUser.cargo === 'MANAGER') {
    funcionariosVisiveis = funcionarios.filter(f =>
      f.cargo === 'SALESPERSON' || f.cargo === 'TECHNICIAN'
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dadosForm = {
      ...form,
      cargo: form.cargo as 'DEV' | 'ADMIN' | 'MANAGER' | 'SALESPERSON' | 'TECHNICIAN',
    };
    if (editando) {
      atualizarFuncionario(editando, dadosForm);
    } else {
      adicionarFuncionario(dadosForm);
    }
    resetForm();
  };

  const resetForm = () => {
    setForm({
      nome: '',
      email: '',
      senha: '',
      cargo: 'SALESPERSON',
      telefone: '',
      foto: '',
      dataAdmissao: new Date().toISOString().split('T')[0],
      status: 'ativo',
      sidebarPermissions: [],
    });
    setEditando(null);
    setMostrarForm(false);
  };

  const handleEditar = (func: typeof funcionarios[0]) => {
    const f = func as any;
    setForm({
      nome: func.nome,
      email: func.email,
      senha: func.senha,
      cargo: func.cargo,
      telefone: f.telefone || '',
      foto: func.foto || '',
      dataAdmissao: func.dataAdmissao?.split('T')[0] || '',
      status: func.status,
      sidebarPermissions: func.sidebarPermissions || [],
    });
    setEditando(func.id);
    setMostrarForm(true);
  };

  const handleFotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({ ...prev, foto: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Obter abas disponíveis para o cargo selecionado
  // SEM restrição por allowedRoles - DEV/ADMIN/MANAGER podem atribuir QUALQUER aba visível
  const getAbasDisponiveis = () => {
    return config.sidebarItems.filter(item => {
      if (!item.isVisible) return false;
      // Restrições fixas
      if (ABAS_APENAS_ADMIN.includes(item.id)) return false; // Adm e Config nunca para funcionários
      if (ABAS_APENAS_MANAGER.includes(item.id) &&
        (form.cargo === 'SALESPERSON' || form.cargo === 'TECHNICIAN')) {
        return false; // Funcionários nunca para SALESPERSON/TECHNICIAN
      }
      return true;
    });
  };

  const handleTogglePermission = (itemId: string) => {
    setForm(prev => ({
      ...prev,
      sidebarPermissions: prev.sidebarPermissions.includes(itemId)
        ? prev.sidebarPermissions.filter(id => id !== itemId)
        : [...prev.sidebarPermissions, itemId]
    }));
  };

  const abasDisponiveis = getAbasDisponiveis();
  const todosOsCargos = getAllCargos();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Funcionários</h1>
        <button
          onClick={() => setMostrarForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Novo Funcionário
        </button>
      </div>

      {/* Grid de Funcionários */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {funcionariosVisiveis.map(func => {
          const statusInfo = STATUS_OPTIONS.find(s => s.value === func.status);
          const permissionsCount = func.sidebarPermissions?.length || 0;
          const cargoLabel = todosOsCargos.find(c => c.value === func.cargo)?.label || func.cargo;

          return (
            <div key={func.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-br from-blue-500 to-violet-600 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center overflow-hidden">
                    {func.foto ? (
                      <img src={func.foto} alt={func.nome} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{func.nome}</h3>
                    <p className="text-blue-100 text-sm">{cargoLabel}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-3">
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="text-sm text-slate-900">{func.email}</p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Data de Admissão</p>
                  <p className="text-sm text-slate-900">
                    {func.dataAdmissao && format(new Date(func.dataAdmissao), 'dd/MM/yyyy')}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${statusInfo?.color}`}>
                    {statusInfo?.label}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-slate-500 mb-1">Abas na Sidebar</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    permissionsCount > 0 ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {permissionsCount > 0 ? `${permissionsCount} aba(s)` : 'Sem permissões'}
                  </span>
                </div>

                <div className="flex gap-2 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => handleEditar(func)}
                    className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold py-2 rounded-lg flex items-center justify-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Deseja remover ${func.nome}?`)) {
                        removerFuncionario(func.id);
                      }
                    }}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-2 rounded-lg flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remover
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de Cadastro/Edição */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-8 py-6">
              <h2 className="text-2xl font-bold text-slate-900">
                {editando ? 'Editar Funcionário' : 'Novo Funcionário'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              {/* Upload de Foto */}
              <div className="flex flex-col items-center">
                <div className="w-32 h-32 bg-slate-100 rounded-full flex items-center justify-center overflow-hidden mb-4">
                  {form.foto ? (
                    <img src={form.foto} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-16 h-16 text-slate-400" />
                  )}
                </div>
                <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  Upload Foto
                  <input type="file" accept="image/*" onChange={handleFotoUpload} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nome Completo *</label>
                  <input
                    type="text" required value={form.nome}
                    onChange={e => setForm(prev => ({ ...prev, nome: e.target.value }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                  <input
                    type="email" required value={form.email}
                    onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Senha {!editando && '*'}
                  </label>
                  <input
                    type="password" required={!editando} value={form.senha}
                    onChange={e => setForm(prev => ({ ...prev, senha: e.target.value }))}
                    placeholder={editando ? 'Deixe em branco para manter' : ''}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Cargo *</label>
                  <select
                    required value={form.cargo}
                    onChange={e => setForm(prev => ({ ...prev, cargo: e.target.value, sidebarPermissions: [] }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {todosOsCargos.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status *</label>
                  <select
                    required value={form.status}
                    onChange={e => setForm(prev => ({ ...prev, status: e.target.value as 'ativo' | 'inativo' | 'ferias' }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Telefone</label>
                  <input
                    type="tel" value={form.telefone}
                    onChange={e => setForm(prev => ({ ...prev, telefone: e.target.value }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Data de Admissão *</label>
                  <input
                    type="date" required value={form.dataAdmissao}
                    onChange={e => setForm(prev => ({ ...prev, dataAdmissao: e.target.value }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* ============================================
                  SEÇÃO DE PERMISSÕES DE SIDEBAR
                  Visível para DEV, ADMIN e MANAGER
              ============================================ */}
              <div className="pt-6 border-t-2 border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      🔐 Permissões de Acesso às Abas
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Selecione quais abas da sidebar este funcionário pode ver
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, sidebarPermissions: abasDisponiveis.map(i => i.id) }))}
                      className="text-xs px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg font-semibold"
                    >
                      Todas
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, sidebarPermissions: [] }))}
                      className="text-xs px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                {abasDisponiveis.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-center">
                    <p className="text-amber-700 text-sm">
                      Nenhuma aba disponível. O DEV precisa marcar abas como visíveis em Configuração.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {abasDisponiveis.map(item => {
                      const checked = form.sidebarPermissions.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all select-none ${
                            checked
                              ? 'bg-blue-50 border-blue-500'
                              : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleTogglePermission(item.id)}
                            className="w-5 h-5 text-blue-600 rounded"
                          />
                          <span className={`font-medium text-sm ${checked ? 'text-blue-900' : 'text-slate-700'}`}>
                            {item.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <p className="text-xs text-slate-400 mt-3">
                  * Configuração, Administração e Funcionários têm acesso restrito por hierarquia
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button" onClick={resetForm}
                  className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg"
                >
                  {editando ? 'Atualizar Funcionário' : 'Cadastrar Funcionário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
