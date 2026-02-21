import { useErp } from '@/contexts/ErpContext';
import { DollarSign, ShoppingCart, Users, Wrench, Package, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function Dashboard() {
  const { 
    caixaAtual, 
    vendas, 
    clientes, 
    ordensServico,
    getOSEmAtraso,
    getProdutosEstoqueBaixo
  } = useErp();

  const vendasHoje = vendas.filter(v => {
    const dataVenda = new Date(v.timestamp);
    const hoje = new Date();
    return dataVenda.toDateString() === hoje.toDateString();
  });

  const totalVendasHoje = vendasHoje.reduce((acc, v) => acc + v.total, 0);
  const osEmAtraso = getOSEmAtraso();
  const produtosEstoqueBaixo = getProdutosEstoqueBaixo();

  const cards = [
    {
      title: 'Caixa Atual',
      value: caixaAtual ? `R$ ${(caixaAtual.valorInicial + caixaAtual.totalVendas + caixaAtual.totalEntradas - caixaAtual.totalSangrias).toFixed(2)}` : 'Nenhum caixa aberto',
      icon: DollarSign,
      color: 'from-green-500 to-emerald-600',
      status: caixaAtual ? 'Aberto' : 'Fechado'
    },
    {
      title: 'Vendas Hoje',
      value: `R$ ${totalVendasHoje.toFixed(2)}`,
      icon: ShoppingCart,
      color: 'from-blue-500 to-cyan-600',
      status: `${vendasHoje.length} vendas`
    },
    {
      title: 'Clientes',
      value: clientes.length.toString(),
      icon: Users,
      color: 'from-purple-500 to-pink-600',
      status: 'Total cadastrado'
    },
    {
      title: 'Ordens de Serviço',
      value: ordensServico.length.toString(),
      icon: Wrench,
      color: 'from-orange-500 to-red-600',
      status: `${osEmAtraso.length} em atraso`
    },
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-1">
          {format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className={`bg-gradient-to-br ${card.color} p-6`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm font-medium">{card.title}</p>
                    <p className="text-white text-2xl font-bold mt-2">{card.value}</p>
                  </div>
                  <Icon className="w-12 h-12 text-white/30" />
                </div>
              </div>
              <div className="px-6 py-3 bg-slate-50">
                <p className="text-xs text-slate-600">{card.status}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OS em Atraso */}
        {osEmAtraso.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Ordens em Atraso</h2>
                <p className="text-sm text-slate-600">{osEmAtraso.length} OS com prazo vencido</p>
              </div>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {osEmAtraso.map(os => (
                <div key={os.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">OS #{os.numero}</p>
                    <p className="text-sm text-slate-600">{os.clienteNome}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Prevista para:</p>
                    <p className="text-sm font-medium text-red-600">
                      {os.dataPrevista && format(new Date(os.dataPrevista), 'dd/MM/yyyy')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Estoque Baixo */}
        {produtosEstoqueBaixo.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Estoque Baixo</h2>
                <p className="text-sm text-slate-600">{produtosEstoqueBaixo.length} produtos abaixo do mínimo</p>
              </div>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {produtosEstoqueBaixo.map(produto => (
                <div key={produto.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-900">{produto.nome}</p>
                    <p className="text-sm text-slate-600">Mínimo: {produto.estoqueMinimo}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Atual:</p>
                    <p className="text-sm font-bold text-orange-600">{produto.estoque}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Últimas Vendas */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Últimas Vendas</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">ID</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Cliente</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Funcionário</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">Data</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600">Total</th>
              </tr>
            </thead>
            <tbody>
              {vendas.slice(-10).reverse().map(venda => (
                <tr key={venda.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-sm text-slate-900">{venda.id}</td>
                  <td className="py-3 px-4 text-sm text-slate-900">{venda.clienteNome || 'Venda Livre'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{venda.funcionarioNome}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">
                    {format(new Date(venda.timestamp), 'dd/MM/yyyy HH:mm')}
                  </td>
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
