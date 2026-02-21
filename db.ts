// Sistema de persistência usando localStorage (simula Electron IPC)

export interface User {
  id: string;
  nome: string;
  email: string;
  senha: string;
  cargo: 'DEV' | 'ADMIN' | 'MANAGER' | 'SALESPERSON' | 'TECHNICIAN';
  foto?: string;
  dataAdmissao: string;
  status: 'ativo' | 'inativo' | 'ferias';
  createdAt: string;
  sidebarPermissions?: string[]; // IDs das abas que o usuário pode acessar
}

export interface Caixa {
  id: string;
  nome: string;
  funcionarioId: string;
  funcionarioNome: string;
  valorInicial: number;
  totalVendas: number;
  totalEntradas: number;
  totalSangrias: number;
  dataAbertura: string;
  dataFechamento?: string;
  status: 'aberto' | 'fechado';
  movimentacoes: Movimentacao[];
}

export interface Movimentacao {
  id: string;
  tipo: 'venda' | 'entrada' | 'sangria';
  valor: number;
  descricao: string;
  timestamp: string;
}

export interface Venda {
  id: string;
  caixaId: string;
  clienteId?: string;
  clienteNome?: string;
  items: VendaItem[];
  subtotal: number;
  desconto: number;
  total: number;
  tipoPagamento: string;
  funcionarioId: string;
  funcionarioNome: string;
  timestamp: string;
  osId?: string;
}

export interface VendaItem {
  produtoId: string;
  produtoNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface Cliente {
  id: string;
  nome: string;
  cpfCnpj?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  observacoes?: string;
  createdAt: string;
}

export interface OrdemServico {
  id: string;
  numero: number;
  clienteId: string;
  clienteNome: string;
  equipamento: string;
  marca?: string;
  modelo?: string;
  numeroSerie?: string;
  defeito: string;
  observacoes?: string;
  laudoTecnico?: string;
  status: 'recebido' | 'aguardando_autorizacao' | 'autorizado' | 'em_andamento' | 'concluido' | 'entregue' | 'finalizado' | 'em_atraso' | 'garantia' | 'cancelado';
  tecnicoId?: string;
  tecnicoNome?: string;
  dataRecebimento: string;
  dataPrevista?: string;
  dataEntrega?: string;
  valorOrcado?: number;
  valorFinal?: number;
  vendaId?: string;
  createdAt: string;
}

export interface Produto {
  id: string;
  nome: string;
  descricao?: string;
  precoCusto: number;
  precoVenda: number;
  estoque: number;
  estoqueMinimo: number;
  foto?: string;
  categoria?: string;
  codigoBarras?: string;
  createdAt: string;
}

export interface ModeloImpressao {
  id: string;
  nome: string;
  tipo: 'a4' | 'bobina_80mm' | 'bobina_58mm';
  conteudo: string;
  createdAt: string;
}

export interface Config {
  empresa: {
    nome: string;
    logo?: string;
  };
  projeto: {
    nome: string;
    desenvolvedor: string;
  };
  sidebarItems: SidebarItem[];
}

export interface SidebarItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  isVisible: boolean;
  allowedRoles: string[];
}

// Banco de dados em memória
class Database {
  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Users
  getUsers(): User[] {
    return this.getItem<User[]>('users', this.getDefaultUsers());
  }

  saveUsers(users: User[]): void {
    this.setItem('users', users);
  }

  // Caixas
  getCaixas(): Caixa[] {
    return this.getItem<Caixa[]>('caixas', []);
  }

  saveCaixas(caixas: Caixa[]): void {
    this.setItem('caixas', caixas);
  }

  // Vendas
  getVendas(): Venda[] {
    return this.getItem<Venda[]>('vendas', []);
  }

  saveVendas(vendas: Venda[]): void {
    this.setItem('vendas', vendas);
  }

  // Clientes
  getClientes(): Cliente[] {
    return this.getItem<Cliente[]>('clientes', []);
  }

  saveClientes(clientes: Cliente[]): void {
    this.setItem('clientes', clientes);
  }

  // Ordens de Serviço
  getOrdensServico(): OrdemServico[] {
    return this.getItem<OrdemServico[]>('ordensServico', []);
  }

  saveOrdensServico(ordensServico: OrdemServico[]): void {
    this.setItem('ordensServico', ordensServico);
  }

  // Produtos
  getProdutos(): Produto[] {
    return this.getItem<Produto[]>('produtos', []);
  }

  saveProdutos(produtos: Produto[]): void {
    this.setItem('produtos', produtos);
  }

  // Modelos de Impressão
  getModelosImpressao(): ModeloImpressao[] {
    return this.getItem<ModeloImpressao[]>('modelosImpressao', []);
  }

  saveModelosImpressao(modelos: ModeloImpressao[]): void {
    this.setItem('modelosImpressao', modelos);
  }

  // Config
  getConfig(): Config {
    return this.getItem<Config>('config', this.getDefaultConfig());
  }

  saveConfig(config: Config): void {
    this.setItem('config', config);
  }

  // Reset total
  resetAll(): void {
    localStorage.clear();
    // Recriar apenas dados essenciais
    this.saveUsers(this.getDefaultUsers());
    this.saveConfig(this.getDefaultConfig());
  }

  private getDefaultUsers(): User[] {
    return [
      {
        id: 'dev-1',
        nome: 'Denis (DEV)',
        email: 'dev@hiautomacoes.com',
        senha: 'dev123',
        cargo: 'DEV',
        dataAdmissao: new Date().toISOString(),
        status: 'ativo',
        createdAt: new Date().toISOString(),
        sidebarPermissions: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      },
      {
        id: 'admin-1',
        nome: 'Administrador',
        email: 'admin@hiautomacoes.com',
        senha: 'admin123',
        cargo: 'ADMIN',
        dataAdmissao: new Date().toISOString(),
        status: 'ativo',
        createdAt: new Date().toISOString(),
        sidebarPermissions: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
      },
    ];
  }

  private getDefaultConfig(): Config {
    return {
      empresa: {
        nome: 'HI Automações',
      },
      projeto: {
        nome: 'HI Automações',
        desenvolvedor: 'Denis',
      },
      sidebarItems: [
        { id: '1', label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER', 'SALESPERSON', 'TECHNICIAN'] },
        { id: '2', label: 'PDV', path: '/pdv', icon: 'ShoppingCart', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER', 'SALESPERSON'] },
        { id: '3', label: 'Caixa', path: '/caixa', icon: 'DollarSign', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER', 'SALESPERSON'] },
        { id: '4', label: 'Clientes', path: '/clientes', icon: 'Users', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER', 'SALESPERSON', 'TECHNICIAN'] },
        { id: '5', label: 'Ordens de Serviço', path: '/os', icon: 'Wrench', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER', 'TECHNICIAN'] },
        { id: '6', label: 'Produtos', path: '/produtos', icon: 'Package', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER'] },
        { id: '7', label: 'Central de Impressão', path: '/impressao', icon: 'Printer', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER'] },
        { id: '8', label: 'Funcionários', path: '/funcionarios', icon: 'UserCog', isVisible: true, allowedRoles: ['DEV', 'ADMIN', 'MANAGER'] },
        { id: '9', label: 'Administração', path: '/administracao', icon: 'BarChart3', isVisible: true, allowedRoles: ['DEV', 'ADMIN'] },
        { id: '10', label: 'Configuração', path: '/configuracao', icon: 'Settings', isVisible: true, allowedRoles: ['DEV', 'ADMIN'] },
      ],
    };
  }
}

export const db = new Database();
