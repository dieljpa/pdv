import { useState, useEffect } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Briefcase, Plus, Edit2, Trash2, Lock, Check, X } from 'lucide-react';

interface Cargo {
  id: string;
  nome: string;
  fixo: boolean;
}

const CARGOS_FIXOS: Cargo[] = [
  { id: 'DEV',         nome: 'DEV',         fixo: true },
  { id: 'ADMIN',       nome: 'ADMIN',       fixo: true },
  { id: 'MANAGER',     nome: 'MANAGER',     fixo: true },
  { id: 'SALESPERSON', nome: 'SALESPERSON', fixo: true },
  { id: 'TECHNICIAN',  nome: 'TECHNICIAN',  fixo: true },
];

const STORAGE_KEY = 'cargos_personalizados';

export default function GerenciarCargos() {
  const { currentUser } = useErp();
  const cargo   = currentUser?.cargo || '';
  const isDev   = cargo === 'DEV';
  const isAdmin = cargo === 'ADMIN';

  const [cargosCustom, setCargosCustom] = useState<Cargo[]>([]);
  const [novoNome, setNovoNome]         = useState('');
  const [editandoId, setEditandoId]     = useState<string | null>(null);
  const [nomeEdicao, setNomeEdicao]     = useState('');
  const [sucesso, setSucesso]           = useState('');
  const [erro, setErro]                 = useState('');

  // Carrega cargos personalizados salvos
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      setCargosCustom(raw ? JSON.parse(raw) : []);
    } catch {
      setCargosCustom([]);
    }
  }, []);

  if (!isDev && !isAdmin) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <h2 className="text-xl font-bold text-red-700 mb-2">Acesso Negado</h2>
          <p className="text-red-600">Apenas DEV e ADMIN podem gerenciar cargos.</p>
        </div>
      </div>
    );
  }

  const salvarNoStorage = (cargos: Cargo[]) => {
    setCargosCustom(cargos);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cargos));
  };

  const mostrarMsg = (tipo: 'ok' | 'erro', texto: string) => {
    if (tipo === 'ok') {
      setSucesso(texto);
      setErro('');
      setTimeout(() => setSucesso(''), 4000);
    } else {
      setErro(texto);
      setSucesso('');
      setTimeout(() => setErro(''), 4000);
    }
  };

  // ── Criar novo cargo ───────────────────────────────────────────────────────
  const handleCriar = () => {
    const nome = novoNome.trim().toUpperCase().replace(/\s+/g, '_');
    if (!nome) { mostrarMsg('erro', 'Digite um nome para o cargo.'); return; }

    const jaExiste = [
      ...CARGOS_FIXOS,
      ...cargosCustom,
    ].some(c => c.id === nome);

    if (jaExiste) { mostrarMsg('erro', `Já existe um cargo com o nome "${nome}".`); return; }

    const novo: Cargo = { id: nome, nome, fixo: false };
    salvarNoStorage([...cargosCustom, novo]);
    setNovoNome('');
    mostrarMsg('ok', `Cargo "${nome}" criado! Configure suas permissões em "Permissões".`);
  };

  // ── Salvar edição ──────────────────────────────────────────────────────────
  const handleSalvarEdicao = () => {
    const nome = nomeEdicao.trim().toUpperCase().replace(/\s+/g, '_');
    if (!nome || !editandoId) return;

    const jaExiste = [
      ...CARGOS_FIXOS,
      ...cargosCustom.filter(c => c.id !== editandoId),
    ].some(c => c.id === nome);

    if (jaExiste) { mostrarMsg('erro', `Já existe um cargo com o nome "${nome}".`); return; }

    // Migra permissões do nome antigo para o novo
    const permsAntigas = localStorage.getItem(`permissoes_${editandoId}`);
    if (permsAntigas) {
      localStorage.setItem(`permissoes_${nome}`, permsAntigas);
      localStorage.removeItem(`permissoes_${editandoId}`);
    }

    // Atualiza usuários que tinham o cargo antigo
    try {
      const raw = localStorage.getItem('users');
      if (raw) {
        const users = JSON.parse(raw);
        localStorage.setItem(
          'users',
          JSON.stringify(users.map((u: any) =>
            u.cargo === editandoId ? { ...u, cargo: nome } : u
          ))
        );
      }
    } catch { /* ignora */ }

    salvarNoStorage(
      cargosCustom.map(c => c.id === editandoId ? { ...c, id: nome, nome } : c)
    );
    setEditandoId(null);
    setNomeEdicao('');
    mostrarMsg('ok', 'Cargo atualizado com sucesso!');
  };

  // ── Excluir cargo ──────────────────────────────────────────────────────────
  const handleExcluir = (c: Cargo) => {
    if (!window.confirm(`Excluir o cargo "${c.nome}"?\nFuncionários com este cargo precisarão ser reatribuídos.`)) return;
    salvarNoStorage(cargosCustom.filter(x => x.id !== c.id));
    localStorage.removeItem(`permissoes_${c.id}`);
    mostrarMsg('ok', `Cargo "${c.nome}" excluído.`);
  };

  const todosCargos = [...CARGOS_FIXOS, ...cargosCustom];

  return (
    <div className="p-8 max-w-3xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-xl">
          <Briefcase className="w-7 h-7 text-purple-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Gerenciar Cargos</h1>
          <p className="text-slate-500 text-sm">
            Crie cargos personalizados para sua equipe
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

      {/* Criar novo cargo */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-purple-600" />
          Criar Novo Cargo
        </h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={novoNome}
            onChange={e => setNovoNome(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && handleCriar()}
            placeholder="Ex: SUPERVISOR, ESTOQUISTA, CAIXA..."
            className="flex-1 px-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 font-medium uppercase placeholder:normal-case placeholder:text-slate-400"
            maxLength={30}
          />
          <button
            onClick={handleCriar}
            disabled={!novoNome.trim()}
            className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Criar
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          Pressione <kbd className="bg-slate-100 px-1 rounded">Enter</kbd> para criar rapidamente.
          O nome será convertido para maiúsculas.
        </p>
      </div>

      {/* Lista de todos os cargos */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          Todos os Cargos
          <span className="ml-2 text-sm font-normal text-slate-500">
            ({cargosCustom.length} personalizados + {CARGOS_FIXOS.length} fixos)
          </span>
        </h2>

        <div className="space-y-3">
          {todosCargos.map(c => (
            <div
              key={c.id}
              className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                c.fixo
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-purple-50 border-purple-200 hover:border-purple-300'
              }`}
            >
              <div className="flex items-center gap-3 flex-1">
                {c.fixo
                  ? <Lock className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  : <Briefcase className="w-5 h-5 text-purple-600 flex-shrink-0" />
                }

                {editandoId === c.id ? (
                  <input
                    type="text"
                    value={nomeEdicao}
                    onChange={e => setNomeEdicao(e.target.value.toUpperCase())}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleSalvarEdicao();
                      if (e.key === 'Escape') { setEditandoId(null); setNomeEdicao(''); }
                    }}
                    className="px-3 py-1 border-2 border-purple-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 font-semibold uppercase flex-1"
                    autoFocus
                  />
                ) : (
                  <div>
                    <span className="font-bold text-slate-800">{c.nome}</span>
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${
                      c.fixo
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-purple-200 text-purple-700'
                    }`}>
                      {c.fixo ? 'Fixo' : 'Personalizado'}
                    </span>
                  </div>
                )}
              </div>

              {/* Ações */}
              <div className="flex gap-2 ml-3">
                {editandoId === c.id ? (
                  <>
                    <button
                      onClick={handleSalvarEdicao}
                      className="p-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg"
                      title="Confirmar"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setEditandoId(null); setNomeEdicao(''); }}
                      className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg"
                      title="Cancelar"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : !c.fixo && (
                  <>
                    <button
                      onClick={() => { setEditandoId(c.id); setNomeEdicao(c.nome); }}
                      className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg"
                      title="Editar"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleExcluir(c)}
                      className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dica */}
      <div className="mt-6 p-5 bg-blue-50 border border-blue-200 rounded-2xl text-sm text-blue-800">
        <p className="font-bold mb-2">📋 Após criar um cargo:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Vá em <strong>Permissões</strong> (Gestão na sidebar) para definir as abas do cargo</li>
          <li>Vá em <strong>Funcionários</strong> e atribua o novo cargo ao funcionário</li>
        </ol>
      </div>
    </div>
  );
}
