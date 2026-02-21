import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { db, User, Caixa, Venda, Cliente, OrdemServico, Produto, ModeloImpressao, Config } from '@/database/db';

interface ErpContextType {
  // Auth
  currentUser: User | null;
  login: (email: string, senha: string) => boolean;
  logout: () => void;

  // Caixas
  caixas: Caixa[];
  caixaAtual: Caixa | null;
  criarCaixa: (nome: string, valorInicial: number) => void;
  registrarMovimentacao: (tipo: 'entrada' | 'sangria', valor: number, descricao: string) => void;
  fecharCaixa: () => void;
  atualizarCaixas: () => void;

  // Vendas
  vendas: Venda[];
  registrarVenda: (venda: Omit<Venda, 'id' | 'timestamp'>) => void;

  // Clientes
  clientes: Cliente[];
  adicionarCliente: (cliente: Omit<Cliente, 'id' | 'createdAt'>) => void;
  atualizarCliente: (id: string, cliente: Partial<Cliente>) => void;
  removerCliente: (id: string) => void;

  // Ordens de Serviço
  ordensServico: OrdemServico[];
  adicionarOS: (os: Omit<OrdemServico, 'id' | 'numero' | 'createdAt'>) => void;
  atualizarOS: (id: string, os: Partial<OrdemServico>) => void;
  removerOS: (id: string) => void;
  getOSEmAtraso: () => OrdemServico[];

  // Produtos
  produtos: Produto[];
  adicionarProduto: (produto: Omit<Produto, 'id' | 'createdAt'>) => void;
  atualizarProduto: (id: string, produto: Partial<Produto>) => void;
  removerProduto: (id: string) => void;
  atualizarEstoque: (produtoId: string, quantidade: number) => void;
  getProdutosEstoqueBaixo: () => Produto[];

  // Modelos de Impressão
  modelosImpressao: ModeloImpressao[];
  adicionarModelo: (modelo: Omit<ModeloImpressao, 'id' | 'createdAt'>) => void;
  atualizarModelo: (id: string, modelo: Partial<ModeloImpressao>) => void;
  removerModelo: (id: string) => void;

  // Funcionários
  funcionarios: User[];
  adicionarFuncionario: (user: Omit<User, 'id' | 'createdAt'>) => void;
  atualizarFuncionario: (id: string, user: Partial<User>) => void;
  removerFuncionario: (id: string) => void;

  // Config
  config: Config;
  atualizarConfig: (config: Partial<Config>) => void;
  resetarSistema: () => void;
}

const ErpContext = createContext<ErpContextType | undefined>(undefined);

export function ErpProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [caixas, setCaixas] = useState<Caixa[]>([]);
  const [caixaAtual, setCaixaAtual] = useState<Caixa | null>(null);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [ordensServico, setOrdensServico] = useState<OrdemServico[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [modelosImpressao, setModelosImpressao] = useState<ModeloImpressao[]>([]);
  const [funcionarios, setFuncionarios] = useState<User[]>([]);
  const [config, setConfig] = useState<Config>(db.getConfig());

  // Carregar dados ao iniciar
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setCaixas(db.getCaixas());
    setVendas(db.getVendas());
    setClientes(db.getClientes());
    setOrdensServico(db.getOrdensServico());
    setProdutos(db.getProdutos());
    setModelosImpressao(db.getModelosImpressao());
    setFuncionarios(db.getUsers());
    setConfig(db.getConfig());

    // Carregar caixa atual (último aberto)
    const caixasDB = db.getCaixas();
    const caixaAberto = caixasDB.find(c => c.status === 'aberto');
    setCaixaAtual(caixaAberto || null);
  };

  const login = (email: string, senha: string): boolean => {
    const users = db.getUsers();
    const user = users.find(u => u.email === email && u.senha === senha && u.status === 'ativo');
    if (user) {
      // Recarregar usuário do banco para garantir que tem as permissões mais recentes
      const freshUser = db.getUsers().find(u => u.id === user.id);
      if (freshUser) {
        setCurrentUser(freshUser);
      } else {
        setCurrentUser(user);
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // CAIXAS
  const criarCaixa = (nome: string, valorInicial: number) => {
    if (!currentUser) return;

    const novoCaixa: Caixa = {
      id: `caixa-${Date.now()}`,
      nome,
      funcionarioId: currentUser.id,
      funcionarioNome: currentUser.nome,
      valorInicial,
      totalVendas: 0,
      totalEntradas: 0,
      totalSangrias: 0,
      dataAbertura: new Date().toISOString(),
      status: 'aberto',
      movimentacoes: [],
    };

    const novasCaixas = [...caixas, novoCaixa];
    setCaixas(novasCaixas);
    setCaixaAtual(novoCaixa);
    db.saveCaixas(novasCaixas);
  };

  const registrarMovimentacao = (tipo: 'entrada' | 'sangria', valor: number, descricao: string) => {
    if (!caixaAtual) return;

    const movimentacao = {
      id: `mov-${Date.now()}`,
      tipo,
      valor,
      descricao,
      timestamp: new Date().toISOString(),
    };

    const caixaAtualizado = {
      ...caixaAtual,
      movimentacoes: [...caixaAtual.movimentacoes, movimentacao],
      totalEntradas: tipo === 'entrada' ? caixaAtual.totalEntradas + valor : caixaAtual.totalEntradas,
      totalSangrias: tipo === 'sangria' ? caixaAtual.totalSangrias + valor : caixaAtual.totalSangrias,
    };

    const novasCaixas = caixas.map(c => c.id === caixaAtual.id ? caixaAtualizado : c);
    setCaixas(novasCaixas);
    setCaixaAtual(caixaAtualizado);
    db.saveCaixas(novasCaixas);
  };

  const fecharCaixa = () => {
    if (!caixaAtual) return;

    const caixaFechado = {
      ...caixaAtual,
      status: 'fechado' as const,
      dataFechamento: new Date().toISOString(),
    };

    const novasCaixas = caixas.map(c => c.id === caixaAtual.id ? caixaFechado : c);
    setCaixas(novasCaixas);
    setCaixaAtual(null);
    db.saveCaixas(novasCaixas);
  };

  const atualizarCaixas = () => {
    setCaixas(db.getCaixas());
    const caixaAberto = db.getCaixas().find(c => c.status === 'aberto');
    setCaixaAtual(caixaAberto || null);
  };

  // VENDAS
  const registrarVenda = (venda: Omit<Venda, 'id' | 'timestamp'>) => {
    if (!caixaAtual) return;

    const novaVenda: Venda = {
      ...venda,
      id: `venda-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };

    // Adicionar venda
    const novasVendas = [...vendas, novaVenda];
    setVendas(novasVendas);
    db.saveVendas(novasVendas);

    // Atualizar caixa
    const movimentacao = {
      id: `mov-${Date.now()}`,
      tipo: 'venda' as const,
      valor: novaVenda.total,
      descricao: `Venda #${novaVenda.id}`,
      timestamp: new Date().toISOString(),
    };

    const caixaAtualizado = {
      ...caixaAtual,
      totalVendas: caixaAtual.totalVendas + novaVenda.total,
      movimentacoes: [...caixaAtual.movimentacoes, movimentacao],
    };

    const novasCaixas = caixas.map(c => c.id === caixaAtual.id ? caixaAtualizado : c);
    setCaixas(novasCaixas);
    setCaixaAtual(caixaAtualizado);
    db.saveCaixas(novasCaixas);

    // Atualizar estoque
    venda.items.forEach(item => {
      atualizarEstoque(item.produtoId, -item.quantidade);
    });
  };

  // CLIENTES
  const adicionarCliente = (cliente: Omit<Cliente, 'id' | 'createdAt'>) => {
    const novoCliente: Cliente = {
      ...cliente,
      id: `cliente-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const novosClientes = [...clientes, novoCliente];
    setClientes(novosClientes);
    db.saveClientes(novosClientes);
  };

  const atualizarCliente = (id: string, cliente: Partial<Cliente>) => {
    const novosClientes = clientes.map(c => c.id === id ? { ...c, ...cliente } : c);
    setClientes(novosClientes);
    db.saveClientes(novosClientes);
  };

  const removerCliente = (id: string) => {
    const novosClientes = clientes.filter(c => c.id !== id);
    setClientes(novosClientes);
    db.saveClientes(novosClientes);
  };

  // ORDENS DE SERVIÇO
  const adicionarOS = (os: Omit<OrdemServico, 'id' | 'numero' | 'createdAt'>) => {
    const novaOS: OrdemServico = {
      ...os,
      id: `os-${Date.now()}`,
      numero: ordensServico.length + 1,
      createdAt: new Date().toISOString(),
    };
    const novasOS = [...ordensServico, novaOS];
    setOrdensServico(novasOS);
    db.saveOrdensServico(novasOS);
  };

  const atualizarOS = (id: string, os: Partial<OrdemServico>) => {
    const novasOS = ordensServico.map(o => o.id === id ? { ...o, ...os } : o);
    setOrdensServico(novasOS);
    db.saveOrdensServico(novasOS);
  };

  const removerOS = (id: string) => {
    const novasOS = ordensServico.filter(o => o.id !== id);
    setOrdensServico(novasOS);
    db.saveOrdensServico(novasOS);
  };

  const getOSEmAtraso = (): OrdemServico[] => {
    const hoje = new Date();
    return ordensServico.filter(os => {
      if (!os.dataPrevista) return false;
      const dataPrevista = new Date(os.dataPrevista);
      return dataPrevista < hoje && os.status !== 'entregue' && os.status !== 'finalizado';
    });
  };

  // PRODUTOS
  const adicionarProduto = (produto: Omit<Produto, 'id' | 'createdAt'>) => {
    const novoProduto: Produto = {
      ...produto,
      id: `produto-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const novosProdutos = [...produtos, novoProduto];
    setProdutos(novosProdutos);
    db.saveProdutos(novosProdutos);
  };

  const atualizarProduto = (id: string, produto: Partial<Produto>) => {
    const novosProdutos = produtos.map(p => p.id === id ? { ...p, ...produto } : p);
    setProdutos(novosProdutos);
    db.saveProdutos(novosProdutos);
  };

  const removerProduto = (id: string) => {
    const novosProdutos = produtos.filter(p => p.id !== id);
    setProdutos(novosProdutos);
    db.saveProdutos(novosProdutos);
  };

  const atualizarEstoque = (produtoId: string, quantidade: number) => {
    const novosProdutos = produtos.map(p => 
      p.id === produtoId ? { ...p, estoque: p.estoque + quantidade } : p
    );
    setProdutos(novosProdutos);
    db.saveProdutos(novosProdutos);
  };

  const getProdutosEstoqueBaixo = (): Produto[] => {
    return produtos.filter(p => p.estoque <= p.estoqueMinimo);
  };

  // MODELOS DE IMPRESSÃO
  const adicionarModelo = (modelo: Omit<ModeloImpressao, 'id' | 'createdAt'>) => {
    const novoModelo: ModeloImpressao = {
      ...modelo,
      id: `modelo-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const novosModelos = [...modelosImpressao, novoModelo];
    setModelosImpressao(novosModelos);
    db.saveModelosImpressao(novosModelos);
  };

  const atualizarModelo = (id: string, modelo: Partial<ModeloImpressao>) => {
    const novosModelos = modelosImpressao.map(m => m.id === id ? { ...m, ...modelo } : m);
    setModelosImpressao(novosModelos);
    db.saveModelosImpressao(novosModelos);
  };

  const removerModelo = (id: string) => {
    const novosModelos = modelosImpressao.filter(m => m.id !== id);
    setModelosImpressao(novosModelos);
    db.saveModelosImpressao(novosModelos);
  };

  // FUNCIONÁRIOS
  const adicionarFuncionario = (user: Omit<User, 'id' | 'createdAt'>) => {
    const novoUser: User = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const novosUsers = [...funcionarios, novoUser];
    setFuncionarios(novosUsers);
    db.saveUsers(novosUsers);
  };

  const atualizarFuncionario = (id: string, user: Partial<User>) => {
    const novosUsers = funcionarios.map(u => u.id === id ? { ...u, ...user } : u);
    setFuncionarios(novosUsers);
    db.saveUsers(novosUsers);
    
    console.log('Funcionário atualizado:', id, user);
    console.log('sidebarPermissions salvas:', user.sidebarPermissions);
    
    // Se estiver atualizando o usuário logado, atualizar também o currentUser
    if (currentUser && currentUser.id === id) {
      const updatedCurrentUser = { ...currentUser, ...user };
      setCurrentUser(updatedCurrentUser);
      console.log('currentUser atualizado:', updatedCurrentUser);
    }
  };

  const removerFuncionario = (id: string) => {
    const novosUsers = funcionarios.filter(u => u.id !== id);
    setFuncionarios(novosUsers);
    db.saveUsers(novosUsers);
  };

  // CONFIG
  const atualizarConfig = (newConfig: Partial<Config>) => {
    const configAtualizada = { ...config, ...newConfig };
    setConfig(configAtualizada);
    db.saveConfig(configAtualizada);
  };

  const resetarSistema = () => {
    db.resetAll();
    loadData();
    setCurrentUser(null);
    setCaixaAtual(null);
  };

  return (
    <ErpContext.Provider
      value={{
        currentUser,
        login,
        logout,
        caixas,
        caixaAtual,
        criarCaixa,
        registrarMovimentacao,
        fecharCaixa,
        atualizarCaixas,
        vendas,
        registrarVenda,
        clientes,
        adicionarCliente,
        atualizarCliente,
        removerCliente,
        ordensServico,
        adicionarOS,
        atualizarOS,
        removerOS,
        getOSEmAtraso,
        produtos,
        adicionarProduto,
        atualizarProduto,
        removerProduto,
        atualizarEstoque,
        getProdutosEstoqueBaixo,
        modelosImpressao,
        adicionarModelo,
        atualizarModelo,
        removerModelo,
        funcionarios,
        adicionarFuncionario,
        atualizarFuncionario,
        removerFuncionario,
        config,
        atualizarConfig,
        resetarSistema,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const context = useContext(ErpContext);
  if (!context) {
    throw new Error('useErp must be used within ErpProvider');
  }
  return context;
}
