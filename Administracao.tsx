import { useState } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { BarChart3, DollarSign, TrendingUp, AlertTriangle, Package, FileText } from 'lucide-react';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type PeriodoFiltro = 'diario' | 'semanal' | 'mensal' | 'anual' | 'personalizado';

export function Administracao() {
  const { 
    caixas, 
    vendas, 
    ordensServico,
    currentUser,
    getProdutosEstoqueBaixo,
    getOSEmAtraso
  } = useErp();

  const [periodo, setPeriodo] = useState<PeriodoFiltro>('diario');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [funcionarioFiltro, setFuncionarioFiltro] = useState('');

  // Apenas ADMIN e DEV podem acessar
  if (currentUser?.cargo !== 'ADMIN' && currentUser?.cargo !== 'DEV') {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-900">Acesso Negado</h2>
          <p className="text-red-700">Você não tem permissão para acessar esta página.</p>
        </div>
      </div>
    );
  }

  // Função para filtrar por período
  const filtrarPorPeriodo = (data: Date) => {
    const hoje = new Date();
    
    switch (periodo) {
      case 'diario':
        return data >= startOfDay(hoje) && data <= endOfDay(hoje);
      case 'semanal':
        return data >= startOfWeek(hoje) && data <= endOfWeek(hoje);
      case 'mensal':
        return data >= startOfMonth(hoje) && data <= endOfMonth(hoje);
      case 'anual':
        return data >= startOfYear(hoje) && data <= endOfYear(hoje);
      case 'personalizado':
        if (!dataInicio || !dataFim) return true;
        return data >= new Date(dataInicio) && data <= new Date(dataFim);
      default:
        return true;
    }
  };

  // Caixas Fechados no Período
  const caixasFechados = caixas.filter(c => {
    if (c.status !== 'fechado' || !c.dataFechamento) return false;
    const dataFechamento = new Date(c.dataFechamento);
    return filtrarPorPeriodo(dataFechamento);
  });

  // Vendas no Período
  const vendasPeriodo = vendas.filter(v => {
    const dataVenda = new Date(v.timestamp);
    const passaPeriodo = filtrarPorPeriodo(dataVenda);
    const passaFuncionario = funcionarioFiltro ? v.funcionarioId === funcionarioFiltro : true;
    return passaPeriodo && passaFuncionario;
  });

  // OS Finalizadas no Período
  const osFinalizadas = ordensServico.filter(os => {
    if (!os.dataEntrega) return false;
    const dataEntrega = new Date(os.dataEntrega);
    return filtrarPorPeriodo(dataEntrega) && (os.status === 'finalizado' || os.status === 'entregue');
  });

  // Cálculos
  const totalVendido = vendasPeriodo.reduce((acc, v) => acc + v.total, 0);
  const totalCaixas = caixasFechados.reduce((acc, c) => 
    acc + c.valorInicial + c.totalVendas + c.totalEntradas - c.totalSangrias, 0
  );
  const produtosEstoqueBaixo = getProdutosEstoqueBaixo();
  const osEmAtraso = getOSEmAtraso();

  // Funcionários únicos para filtro
  const funcionariosUnicos = Array.from(new Set(vendas.map(v => v.funcionarioId)))
    .map(id => vendas.find(v => v.funcionarioId === id))
    .filter(Boolean);

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-8 h-8 text-blue-600" />
        <h1 className="text-3xl font-bold text-slate-900">Administração</h1>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Filtros</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Período</label>
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value as PeriodoFiltro)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="diario">Diário</option>
              <option value="semanal">Semanal</option>
              <option value="mensal">Mensal</option>
              <option value="anual">Anual</option>
              <option value="personalizado">Personalizado</option>
            </select>
          </div>

          {periodo === 'personalizado' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Data Início</label>
                <input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Data Fim</label>
                <input
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Funcionário</label>
            <select
              value={funcionarioFiltro}
              onChange={(e) => setFuncionarioFiltro(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              {funcionariosUnicos.map(func => func && (
                <option key={func.funcionarioId} value={func.funcionarioId}>
                  {func.funcionarioNome}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <DollarSign className="w-8 h-8" />
            <p className="text-sm opacity-90">Total Vendido</p>
          </div>
          <p className="text-3xl font-bold">R$ {totalVendido.toFixed(2)}</p>
          <p className="text-sm opacity-90 mt-1">{vendasPeriodo.length} vendas</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8" />
            <p className="text-sm opacity-90">Caixas Fechados</p>
          </div>
          <p className="text-3xl font-bold">R$ {totalCaixas.toFixed(2)}</p>
          <p className="text-sm opacity-90 mt-1">{caixasFechados.length} caixas</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <AlertTriangle className="w-8 h-8" />
            <p className="text-sm opacity-90">Alertas</p>
          </div>
          <p className="text-3xl font-bold">{osEmAtraso.length + produtosEstoqueBaixo.length}</p>
          <p className="text-sm opacity-90 mt-1">OS em atraso + Estoque baixo</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <FileText className="w-8 h-8" />
            <p className="text-sm opacity-90">OS Finalizadas</p>
          </div>
          <p className="text-3xl font-bold">{osFinalizadas.length}</p>
          <p className="text-sm opacity-90 mt-1">No período</p>
        </div>
      </div>

      {/* Caixas Fechados */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Caixas Fechados no Período</h2>
        <div className="space-y-3">
          {caixasFechados.length === 0 ? (
            <p className="text-slate-600 text-center py-4">Nenhum caixa fechado no período</p>
          ) : (
            caixasFechados.map(caixa => {
              const saldoFinal = caixa.valorInicial + caixa.totalVendas + caixa.totalEntradas - caixa.totalSangrias;
              return (
                <div key={caixa.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div>
                    <h3 className="font-bold text-slate-900">{caixa.nome}</h3>
                    <p className="text-sm text-slate-600">{caixa.funcionarioNome}</p>
                    <p className="text-xs text-slate-500">
                      Fechado em: {caixa.dataFechamento && format(new Date(caixa.dataFechamento), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">R$ {saldoFinal.toFixed(2)}</p>
                    <div className="text-xs text-slate-500 space-y-1 mt-2">
                      <p>Inicial: R$ {caixa.valorInicial.toFixed(2)}</p>
                      <p>Vendas: R$ {caixa.totalVendas.toFixed(2)}</p>
                      <p>Entradas: R$ {caixa.totalEntradas.toFixed(2)}</p>
                      <p>Sangrias: R$ {caixa.totalSangrias.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Grid de Alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OS em Atraso */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Ordens em Atraso</h2>
              <p className="text-sm text-slate-600">{osEmAtraso.length} pendentes</p>
            </div>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {osEmAtraso.length === 0 ? (
              <p className="text-slate-600 text-center py-4">Nenhuma OS em atraso</p>
            ) : (
              osEmAtraso.map(os => (
                <div key={os.id} className="p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">OS #{os.numero} - {os.clienteNome}</p>
                      <p className="text-sm text-slate-600">{os.equipamento}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Prevista para:</p>
                      <p className="text-sm font-medium text-red-600">
                        {os.dataPrevista && format(new Date(os.dataPrevista), 'dd/MM/yyyy')}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Estoque Baixo */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Estoque Baixo</h2>
              <p className="text-sm text-slate-600">{produtosEstoqueBaixo.length} produtos</p>
            </div>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {produtosEstoqueBaixo.length === 0 ? (
              <p className="text-slate-600 text-center py-4">Todos os estoques normalizados</p>
            ) : (
              produtosEstoqueBaixo.map(produto => (
                <div key={produto.id} className="p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{produto.nome}</p>
                      <p className="text-sm text-slate-600">Mínimo: {produto.estoqueMinimo}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Estoque atual:</p>
                      <p className="text-lg font-bold text-orange-600">{produto.estoque}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Vendas do Período */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Vendas do Período ({vendasPeriodo.length} vendas)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Data</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Funcionário</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Cliente</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Pagamento</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600">Total</th>
              </tr>
            </thead>
            <tbody>
              {vendasPeriodo.slice(-50).reverse().map(venda => (
                <tr key={venda.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-sm text-slate-900">
                    {format(new Date(venda.timestamp), 'dd/MM/yyyy HH:mm')}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600">{venda.funcionarioNome}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{venda.clienteNome || 'Venda Livre'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600 capitalize">{venda.tipoPagamento}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-green-600 text-right">
                    R$ {venda.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
