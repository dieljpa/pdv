import { useState, useRef } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Plus, Edit, Trash2, AlertTriangle, Upload, X } from 'lucide-react';

export function Produtos() {
  const { produtos, adicionarProduto, atualizarProduto, removerProduto } = useErp();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [previewFoto, setPreviewFoto] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    nome: '',
    precoCusto: 0,
    precoVenda: 0,
    estoque: 0,
    estoqueMinimo: 0,
    foto: '',
  });

  const handleFotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setForm({ ...form, foto: base64 });
        setPreviewFoto(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const removerFoto = () => {
    setForm({ ...form, foto: '' });
    setPreviewFoto('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const abrirSeletorArquivo = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editando) {
      atualizarProduto(editando, form);
    } else {
      adicionarProduto(form);
    }
    setMostrarForm(false);
    setEditando(null);
    setForm({ nome: '', precoCusto: 0, precoVenda: 0, estoque: 0, estoqueMinimo: 0, foto: '' });
    setPreviewFoto('');
  };

  const abrirEdicao = (produto: any) => {
    setForm(produto);
    setPreviewFoto(produto.foto || '');
    setEditando(produto.id);
    setMostrarForm(true);
  };

  const cancelarForm = () => {
    setMostrarForm(false);
    setEditando(null);
    setForm({ nome: '', precoCusto: 0, precoVenda: 0, estoque: 0, estoqueMinimo: 0, foto: '' });
    setPreviewFoto('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Produtos</h1>
        <button
          onClick={() => setMostrarForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Novo Produto
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left py-4 px-6 text-sm font-semibold text-slate-600">Produto</th>
              <th className="text-right py-4 px-6 text-sm font-semibold text-slate-600">Custo</th>
              <th className="text-right py-4 px-6 text-sm font-semibold text-slate-600">Venda</th>
              <th className="text-right py-4 px-6 text-sm font-semibold text-slate-600">Estoque</th>
              <th className="text-right py-4 px-6 text-sm font-semibold text-slate-600">Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map(produto => (
              <tr key={produto.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    {produto.foto ? (
                      <img 
                        src={produto.foto} 
                        alt={produto.nome}
                        className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                        <span className="text-slate-400 text-xs">Sem foto</span>
                      </div>
                    )}
                    <div>
                      <span className="font-medium text-slate-900">{produto.nome}</span>
                      {produto.estoque <= produto.estoqueMinimo && (
                        <div className="flex items-center gap-1 text-orange-500 text-xs">
                          <AlertTriangle className="w-3 h-3" />
                          Estoque baixo
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6 text-right text-slate-600">R$ {produto.precoCusto.toFixed(2)}</td>
                <td className="py-4 px-6 text-right font-semibold text-green-600">R$ {produto.precoVenda.toFixed(2)}</td>
                <td className="py-4 px-6 text-right">
                  <span className={`font-medium ${produto.estoque <= produto.estoqueMinimo ? 'text-orange-600' : 'text-slate-900'}`}>
                    {produto.estoque}
                  </span>
                  <span className="text-slate-400 text-sm"> / {produto.estoqueMinimo}</span>
                </td>
                <td className="py-4 px-6 text-right">
                  <button
                    onClick={() => abrirEdicao(produto)}
                    className="text-blue-600 hover:text-blue-700 p-2"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Deseja remover este produto?')) {
                        removerProduto(produto.id);
                      }
                    }}
                    className="text-red-600 hover:text-red-700 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {mostrarForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-slate-900">{editando ? 'Editar Produto' : 'Novo Produto'}</h2>
            
            {/* Upload de Foto */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Foto do Produto</label>
              <div className="flex items-center gap-4">
                {previewFoto ? (
                  <div className="relative">
                    <img 
                      src={previewFoto} 
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg border-2 border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={removerFoto}
                      className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 shadow-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div 
                    onClick={abrirSeletorArquivo}
                    className="w-32 h-32 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                  >
                    <Upload className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-xs text-slate-500 text-center px-2">Clique para upload</span>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFotoUpload}
                  className="hidden"
                />
                <div className="flex-1">
                  <p className="text-sm text-slate-600 mb-2">Formatos aceitos: JPG, PNG, GIF</p>
                  <p className="text-xs text-slate-500">Tamanho máximo recomendado: 500KB</p>
                  {previewFoto && (
                    <button
                      type="button"
                      onClick={abrirSeletorArquivo}
                      className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Trocar foto
                    </button>
                  )}
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Nome *</label>
              <input
                required
                type="text"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Preço Custo</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.precoCusto}
                  onChange={(e) => setForm({ ...form, precoCusto: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Preço Venda *</label>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.precoVenda}
                  onChange={(e) => setForm({ ...form, precoVenda: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Estoque</label>
                <input
                  type="number"
                  min="0"
                  value={form.estoque}
                  onChange={(e) => setForm({ ...form, estoque: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Estoque Mínimo</label>
                <input
                  type="number"
                  min="0"
                  value={form.estoqueMinimo}
                  onChange={(e) => setForm({ ...form, estoqueMinimo: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={cancelarForm}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
              >
                {editando ? 'Atualizar' : 'Cadastrar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
