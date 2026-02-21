import { useState, useEffect, useRef } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Plus, Trash2, Check, AlertCircle } from 'lucide-react';

export function PDV() {
  const { caixaAtual, produtos, registrarVenda, currentUser, clientes } = useErp();
  const [carrinho, setCarrinho] = useState<Array<{ produtoId: string; produtoNome: string; quantidade: number; precoUnitario: number }>>([]);
  const [busca, setBusca] = useState('');
  const [produtoSelecionado, setProdutoSelecionado] = useState<string>('');
  const [quantidade, setQuantidade] = useState(1);
  const [desconto, setDesconto] = useState(0);
  const [clienteId, setClienteId] = useState('');
  const [tipoPagamento, setTipoPagamento] = useState('dinheiro');
  const [enterCount, setEnterCount] = useState(0);
  const [modoVendaLivre, setModoVendaLivre] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Atualiza produto selecionado quando a busca muda
  useEffect(() => {
    const filtrados = produtos.filter(p => 
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      p.codigoBarras?.includes(busca)
    );
    if (busca && filtrados.length > 0 && !produtoSelecionado) {
      setProdutoSelecionado(filtrados[0].id);
    }
  }, [busca, produtos, produtoSelecionado]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      if (produtoSelecionado) {
        adicionarAoCarrinho();
        
        if (enterCount >= 1 || modoVendaLivre) {
          // Segundo Enter ou modo venda livre - finaliza venda
          setModoVendaLivre(false);
          setEnterCount(0);
          setTimeout(() => finalizarVenda(), 100);
        } else {
          // Primeiro Enter - prepara para venda livre
          setModoVendaLivre(true);
          setEnterCount(enterCount + 1);
        }
      }
    } else if (e.key === 'F2') {
      e.preventDefault();
      finalizarVenda();
    } else if (e.key === '-') {
      e.preventDefault();
      if (carrinho.length > 0) {
        removerUltimo();
      }
    }
  };

  const adicionarAoCarrinho = () => {
    if (!produtoSelecionado || quantidade <= 0) return;
    
    const produto = produtos.find(p => p.id === produtoSelecionado);
    if (!produto) return;

    const itemExistente = carrinho.find(i => i.produtoId === produtoSelecionado);
    
    if (itemExistente) {
      setCarrinho(carrinho.map(i => 
        i.produtoId === produtoSelecionado 
          ? { ...i, quantidade: i.quantidade + quantidade }
          : i
      ));
    } else {
      setCarrinho([...carrinho, {
        produtoId: produto.id,
        produtoNome: produto.nome,
        quantidade,
        precoUnitario: produto.precoVenda,
      }]);
    }

    setProdutoSelecionado('');
    setQuantidade(1);
    setBusca('');
    // Não reseta enterCount e modoVendaLivre aqui para permitir venda livre
  };

  const removerUltimo = () => {
    if (carrinho.length === 0) return;
    const ultimo = carrinho[carrinho.length - 1];
    if (ultimo.quantidade > 1) {
      setCarrinho(carrinho.map((i, idx) => 
        idx === carrinho.length - 1 
          ? { ...i, quantidade: i.quantidade - 1 }
          : i
      ));
    } else {
      setCarrinho(carrinho.slice(0, -1));
    }
  };

  const removerItem = (produtoId: string) => {
    setCarrinho(carrinho.filter(i => i.produtoId !== produtoId));
  };

  const finalizarVenda = () => {
    if (!caixaAtual || carrinho.length === 0 || !currentUser) return;

    const subtotal = carrinho.reduce((acc, i) => acc + (i.quantidade * i.precoUnitario), 0);
    const total = subtotal - desconto;

    const cliente = clientes.find(c => c.id === clienteId);

    registrarVenda({
      caixaId: caixaAtual.id,
      clienteId: clienteId || undefined,
      clienteNome: cliente?.nome,
      items: carrinho.map(i => ({
        produtoId: i.produtoId,
        produtoNome: i.produtoNome,
        quantidade: i.quantidade,
        precoUnitario: i.precoUnitario,
        subtotal: i.quantidade * i.precoUnitario,
      })),
      subtotal,
      desconto,
      total,
      tipoPagamento,
      funcionarioId: currentUser.id,
      funcionarioNome: currentUser.nome,
    });

    setCarrinho([]);
    setDesconto(0);
    setClienteId('');
    setEnterCount(0);
    setModoVendaLivre(false);
    alert('Venda finalizada com sucesso!');
  };

  if (!caixaAtual) {
    return (
      <div className="p-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 flex items-center gap-4">
          <AlertCircle className="w-8 h-8 text-yellow-600" />
          <div>
            <h2 className="text-lg font-bold text-yellow-900">Caixa Fechado</h2>
            <p className="text-yellow-700">Abra um caixa para utilizar o PDV</p>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = carrinho.reduce((acc, i) => acc + (i.quantidade * i.precoUnitario), 0);
  const total = subtotal - desconto;

  const produtosFiltrados = produtos.filter(p => 
    p.nome.toLowerCase().includes(busca.toLowerCase()) ||
    p.codigoBarras?.includes(busca)
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">PDV - Ponto de Venda</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Seleção de Produto */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Adicionar Produto {modoVendaLivre && <span className="text-sm text-blue-600">(Venda Livre - Enter para finalizar)</span>}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Buscar Produto</label>
                <input
                  ref={inputRef}
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Nome ou código de barras..."
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Produto</label>
                  <select
                    value={produtoSelecionado}
                    onChange={(e) => setProdutoSelecionado(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione</option>
                    {produtosFiltrados.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.nome} - R$ {p.precoVenda.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Quantidade</label>
                  <input
                    type="number"
                    min="1"
                    value={quantidade}
                    onChange={(e) => setQuantidade(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                onClick={adicionarAoCarrinho}
                disabled={!produtoSelecionado}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Adicionar (Enter)
              </button>
            </div>
          </div>

          {/* Carrinho */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Carrinho</h2>
              <span className="text-sm text-slate-600">{carrinho.length} itens</span>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {carrinho.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-slate-900">{item.produtoNome}</p>
                    <p className="text-sm text-slate-600">
                      {item.quantidade}x R$ {item.precoUnitario.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-900">
                      R$ {(item.quantidade * item.precoUnitario).toFixed(2)}
                    </span>
                    <button
                      onClick={() => removerItem(item.produtoId)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Finalização */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Finalizar Venda</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Cliente (Opcional)</label>
                <select
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Venda Livre</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Pagamento</label>
                <select
                  value={tipoPagamento}
                  onChange={(e) => setTipoPagamento(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="dinheiro">Dinheiro</option>
                  <option value="debito">Débito</option>
                  <option value="credito">Crédito</option>
                  <option value="pix">PIX</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Desconto (R$)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={desconto}
                  onChange={(e) => setDesconto(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Desconto:</span>
                  <span>- R$ {desconto.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-slate-900">
                  <span>Total:</span>
                  <span className="text-green-600">R$ {total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={finalizarVenda}
                disabled={carrinho.length === 0}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-lg flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Finalizar (F2)
              </button>

              <p className="text-xs text-slate-500 text-center">
                {modoVendaLivre ? (
                  <span className="text-blue-600 font-semibold">🔄 Venda Livre: Enter finaliza | F2 finaliza | - remove</span>
                ) : (
                  <>Enter: Adicionar | 2x Enter: Finaliza | F2: Finalizar | - : Remove último</>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
