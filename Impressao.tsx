import { useState, useRef } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { 
  Plus, 
  Save, 
  Trash2, 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  AlignJustify,
  Printer,
  FileText
} from 'lucide-react';

const TAMANHOS_FONTE = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48];
const TAMANHOS_PAPEL = [
  { value: 'a4', label: 'A4 (210x297mm)', width: '210mm', height: '297mm' },
  { value: 'bobina_80mm', label: 'Bobina 80mm', width: '80mm', height: 'auto' },
  { value: 'bobina_58mm', label: 'Bobina 58mm', width: '58mm', height: 'auto' },
];

const VARIAVEIS = [
  { key: '{{cliente_nome}}', label: 'Nome do Cliente' },
  { key: '{{cliente_documento}}', label: 'CPF/CNPJ do Cliente' },
  { key: '{{data_atual}}', label: 'Data Atual' },
  { key: '{{valor_total}}', label: 'Valor Total' },
  { key: '{{numero_os}}', label: 'Número da OS' },
  { key: '{{numero_venda}}', label: 'Número da Venda' },
];

export function Impressao() {
  const { modelosImpressao, adicionarModelo, atualizarModelo, removerModelo, currentUser } = useErp();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [nomeModelo, setNomeModelo] = useState('');
  const [tipoPapel, setTipoPapel] = useState<'a4' | 'bobina_80mm' | 'bobina_58mm'>('a4');
  const [conteudo, setConteudo] = useState('');
  
  // Estados do editor
  const [fontSize, setFontSize] = useState(14);
  const textAlign = 'left';
  const editorRef = useRef<HTMLDivElement>(null);

  // Permissões
  const podeEditar = currentUser?.cargo === 'DEV' || currentUser?.cargo === 'ADMIN';
  const podeApenasUsar = currentUser?.cargo === 'MANAGER';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editando) {
      atualizarModelo(editando, { nome: nomeModelo, tipo: tipoPapel, conteudo });
    } else {
      adicionarModelo({ nome: nomeModelo, tipo: tipoPapel, conteudo });
    }
    
    resetForm();
  };

  const resetForm = () => {
    setNomeModelo('');
    setTipoPapel('a4');
    setConteudo('');
    setEditando(null);
    setMostrarForm(false);
  };

  const handleEditar = (modelo: any) => {
    setNomeModelo(modelo.nome);
    setTipoPapel(modelo.tipo);
    setConteudo(modelo.conteudo);
    setEditando(modelo.id);
    setMostrarForm(true);
  };

  const aplicarFormatacao = (comando: string, valor?: string) => {
    document.execCommand(comando, false, valor);
    editorRef.current?.focus();
  };

  const inserirVariavel = (variavel: string) => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      const span = document.createElement('span');
      span.className = 'bg-blue-100 text-blue-800 px-2 py-1 rounded font-mono text-sm';
      span.textContent = variavel;
      range.insertNode(span);
      range.collapse(false);
    }
    editorRef.current?.focus();
  };

  const handleConteudoChange = () => {
    if (editorRef.current) {
      setConteudo(editorRef.current.innerHTML);
    }
  };

  const processarVariaveis = (html: string, dados?: any): string => {
    let resultado = html;
    
    // Substituir variáveis com dados reais (exemplo)
    resultado = resultado.replace(/{{cliente_nome}}/g, dados?.clienteNome || 'Nome do Cliente');
    resultado = resultado.replace(/{{cliente_documento}}/g, dados?.clienteDocumento || 'CPF/CNPJ');
    resultado = resultado.replace(/{{data_atual}}/g, new Date().toLocaleDateString('pt-BR'));
    resultado = resultado.replace(/{{valor_total}}/g, dados?.valorTotal || 'R$ 0,00');
    resultado = resultado.replace(/{{numero_os}}/g, dados?.numeroOS || '000');
    resultado = resultado.replace(/{{numero_venda}}/g, dados?.numeroVenda || '000');
    
    return resultado;
  };

  const imprimirModelo = (modelo: any) => {
    const conteudoProcessado = processarVariaveis(modelo.conteudo);
    const papelConfig = TAMANHOS_PAPEL.find(p => p.value === modelo.tipo);
    
    const janelaImpressao = window.open('', '', 'width=800,height=600');
    if (janelaImpressao) {
      janelaImpressao.document.write(`
        <html>
          <head>
            <title>${modelo.nome}</title>
            <style>
              @page {
                size: ${papelConfig?.width} ${papelConfig?.height};
                margin: 20mm;
              }
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
              }
              .preview {
                width: 100%;
              }
            </style>
          </head>
          <body>
            <div class="preview">${conteudoProcessado}</div>
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            </script>
          </body>
        </html>
      `);
      janelaImpressao.document.close();
    }
  };

  if (!podeEditar && !podeApenasUsar) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-bold text-red-900">Acesso Negado</h2>
          <p className="text-red-700">Você não tem permissão para acessar esta página.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Printer className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-slate-900">Central de Impressão</h1>
        </div>
        {podeEditar && (
          <button
            onClick={() => setMostrarForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Modelo
          </button>
        )}
      </div>

      {/* Lista de Modelos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modelosImpressao.map(modelo => {
          const papelConfig = TAMANHOS_PAPEL.find(p => p.value === modelo.tipo);
          return (
            <div key={modelo.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-br from-blue-500 to-violet-600 p-6">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-white" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{modelo.nome}</h3>
                    <p className="text-blue-100 text-sm">{papelConfig?.label}</p>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="mb-4 p-4 bg-slate-50 rounded-lg max-h-32 overflow-y-auto">
                  <div 
                    className="text-sm text-slate-700"
                    dangerouslySetInnerHTML={{ __html: modelo.conteudo.substring(0, 200) + '...' }}
                  />
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => imprimirModelo(modelo)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Imprimir
                  </button>
                  {podeEditar && (
                    <>
                      <button
                        onClick={() => handleEditar(modelo)}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold px-4 py-2 rounded-lg"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Deseja remover o modelo "${modelo.nome}"?`)) {
                            removerModelo(modelo.id);
                          }
                        }}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-4 py-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de Criação/Edição */}
      {mostrarForm && podeEditar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-8 py-6">
              <h2 className="text-2xl font-bold text-slate-900">
                {editando ? 'Editar Modelo' : 'Novo Modelo'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Nome do Modelo *</label>
                  <input
                    type="text"
                    required
                    value={nomeModelo}
                    onChange={(e) => setNomeModelo(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Tamanho do Papel *</label>
                  <select
                    value={tipoPapel}
                    onChange={(e) => setTipoPapel(e.target.value as any)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {TAMANHOS_PAPEL.map(p => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Toolbar do Editor */}
              <div className="bg-slate-50 rounded-lg p-4 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => aplicarFormatacao('bold')}
                    className="p-2 bg-white hover:bg-slate-100 rounded border border-slate-300"
                    title="Negrito"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => aplicarFormatacao('italic')}
                    className="p-2 bg-white hover:bg-slate-100 rounded border border-slate-300"
                    title="Itálico"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => aplicarFormatacao('underline')}
                    className="p-2 bg-white hover:bg-slate-100 rounded border border-slate-300"
                    title="Sublinhado"
                  >
                    <Underline className="w-4 h-4" />
                  </button>
                  
                  <div className="w-px h-8 bg-slate-300 mx-2"></div>
                  
                  <button
                    type="button"
                    onClick={() => aplicarFormatacao('justifyLeft')}
                    className="p-2 bg-white hover:bg-slate-100 rounded border border-slate-300"
                    title="Alinhar à esquerda"
                  >
                    <AlignLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => aplicarFormatacao('justifyCenter')}
                    className="p-2 bg-white hover:bg-slate-100 rounded border border-slate-300"
                    title="Centralizar"
                  >
                    <AlignCenter className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => aplicarFormatacao('justifyRight')}
                    className="p-2 bg-white hover:bg-slate-100 rounded border border-slate-300"
                    title="Alinhar à direita"
                  >
                    <AlignRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => aplicarFormatacao('justifyFull')}
                    className="p-2 bg-white hover:bg-slate-100 rounded border border-slate-300"
                    title="Justificar"
                  >
                    <AlignJustify className="w-4 h-4" />
                  </button>
                  
                  <div className="w-px h-8 bg-slate-300 mx-2"></div>
                  
                  <select
                    value={fontSize}
                    onChange={(e) => {
                      const size = Number(e.target.value);
                      setFontSize(size);
                      aplicarFormatacao('fontSize', '7');
                      aplicarFormatacao('fontSize', String(Math.floor(size / 2)));
                    }}
                    className="px-3 py-1 bg-white border border-slate-300 rounded"
                  >
                    {TAMANHOS_FONTE.map(size => (
                      <option key={size} value={size}>{size}px</option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">Variáveis disponíveis:</p>
                  <div className="flex flex-wrap gap-2">
                    {VARIAVEIS.map(v => (
                      <button
                        key={v.key}
                        type="button"
                        onClick={() => inserirVariavel(v.key)}
                        className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-800 text-xs rounded-full"
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Editor */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Conteúdo do Modelo</label>
                <div
                  ref={editorRef}
                  contentEditable
                  onInput={handleConteudoChange}
                  dangerouslySetInnerHTML={{ __html: conteudo }}
                  className="w-full min-h-[400px] p-4 border-2 border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  style={{ fontSize: `${fontSize}px`, textAlign }}
                />
              </div>

              <div className="flex gap-3 pt-6">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {editando ? 'Atualizar' : 'Salvar'} Modelo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
