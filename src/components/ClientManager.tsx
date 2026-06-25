/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Activity, 
  UserPlus, 
  CheckCircle2, 
  X, 
  Phone, 
  Mail, 
  Calendar, 
  FileCheck2,
  AlertCircle,
  Video,
  Play
} from 'lucide-react';
import { Client } from '../types';

interface ClientManagerProps {
  clients: Client[];
  onAddClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onUpdateClient: (id: string, client: Partial<Client>) => void;
  onDeleteClient: (id: string) => void;
  onSelectClient: (id: string) => void;
  onNavigate: (view: string) => void;
}

export default function ClientManager({
  clients,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onSelectClient,
  onNavigate
}: ClientManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedVideoClient, setSelectedVideoClient] = useState<Client | null>(null);
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [notes, setNotes] = useState('');
  const [gender, setGender] = useState<'Masculino' | 'Feminino' | 'Outro'>('Masculino');
  const [sitBonesDistance, setSitBonesDistance] = useState<number | ''>('');
  const [shoeSize, setShoeSize] = useState<number | ''>('');
  const [photoUrl, setPhotoUrl] = useState('');

  // Local validation error state
  const [errorMsg, setErrorMsg] = useState('');

  // Masking helpers
  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    
    // format as 000.000.000-00
    if (value.length > 9) {
      value = `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6, 9)}-${value.slice(9)}`;
    } else if (value.length > 6) {
      value = `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6)}`;
    } else if (value.length > 3) {
      value = `${value.slice(0, 3)}.${value.slice(3)}`;
    }
    setCpf(value);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);

    // format as (00) 00000-0000
    if (value.length > 10) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
    } else if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 6)}-${value.slice(6)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    }
    setPhone(value);
  };

  const openAddModal = () => {
    setName('');
    setCpf('');
    setPhone('');
    setEmail('');
    setBirthDate('');
    setNotes('');
    setGender('Masculino');
    setSitBonesDistance('');
    setShoeSize('');
    setPhotoUrl('');
    setErrorMsg('');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleDeleteVideo = async (clientId: string, videoId: string) => {
    if (!confirm('Deseja excluir esta gravação de pedalada?')) return;
    try {
      const response = await fetch(`/api/clients/${clientId}/videos/${videoId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        onUpdateClient(clientId, {}); // Sync with parent App.tsx state & fetchAllData()
        
        // Also update local selected client modal state
        setSelectedVideoClient(prev => {
          if (!prev || prev.id !== clientId) return prev;
          return {
            ...prev,
            videos: prev.videos?.filter(v => v.id !== videoId)
          };
        });
      } else {
        alert("Falha ao excluir o vídeo do servidor.");
      }
    } catch (err) {
      console.error("Erro deletando vídeo:", err);
      alert("Erro de rede ao excluir o vídeo.");
    }
  };

  const openEditModal = (client: Client) => {
    setName(client.name);
    setCpf(client.cpf);
    setPhone(client.phone);
    setEmail(client.email);
    setBirthDate(client.birthDate.split('T')[0]);
    setNotes(client.notes || '');
    setGender(client.gender || 'Masculino');
    setSitBonesDistance(client.sitBonesDistance !== undefined ? client.sitBonesDistance : '');
    setShoeSize(client.shoeSize !== undefined ? client.shoeSize : '');
    setPhotoUrl(client.photoUrl || '');
    setErrorMsg('');
    setEditingId(client.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !cpf || !phone || !email || !birthDate) {
      setErrorMsg('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (cpf.length < 14) {
      setErrorMsg('CPF inválido. Certifique-se de digitar 11 números.');
      return;
    }

    if (!email.includes('@')) {
      setErrorMsg('Formato de e-mail inválido.');
      return;
    }

    const payload = {
      name,
      cpf,
      phone,
      email,
      birthDate,
      notes,
      gender,
      sitBonesDistance: sitBonesDistance !== '' ? Number(sitBonesDistance) : undefined,
      shoeSize: shoeSize !== '' ? Number(shoeSize) : undefined,
      photoUrl
    };

    if (editingId) {
      onUpdateClient(editingId, payload);
    } else {
      onAddClient(payload);
    }
    
    setIsAdding(false);
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.cpf.includes(searchQuery) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-white border border-slate-100 rounded-2xl gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Banco de Clientes</h2>
          <p className="text-xs text-slate-400">Banco de dados oficial de atletas da Sportix</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-sm transition flex items-center gap-2 cursor-pointer"
        >
          <UserPlus className="w-4.5 h-4.5" />
          Pre-cadastrar Ciclista
        </button>
      </div>

      {/* Database Search Filter */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar por nome, CPF ou e-mail do atleta..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
          />
        </div>

        {/* Client Table Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest pb-3">
                <th className="pb-3 px-2">Nome Completo</th>
                <th className="pb-3">CPF</th>
                <th className="pb-3">Contato / E-mail</th>
                <th className="pb-3">Nascimento</th>
                <th className="pb-3 text-right">Ações do Biomecânico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400 text-sm">
                    Nenhum ciclista correspondente encontrado no banco local.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/50 transition">
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {client.photoUrl ? (
                            <img src={client.photoUrl} alt={client.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-slate-400 font-bold text-xs">{client.name.substring(0, 2).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-800">{client.name}</span>
                            {client.gender && (
                              <span className={`text-[10px] uppercase px-2 py-0.5 font-bold rounded-sm ${client.gender === 'Feminino' ? 'bg-pink-50 text-pink-600 border border-pink-200' : client.gender === 'Masculino' ? 'bg-blue-50 text-blue-600 border border-blue-200' : 'bg-slate-50 text-slate-600 border border-slate-200'}`}>
                                {client.gender}
                              </span>
                            )}
                            {client.sitBonesDistance && (
                              <span className="text-[10px] px-2 py-0.5 font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-sm" title="Distância entre Ísquios">
                                Ísquios: {client.sitBonesDistance} mm
                              </span>
                            )}
                            {client.shoeSize && (
                              <span className="text-[10px] px-2 py-0.5 font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded-sm" title="Número da Sapatilha (BR)">
                                Sapatilha: {client.shoeSize} BR
                              </span>
                            )}
                          </div>
                          {client.notes && (
                            <div className="text-slate-400 text-xs mt-1 truncate max-w-xs">{client.notes}</div>
                          )}
                          {client.videos && client.videos.length > 0 && (
                            <button
                              onClick={() => setSelectedVideoClient(client)}
                              className="flex items-center gap-1 mt-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-md text-[9px] transition cursor-pointer"
                            >
                              <Video className="w-2.5 h-2.5" />
                              <span>{client.videos.length} {client.videos.length === 1 ? 'gravação' : 'gravações'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-slate-600 font-mono text-xs">{client.cpf}</td>
                    <td className="py-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        {client.phone}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {client.email}
                      </div>
                    </td>
                    <td className="py-4 text-xs text-slate-600 flex items-center gap-1 mt-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(client.birthDate).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedVideoClient(client)}
                          title="Gerenciar Gravações de Pedalada"
                          className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 p-2 rounded-lg transition cursor-pointer flex items-center gap-1 text-xs"
                        >
                          <Video className="w-4 h-4" />
                          {client.videos && client.videos.length > 0 && (
                            <span className="font-bold font-mono text-[10px] bg-indigo-600 text-white rounded-full px-1.5 py-0.2">
                              {client.videos.length}
                            </span>
                          )}
                        </button>
                        <button
                          onClick={() => {
                            onSelectClient(client.id);
                            onNavigate('fit-session');
                          }}
                          title="Iniciar Novo Bike Fit"
                          className="bg-cyan-50 text-cyan-600 hover:bg-cyan-100 p-2 rounded-lg transition text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Activity className="w-4 h-4" />
                          <span>Bike Fit</span>
                        </button>
                        <button
                          onClick={() => openEditModal(client)}
                          title="Editar Cadastro"
                          className="bg-slate-50 text-slate-600 hover:bg-slate-100 p-2 rounded-lg transition cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Tem certeza que deseja excluir o cadastro de ${client.name}?`)) {
                              onDeleteClient(client.id);
                            }
                          }}
                          title="Excluir Ciclista"
                          className="bg-rose-50 text-rose-600 hover:bg-rose-100 p-2 rounded-lg transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add/Edit Client */}
      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-100 shadow-xl overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-950 text-white p-5 flex justify-between items-center bg-gradient-to-r from-blue-950 to-slate-900">
              <h3 className="font-bold text-lg">{editingId ? 'Editar Cadastro de Ciclista' : 'Cadastrar Novo Ciclista'}</h3>
              <button 
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsAdding(false);
                }}
                className="text-slate-400 hover:text-white transition p-2 cursor-pointer rounded-lg hover:bg-slate-800/60 flex items-center justify-center relative z-50"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {errorMsg && (
                <div className="bg-red-50 text-red-600 p-3.5 rounded-xl text-xs flex items-center gap-2 border border-red-100">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Profile Photo Field */}
              <div className="flex flex-col items-center justify-center pb-2 border-b border-slate-100">
                <label className="text-xs font-bold text-slate-500 uppercase mb-2">Foto de Perfil do Ciclista</label>
                <div className="relative group w-20 h-20 bg-slate-50 border border-slate-200 rounded-full overflow-hidden flex items-center justify-center shadow-inner hover:border-cyan-500 transition-colors">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Preview do Ciclista" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <UserPlus className="w-7 h-7 text-slate-400 group-hover:text-cyan-500 transition-colors" />
                  )}
                  <label className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition text-white text-[10px] font-bold">
                    <span>Alterar</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setPhotoUrl(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
                {photoUrl && (
                  <button 
                    type="button" 
                    onClick={() => setPhotoUrl('')}
                    className="text-[10px] text-red-500 hover:underline mt-1 font-bold"
                  >
                    Excluir Foto
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Nome Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Nome do atleta"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">CPF *</label>
                  <input
                    type="text"
                    required
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={handleCpfChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Telefone *</label>
                  <input
                    type="text"
                    required
                    placeholder="(00) 00000-0000"
                    value={phone}
                    onChange={handlePhoneChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">E-mail *</label>
                  <input
                    type="email"
                    required
                    placeholder="email@atleta.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Data de Nascimento *</label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Gênero Biológico *</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Masculino' | 'Feminino' | 'Outro')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="Masculino">Masculino</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Outro font-sans">Outro / Neutro</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase">Ísquios (mm)</label>
                    <span className="text-[10px] text-cyan-600 font-bold" title="Largura dos ossos do quadril">Pelve</span>
                  </div>
                  <input
                    type="number"
                    min="50"
                    max="220"
                    placeholder="Ex: 120"
                    value={sitBonesDistance}
                    onChange={(e) => setSitBonesDistance(e.target.value !== '' ? Number(e.target.value) : '')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase">Sapatilha (BR)</label>
                    <span className="text-[10px] text-amber-600 font-bold">Calçado</span>
                  </div>
                  <input
                    type="number"
                    min="30"
                    max="50"
                    placeholder="Ex: 42"
                    value={shoeSize}
                    onChange={(e) => setShoeSize(e.target.value !== '' ? Number(e.target.value) : '')}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Observações Clínicas e Queixas</label>
                <textarea
                  placeholder="Dores recorrentes, cirurgias passadas, objetivos de treino ou modelo de selim preferido..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2.5 rounded-xl text-sm transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Salvar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Manager Overlay Modal */}
      {selectedVideoClient && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col border border-slate-800">
            {/* Modal Header */}
            <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <Video className="w-5 h-5 text-indigo-500" />
                  Gravações de Pedalada e Biomecânica
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Atleta: <span className="font-semibold text-slate-300">{selectedVideoClient.name}</span>
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedVideoClient(null);
                  setPlayingVideoUrl(null);
                }}
                className="text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-850 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Active Player */}
              {playingVideoUrl ? (
                <div className="bg-black rounded-xl overflow-hidden aspect-[16/9] relative border border-slate-800 flex flex-col">
                  <video 
                    src={playingVideoUrl} 
                    controls 
                    autoPlay 
                    className="w-full h-full object-contain"
                  />
                  <div className="bg-slate-950/95 py-2.5 px-4 flex items-center justify-between text-xs border-t border-slate-850">
                    <span className="text-slate-300 font-medium">Reprodutor de Pedalada Ativo</span>
                    <button 
                      onClick={() => setPlayingVideoUrl(null)}
                      className="text-indigo-400 font-bold hover:underline"
                    >
                      Voltar para a Lista
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Video List */}
              <div className="space-y-4">
                <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider block">Vídeos Cadastrados</h4>
                
                {!selectedVideoClient.videos || selectedVideoClient.videos.length === 0 ? (
                  <div className="p-8 bg-slate-850/50 border border-slate-800 rounded-2xl text-center text-slate-400 space-y-2">
                    <p className="font-bold text-xs text-slate-300">Nenhum vídeo registrado para este atleta.</p>
                    <p className="text-[11px] leading-relaxed text-slate-500 max-w-sm mx-auto">
                      Para gravar o movimento do quadril, joelho e tornozelo, faça um ajuste na aba <strong>Nova Sessão</strong> e ative a sobreposição da Webcam.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedVideoClient.videos.map((vid) => (
                      <div key={vid.id} className="bg-slate-850 rounded-xl p-3 border border-slate-800 flex flex-col justify-between space-y-3 shadow-xs">
                        <div className="space-y-1">
                          <p className="font-semibold text-slate-200 text-xs truncate" title={vid.name}>
                            {vid.name || `Gravação #${vid.id}`}
                          </p>
                          <div className="flex gap-2 items-center text-[10px] text-slate-500">
                            <span>{new Date(vid.createdAt).toLocaleDateString('pt-BR')}</span>
                            <span>•</span>
                            <span className="font-mono">{vid.sizeBytes ? `${(vid.sizeBytes / 1024 / 1024).toFixed(2)} MB` : 'Vídeo'}</span>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-1 border-t border-slate-800/60 justify-end">
                          <button
                            onClick={() => setPlayingVideoUrl(vid.url)}
                            className="bg-indigo-650 text-white hover:bg-indigo-700 font-bold px-2.5 py-1.5 rounded-lg text-[10px] transition cursor-pointer flex items-center gap-1"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            Reproduzir
                          </button>
                          <a
                            href={vid.url}
                            download={vid.name || 'pedal_overlay.webm'}
                            className="bg-slate-800 text-slate-300 hover:bg-slate-750 font-bold px-2.5 py-1.5 rounded-lg text-[10px] transition cursor-pointer flex items-center gap-1 border border-slate-700"
                          >
                            Baixar
                          </a>
                          <button
                            onClick={() => handleDeleteVideo(selectedVideoClient.id, vid.id)}
                            className="bg-rose-950/80 text-rose-400 hover:bg-rose-900 p-1.5 rounded-lg transition cursor-pointer"
                            title="Remover vídeo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => {
                  setSelectedVideoClient(null);
                  setPlayingVideoUrl(null);
                }}
                className="bg-slate-800 hover:bg-slate-750 text-white font-bold px-4 py-2 rounded-xl text-xs transition cursor-pointer"
              >
                Concluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
