import { useState } from 'react';
import { useErp } from '@/contexts/ErpContext';
import { Plus, Edit } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_OPTIONS = [
  { value: 'recebido', label: 'Recebido', color: 'bg-blue-100 text-blue-800' },
  { value: 'aguardando_autorizacao', label: 'Aguardando Autorização', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'autorizado', label: 'Autorizado', color: 'bg-green-100 text-green-800' },
  { value: 'em_andamento', label: 'Em Andamento', color: 'bg-purple-100 text-purple-800' },
  { value: 'concluido', label: 'Concluído', color: 'bg-cyan-100 text-cyan-800' },
  { value: 'entregue', label: 'Entregue', color: 'bg-teal-100 text-teal-800' },
  { value: 'finalizado', label: 'Finalizado', color: 'bg-slate-100 text-slate-800' },
  { value: 'em_atraso', label: 'Em Atraso', color: 'bg-red-100 text-red-800' },
  { value: 'garantia', label: 'Garantia', color: 'bg-orange-100 text-orange-800' },
  { value: 'cancelado', label: 'Cancelado', color: 'bg-gray-100 text-gray-800' },
];

export function OrdensServico() {
  const { ordensServico, clientes, adicionarOS, atualizarOS } = useErp();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);
  const [form, setForm] = useState({
    clienteId: '',
    equipamento: '',
    marca: '',
    modelo: '',
    defeito: '',
    dataPrevista: '',
    status: 'recebido' as any,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cliente = clientes.find(c => c.id === form.clienteId);
    if (!cliente) return;

    if (editando) {
      atualizarOS(editando, { ...form, clienteNome: cliente.nome });
    } else {
      adicionarOS({
        ...form,
        clienteNome: cliente.nome,
        dataRecebimento: new Date().toISOString(),
      });
    }
    setMostrarForm(false);
    setEditando(null);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Ordens de Serviço</h1>
        <button
          onClick={() => setMostrarForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nova OS
        </button>
      </div>

      <div className="grid gap-4">
        {ordensServico.map(os => {
          const statusInfo = STATUS_OPTIONS.find(s => s.value === os.status);
          return (
            <div key={os.id} className="bg-white rounded-xl shadow p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-slate-900">OS #{os.numero}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusInfo?.color}`}>
                      {statusInfo?.label}
                    </span>
                  </div>
                  <p className="text-slate-600 mb-1"><strong>Cliente:</strong> {os.clienteNome}</p>
                  <p className="text-slate-600 mb-1"><strong>Equipamento:</strong> {os.equipamento} {os.marca} {os.modelo}</p>
                  <p className="text-slate-600"><strong>Defeito:</strong> {os.defeito}</p>
                  {os.dataPrevista && (
                    <p className="text-slate-600 mt-2">
                      <strong>Previsão:</strong> {format(new Date(os.dataPrevista), 'dd/MM/yyyy')}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => {
                    setForm({
                      clienteId: os.clienteId,
                      equipamento: os.equipamento,
                      marca: os.marca || '',
                      modelo: os.modelo || '',
                      defeito: os.defeito,
                      dataPrevista: os.dataPrevista || '',
                      status: os.status,
                    });
                    setEditando(os.id);
                    setMostrarForm(true);
                  }}
                  className="text-blue-600 hover:text-blue-700 p-2"
                >
                  <Edit className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {mostrarForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8 space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">{editando ? 'Editar OS' : 'Nova OS'}</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Cliente *</label>
                <select
                  required
                  value={form.clienteId}
                  onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Equipamento *</label>
                <input
                  required
                  type="text"
                  value={form.equipamento}
                  onChange={(e) => setForm({ ...form, equipamento: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Marca</label>
                <input
                  type="text"
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Modelo</label>
                <input
                  type="text"
                  value={form.modelo}
                  onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Defeito *</label>
                <textarea
                  required
                  value={form.defeito}
                  onChange={(e) => setForm({ ...form, defeito: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Data Prevista</label>
                <input
                  type="date"
                  value={form.dataPrevista}
                  onChange={(e) => setForm({ ...form, dataPrevista: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => { setMostrarForm(false); setEditando(null); }}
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
