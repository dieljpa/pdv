export interface AppConfig {
  app: {
    name: string;
    version: string;
  };
  mode: 'server' | 'client' | null;
  mode_locked: boolean;
  terminal: {
    id: string;
    name: string;
  };
  server: {
    port: number;
    host: string;
  };
  client?: {
    serverUrl: string;
    autoSync: boolean;
  };
}

export class ConfigService {
  private static instance: ConfigService;
  private config: AppConfig | null = null;

  private constructor() {}

  static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  async loadConfig(): Promise<AppConfig> {
    try {
      if (window.electronAPI) {
        this.config = await window.electronAPI.configGet();
      } else {
        const stored = localStorage.getItem('erp_config');
        this.config = stored ? JSON.parse(stored) : this.getDefaultConfig();
      }
      return this.config as AppConfig;
    } catch (error) {
      console.error('Erro ao carregar config:', error);
      return this.getDefaultConfig();
    }
  }

  async saveConfig(config: AppConfig): Promise<boolean> {
    try {
      this.config = config;
      
      if (window.electronAPI) {
        const result = await window.electronAPI.configSet(config);
        return result.success;
      } else {
        localStorage.setItem('erp_config', JSON.stringify(config));
        return true;
      }
    } catch (error) {
      console.error('Erro ao salvar config:', error);
      return false;
    }
  }

  async setMode(mode: 'server' | 'client'): Promise<boolean> {
    const config = await this.loadConfig();
    
    if (config.mode_locked && config.mode !== mode) {
      console.error('Modo já está bloqueado');
      return false;
    }

    config.mode = mode;
    config.mode_locked = true;

    if (!config.terminal.id) {
      config.terminal.id = await this.generateTerminalId();
    }

    // Inicializar client se for modo cliente
    if (mode === 'client' && !config.client) {
      config.client = {
        serverUrl: '',
        autoSync: true
      };
    }

    return this.saveConfig(config);
  }

  async generateTerminalId(): Promise<string> {
    if (window.electronAPI && window.electronAPI.getTerminalId) {
      return await window.electronAPI.getTerminalId();
    }
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TERM-${timestamp}-${random}`;
  }

  isModeLocked(): boolean {
    return this.config?.mode_locked || false;
  }

  getCurrentMode(): 'server' | 'client' | null {
    return this.config?.mode || null;
  }

  getConfig(): AppConfig | null {
    return this.config;
  }

  private getDefaultConfig(): AppConfig {
    return {
      app: {
        name: 'HI Automações ERP',
        version: '2.0.0'
      },
      mode: null,
      mode_locked: false,
      terminal: {
        id: '',
        name: 'Terminal Principal'
      },
      server: {
        port: 3000,
        host: '0.0.0.0'
      },
      client: {
        serverUrl: '',
        autoSync: true
      }
    };
  }
}

// Declaração global para electronAPI
declare global {
  interface Window {
    electronAPI?: {
      configGet: () => Promise<AppConfig>;
      configSet: (config: AppConfig) => Promise<{ success: boolean; error?: string }>;
      getTerminalId: () => Promise<string>;
      restart: () => Promise<void>;
      quit: () => Promise<void>;
      getVersion: () => Promise<string>;
      getPath: (name: string) => Promise<string>;
      on: (channel: string, callback: (...args: any[]) => void) => void;
      send: (channel: string, data: any) => void;
    };
  }
}
