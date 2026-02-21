import { useState } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Plus, TrendingDown, Lock } from 'lucide-react';
import { format } from 'date-fns';

export function Caixa() {
  const { caixaAtual, caixas, criarCaixa, registrarMovimentacao, fecharCaixa, currentUser, funcionarios } = useErp();
  const [mostrarNovo, setMostrarNovo] = useState(false);
  const [nome, setNome] = useState('');
  const [valorInicial, setValorInicial] = useState(0);
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState('');
  const [mostrarMovimentacao, setMostrarMovimentacao] = useState(false);
  const [tipoMovimentacao, setTipoMovimentacao] = useState<'entrada' | 'sangria'>('entrada');
  const [valorMovimentacao, setValorMovimentacao] = useState(0);
  const [descricaoMovimentacao, setDescricaoMovimentacao] = useState('');

  const handleCriarCaixa = () => {
    if (!nome || valorInicial < 0) return;
    
    // Se for MANAGER/SALESPERSON/TECHNICIAN, usar o funcionário selecionado
    // Se for ADMIN/DEV, pode selecionar qualquer funcionário ou usar o padrão
    const funcionarioId = funcionarioSelecionado || currentUser?.id;
    const funcionarioNome = funcionarios.find(f => f.id === funcionarioId)?.nome || currentUser?.nome || 'Desconhecido';
    
    criarCaixa(nome, valorInicial);
    
    // Atualizar o caixa com o funcionário selecionado
    const ultimoCaixa = caixas[caixas.length - 1];
    if (ultimoCaixa) {
      const caixasDB = JSON.parse(localStorage.getItem('caixas') || '[]');
      const indexCaixa = caixasDB.findIndex((c: any) => c.id === ultimoCaixa.id);
      if (indexCaixa >= 0) {
        caixasDB[indexCaixa].funcionarioId = funcionarioId;
        caixasDB[indexCaixa].funcionarioNome = funcionarioNome;
        localStorage.setItem('caixas', JSON.stringify(caixasDB));
      }
    }
    
    setNome('');
    setValorInicial(0);
    setFuncionarioSelecionado('');
    setMostrarNovo(false);
  };

  const handleMovimentacao = () => {
    if (!descricaoMovimentacao || valorMovimentacao <= 0) return;
    registrarMovimentacao(tipoMovimentacao, valorMovimentacao, descricaoMovimentacao);
    setValorMovimentacao(0);
    setDescricaoMovimentacao('');
    setMostrarMovimentacao(false);
  };

  const caixasVisiveis = currentUser?.cargo === 'MANAGER' || currentUser?.cargo === 'ADMIN' || currentUser?.cargo === 'DEV'
    ? caixas
    : caixas.filter(c => c.funcionarioId === currentUser?.id);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Caixa</h1>
        <button
          onClick={() => setMostrarNovo(true)}
          disabled={!!caixaAtual}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Abrir Novo Caixa
        </button>
      </div>

      {/* Caixa Atual */}
      {caixaAtual && (
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-2xl p-8 text-white mb-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold mb-2">{caixaAtual.nome}</h2>
              <p className="text-green-100">Funcionário: {caixaAtual.funcionarioNome}</p>
              <p className="text-green-100 text-sm">
                Aberto em: {format(new Date(caixaAtual.dataAbertura), 'dd/MM/yyyy HH:mm')}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-green-100">Saldo Atual</p>
              <p className="text-4xl font-bold">
                R$ {(caixaAtual.valorInicial + caixaAtual.totalVendas + caixaAtual.totalEntradas - caixaAtual.totalSangrias).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="bg-white/20 backdrop-blur rounded-lg p-4">
              <p className="text-sm text-green-100">Inicial</p>
              <p className="text-xl font-bold">R$ {caixaAtual.valorInicial.toFixed(2)}</p>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-lg p-4">
              <p className="text-sm text-green-100">Vendas</p>
              <p className="text-xl font-bold">R$ {caixaAtual.totalVendas.toFixed(2)}</p>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-lg p-4">
              <p className="text-sm text-green-100">Entradas</p>
              <p className="text-xl font-bold">R$ {caixaAtual.totalEntradas.toFixed(2)}</p>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-lg p-4">
              <p className="text-sm text-green-100">Sangrias</p>
              <p className="text-xl font-bold">R$ {caixaAtual.totalSangrias.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              onClick={() => { setTipoMovimentacao('entrada'); setMostrarMovimentacao(true); }}
              className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Entrada
            </button>
            <button
              onClick={() => { setTipoMovimentacao('sangria'); setMostrarMovimentacao(true); }}
              className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
            >
              <TrendingDown className="w-5 h-5" />
              Sangria
            </button>
            <button
              onClick={() => {
                if (confirm('Deseja realmente fechar este caixa?')) {
                  fecharCaixa();
                }
              }}
              className="flex-1 bg-red-500/80 hover:bg-red-600/80 backdrop-blur font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
            >
              <Lock className="w-5 h-5" />
              Fechar Caixa
            </button>
          </div>
        </div>
      )}

      {/* Lista de Caixas */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Histórico de Caixas</h2>
        <div className="space-y-3">
          {caixasVisiveis.map(caixa => (
            <div key={caixa.id} className={`p-4 rounded-lg ${caixa.status === 'aberto' ? 'bg-green-50 border border-green-200' : 'bg-slate-50'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">{caixa.nome}</h3>
                  <p className="text-sm text-slate-600">{caixa.funcionarioNome}</p>
                  <p className="text-xs text-slate-500">
                    {format(new Date(caixa.dataAbertura), 'dd/MM/yyyy HH:mm')}
                    {caixa.dataFechamento && ` - ${format(new Date(caixa.dataFechamento), 'dd/MM/yyyy HH:mm')}`}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    caixa.status === 'aberto' ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {caixa.status === 'aberto' ? 'Aberto' : 'Fechado'}
                  </span>
                  <p className="text-xl font-bold text-slate-900 mt-2">
                    R$ {(caixa.valorInicial + caixa.totalVendas + caixa.totalEntradas - caixa.totalSangrias).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Novo Caixa */}
      {mostrarNovo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Abrir Novo Caixa</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Nome do Caixa</label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Caixa Principal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Valor Inicial</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={valorInicial}
                  onChange={(e) => setValorInicial(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Funcionário Responsável</label>
                <select
                  value={funcionarioSelecionado}
                  onChange={(e) => setFuncionarioSelecionado(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">
                    {currentUser?.nome} (Você)
                  </option>
                  {funcionarios
                    .filter(f => f.status === 'ativo' && f.id !== currentUser?.id)
                    .map(funcionario => (
                      <option key={funcionario.id} value={funcionario.id}>
                        {funcionario.nome} ({funcionario.cargo})
                      </option>
                    ))
                  }
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setMostrarNovo(false);
                    setFuncionarioSelecionado('');
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCriarCaixa}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
                >
                  Abrir Caixa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Movimentação */}
      {mostrarMovimentacao && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              {tipoMovimentacao === 'entrada' ? 'Registrar Entrada' : 'Registrar Sangria'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Valor</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={valorMovimentacao}
                  onChange={(e) => setValorMovimentacao(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Descrição</label>
                <textarea
                  value={descricaoMovimentacao}
                  onChange={(e) => setDescricaoMovimentacao(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Motivo da movimentação..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setMostrarMovimentacao(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleMovimentacao}
                  className={`flex-1 px-4 py-2 text-white font-semibold rounded-lg ${
                    tipoMovimentacao === 'entrada' 
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
