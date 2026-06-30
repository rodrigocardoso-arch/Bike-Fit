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
  Play,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import { Client, AppSettings } from '../types';

interface ClientManagerProps {
  clients: Client[];
  onAddClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  onUpdateClient: (id: string, client: Partial<Client>) => void;
  onDeleteClient: (id: string) => void;
  onSelectClient: (id: string) => void;
  onNavigate: (view: string) => void;
  settings?: AppSettings;
}

export default function ClientManager({
  clients,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onSelectClient,
  onNavigate,
  settings
}: ClientManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedVideoClient, setSelectedVideoClient] = useState<Client | null>(null);
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
  const [showIsquiosGuide, setShowIsquiosGuide] = useState(false);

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
  const [firstMetatarsal, setFirstMetatarsal] = useState<number | ''>('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [showMetatarsalHelp, setShowMetatarsalHelp] = useState(false);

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
    setFirstMetatarsal('');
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
    setFirstMetatarsal(client.firstMetatarsal !== undefined ? client.firstMetatarsal : '');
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
      firstMetatarsal: firstMetatarsal !== '' ? Number(firstMetatarsal) : undefined,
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
                            {client.firstMetatarsal && (
                              <span className="text-[10px] px-2 py-0.5 font-bold bg-cyan-50 text-cyan-700 border border-cyan-200 rounded-sm" title="Distância do 1º Metatarso (mm) (Ponta ao Dedão)">
                                Metatarso: {client.firstMetatarsal} mm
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
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                }}
                className="text-slate-400 hover:text-white transition p-2 cursor-pointer rounded-lg hover:bg-slate-800/60 flex items-center justify-center"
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

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
                    <div className="flex items-center gap-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">Ísquios (mm)</label>
                      <button
                        type="button"
                        onClick={() => setShowIsquiosGuide(true)}
                        className="text-cyan-500 hover:text-cyan-600 hover:bg-cyan-50 p-0.5 rounded-full transition-all cursor-pointer flex items-center justify-center"
                        title="Ver ilustração e tutorial de como medir os Ísquios"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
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

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <label className="text-xs font-bold text-slate-500 uppercase">1º Metatarso (mm)</label>
                      <button
                        type="button"
                        onClick={() => setShowMetatarsalHelp(true)}
                        className="text-cyan-500 hover:text-cyan-600 hover:bg-cyan-50 p-0.5 rounded-full transition-all cursor-pointer flex items-center justify-center"
                        title="Ver ilustração e guia de medição do 1º Metatarso"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-[10px] text-cyan-600 font-bold" title="Medida da ponta ao dedão">Taco</span>
                  </div>
                  <input
                    type="number"
                    min="40"
                    max="180"
                    placeholder="Ex: 75"
                    value={firstMetatarsal}
                    onChange={(e) => setFirstMetatarsal(e.target.value !== '' ? Number(e.target.value) : '')}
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

      {/* Isquios Measuring Guide Modal */}
      {showIsquiosGuide && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-55 p-4 animate-fade-in">
          <div className="bg-slate-900 text-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-slate-800">
            {/* Modal Header */}
            <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-white text-base">
                  Guia Prático: Como Medir os Ísquios
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIsquiosGuide(false)}
                className="text-slate-400 hover:text-white transition p-1.5 rounded-lg hover:bg-slate-800"
                title="Fechar guia"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto">
              <div className="bg-cyan-950/30 border border-cyan-500/20 p-4 rounded-xl text-slate-300 text-xs leading-relaxed space-y-2">
                <p>
                  Os <strong>Ísquios (ossos de sentar)</strong> são as partes inferiores da pelve que devem suportar a maior parte do peso do corpo ao sentar no selim.
                </p>
                <p>
                  Ajustar a bicicleta usando a distância precisa entre os ísquios garante que o selim ofereça o suporte necessário para os ossos, <strong>evitando a compressão de tecidos moles (artérias e nervos perineais)</strong>, o que previne formigamento, dormência e lesões a longo prazo.
                </p>
              </div>

              {/* Illustrations section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-widest block">1. Anatomia do Apoio</span>
                  <div className="flex justify-center">
                    <svg viewBox="0 0 200 120" className="w-full h-28 text-slate-400 bg-slate-950 rounded-xl p-2 border border-slate-800">
                      <path d="M 40,30 Q 70,20 100,45 Q 130,20 160,30 Q 180,50 170,75 Q 150,95 140,85 Q 130,75 100,75 Q 70,75 60,85 Q 50,95 30,75 Q 20,50 40,30 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
                      <circle cx="75" cy="78" r="7" fill="#06b6d4" className="animate-pulse" />
                      <circle cx="125" cy="78" r="7" fill="#06b6d4" className="animate-pulse" />
                      <line x1="75" y1="78" x2="125" y2="78" stroke="#06b6d4" strokeWidth="2" strokeDasharray="3,3" />
                      <text x="100" y="72" fill="#06b6d4" fontSize="9" fontWeight="bold" textAnchor="middle" className="font-mono">
                        Distância (ex: 120 mm)
                      </text>
                      <text x="100" y="105" fill="#94a3b8" fontSize="8" textAnchor="middle">
                        Ossos Isquiáticos (Apoio no Selim)
                      </text>
                    </svg>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Dois pontos principais suportam a carga. Selins muito estreitos fazem com que os ossos caiam para os lados, gerando pressão excessiva no períneo.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest block">2. Método de Teste de Pressão</span>
                  <div className="flex justify-center">
                    <svg viewBox="0 0 200 120" className="w-full h-28 text-slate-400 bg-slate-950 rounded-xl p-2 border border-slate-800">
                      <rect x="20" y="25" width="160" height="70" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1" />
                      <path d="M 25,25 L 25,95 M 35,25 L 35,95 M 45,25 L 45,95 M 55,25 L 55,95 M 65,25 L 65,95 M 75,25 L 75,95 M 85,25 L 85,95 M 95,25 L 95,95 M 105,25 L 105,95 M 115,25 L 115,95 M 125,25 L 125,95 M 135,25 L 135,95 M 145,25 L 145,95 M 155,25 L 155,95 M 165,25 L 165,95 M 175,25 L 175,95" stroke="#334155" strokeWidth="1" opacity="0.3" />
                      <ellipse cx="75" cy="60" rx="14" ry="10" fill="#020617" opacity="0.6" stroke="#475569" strokeWidth="1" />
                      <ellipse cx="125" cy="60" rx="14" ry="10" fill="#020617" opacity="0.6" stroke="#475569" strokeWidth="1" />
                      <circle cx="75" cy="60" r="2.5" fill="#ef4444" />
                      <circle cx="125" cy="60" r="2.5" fill="#ef4444" />
                      <line x1="75" y1="60" x2="125" y2="60" stroke="#ef4444" strokeWidth="1.5" />
                      <path d="M 75,60 L 80,57 M 75,60 L 80,63" stroke="#ef4444" strokeWidth="1.5" />
                      <path d="M 125,60 L 120,57 M 125,60 L 120,63" stroke="#ef4444" strokeWidth="1.5" />
                      <text x="100" y="53" fill="#ef4444" fontSize="8" fontWeight="bold" textAnchor="middle" className="font-mono">
                        Medir Centros
                      </text>
                      <text x="100" y="108" fill="#94a3b8" fontSize="8" textAnchor="middle">
                        Impressões no Papelão Ondulado
                      </text>
                    </svg>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    O teste caseiro ou de oficina com papelão ondulado espesso produz marcas nítidas onde os ossos exerceram maior pressão.
                  </p>
                </div>
              </div>

              {/* Steps details list */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block border-b border-slate-800 pb-1">Passo a Passo para Execução</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-cyan-900/60 border border-cyan-500/30 flex items-center justify-center font-bold text-[10px] text-cyan-400 shrink-0">1</span>
                    <p><strong className="text-white">Posicione o papelão:</strong> Coloque um pedaço limpo de papelão ondulado grosso em um banco duro e plano. Evite superfícies acolchoadas.</p>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-cyan-900/60 border border-cyan-500/30 flex items-center justify-center font-bold text-[10px] text-cyan-400 shrink-0">2</span>
                    <p><strong className="text-white">Sente com pressão:</strong> Sente-se no papelão e apoie os pés num degrau para inclinar o tronco a 60°, imitando a bike. Puxe-se para baixo aplicando carga.</p>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-cyan-900/60 border border-cyan-500/30 flex items-center justify-center font-bold text-[10px] text-cyan-400 shrink-0">3</span>
                    <p><strong className="text-white">Marque as cavidades:</strong> Levante-se. Esfregue levemente a lateral de um giz ou lápis deitado nas duas maiores marcas circulares de afundamento.</p>
                  </div>
                  <div className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-cyan-900/60 border border-cyan-500/30 flex items-center justify-center font-bold text-[10px] text-cyan-400 shrink-0">4</span>
                    <p><strong className="text-white">Meça os centros:</strong> Com uma régua comum, tire a distância entre os pontos mais profundos de cada círculo em milímetros (mm). Ex: 118mm.</p>
                  </div>
                </div>
              </div>

              {/* Saddle matching guide */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5">
                <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest block">Conversão para Tamanho de Selim</span>
                <p className="text-[11px] text-slate-400">
                  De forma geral, a largura do selim deve ser a largura dos ísquios acrescida de uma folga dependendo do estilo de pilotagem (postura):
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-[10px] text-left text-slate-300">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-450 uppercase font-mono text-[9px]">
                        <th className="py-1 px-2 font-bold">Estilo / Postura</th>
                        <th className="py-1 px-2 font-bold">Fórmula de Acréscimo</th>
                        <th className="py-1 px-2 font-bold text-right">Exemplo (Ísquios de 120mm)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      <tr>
                        <td className="py-2 px-2 font-semibold text-white">Triathlon / Contra-Relógio (Aerodinâmica)</td>
                        <td className="py-2 px-2">+ 15 mm</td>
                        <td className="py-2 px-2 text-right text-cyan-400 font-mono font-bold">Selim de ~135 mm</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-2 font-semibold text-white">Estrada / Road (Esportiva agressiva)</td>
                        <td className="py-2 px-2">+ 20 mm a +25 mm</td>
                        <td className="py-2 px-2 text-right text-cyan-400 font-mono font-bold">Selim de ~140 mm a ~145 mm</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-2 font-semibold text-white">MTB / Gravel (Moderadamente ereta)</td>
                        <td className="py-2 px-2">+ 25 mm a +30 mm</td>
                        <td className="py-2 px-2 text-right text-cyan-400 font-mono font-bold">Selim de ~145 mm a ~150 mm</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-2 font-semibold text-white">Lazer / Urbano (Piloto totalmente ereto)</td>
                        <td className="py-2 px-2">+ 30 mm a +40 mm</td>
                        <td className="py-2 px-2 text-right text-cyan-400 font-mono font-bold">Selim de ~150 mm a ~160 mm</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowIsquiosGuide(false)}
                className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1st Metatarsal Measuring Guide Modal */}
      {showMetatarsalHelp && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-55 p-4 animate-fade-in">
          <div className="bg-slate-900 text-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-slate-800">
            {/* Modal Header */}
            <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white text-base">
                  Como Medir o 1º Metatarso (Ponta ao Dedão)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMetatarsalHelp(false)}
                className="text-slate-400 hover:text-white transition p-1.5 rounded-lg hover:bg-slate-800"
                title="Fechar guia"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="bg-emerald-950/30 border border-emerald-500/20 p-4 rounded-xl text-slate-300 text-xs leading-relaxed space-y-2">
                <p>
                  A <strong>Distância da Ponta ao Dedão (1º Metatarso)</strong> é a medida da extremidade do dedo mais longo do pé até a articulação proeminente (a base/cabeça do 1º metatarso, popularmente conhecido como o osso da joanete).
                </p>
                <p>
                  Esta medida é <strong>crucial para o posicionamento do taco na sapatilha</strong>. O alinhamento correto garante que o eixo do pedal passe exatamente sob a cabeça do metatarso, otimizando a transmissão de força e evitando dores ou formigamento na planta dos pés.
                </p>
              </div>

              {/* Styled SVG Foot Illustration (similar to print) */}
              <div className="bg-slate-950 rounded-xl p-3 border border-slate-800/80">
                {settings?.customImages?.firstMetatarsal ? (
                  <div className="flex items-center justify-center overflow-hidden max-h-60">
                    <img 
                      src={settings.customImages.firstMetatarsal} 
                      alt="Como Medir o 1º Metatarso" 
                      className="max-h-56 w-auto object-contain rounded-lg select-none" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : (
                  <svg viewBox="0 0 200 110" className="w-full h-auto max-h-[180px]">
                    {/* Left side: Foot top-down view */}
                    <g transform="translate(10, 5)">
                      {/* Foot shape */}
                      <path d="M 22,5 C 12,5 7,15 7,45 C 7,70 12,90 22,100 C 28,100 32,90 34,80 C 37,60 37,35 30,15 C 28,5 25,5 22,5 Z" fill="#111827" stroke="#334155" strokeWidth="1" />
                      {/* Big toe */}
                      <ellipse cx="22" cy="12" rx="4" ry="6" fill="#1f2937" stroke="#475569" strokeWidth="0.8" />
                      {/* Small toes */}
                      <circle cx="14" cy="15" r="2.8" fill="#1f2937" />
                      <circle cx="10" cy="21" r="2.4" fill="#1f2937" />
                      <circle cx="8" cy="28" r="2" fill="#1f2937" />
                      
                      {/* Metatarsal joint bone circle highlight */}
                      <circle cx="30" cy="46" r="6" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="2 1.5" />
                      <circle cx="30" cy="46" r="2.2" fill="#10b981" />
                      <text x="31" y="36" className="text-[5.5px] font-bold fill-emerald-400 font-sans" textAnchor="middle">1º Metatarso</text>
                      
                      {/* Dimension guidelines */}
                      <line x1="22" y1="6" x2="40" y2="6" stroke="#ef4444" strokeWidth="0.8" strokeDasharray="1.5 1" />
                      <line x1="30" y1="46" x2="40" y2="46" stroke="#ef4444" strokeWidth="0.8" strokeDasharray="1.5 1" />
                      
                      {/* Measurement dimension arrow */}
                      <g>
                        <line x1="37" y1="6" x2="37" y2="46" stroke="#ef4444" strokeWidth="1" />
                        <polygon points="37,6 35,10 39,10" fill="#ef4444" />
                        <polygon points="37,46 35,42 39,42" fill="#ef4444" />
                        <text x="43" y="28" className="text-[6.5px] font-mono font-bold fill-red-400" textAnchor="start">Medida (mm)</text>
                      </g>
                    </g>

                    {/* Right side: Side Foot View & Ruler */}
                    <g transform="translate(90, 8)">
                      {/* Ruler scale background */}
                      <rect x="0" y="70" width="100" height="12" fill="#1e293b" rx="1.5" />
                      <line x1="5" y1="70" x2="5" y2="80" stroke="#64748b" strokeWidth="0.8" />
                      <text x="5" y="81" className="text-[4px] font-mono fill-slate-400" textAnchor="middle">0</text>
                      <line x1="45" y1="70" x2="45" y2="76" stroke="#475569" strokeWidth="0.5" />
                      <line x1="85" y1="70" x2="85" y2="80" stroke="#64748b" strokeWidth="0.8" />
                      <text x="85" y="81" className="text-[4px] font-mono fill-slate-400" textAnchor="middle">10cm</text>
                      
                      {/* Foot Resting side profile */}
                      <path d="M 5,70 C 12,70 15,64 22,64 C 28,64 40,68 52,68 C 65,68 75,44 80,25 C 84,12 87,8 89,8 L 91,8 L 91,70 Z" fill="#111827" stroke="#334155" strokeWidth="1" />
                      
                      {/* Side metatarsal joint focus */}
                      <circle cx="30" cy="65" r="4.5" fill="none" stroke="#10b981" strokeWidth="0.8" strokeDasharray="1.5 1" />
                      <circle cx="30" cy="65" r="1.5" fill="#10b981" />
                      
                      {/* Dimension markers */}
                      <line x1="5" y1="70" x2="5" y2="15" stroke="#ef4444" strokeWidth="0.6" strokeDasharray="1.5 1" />
                      <line x1="30" y1="65" x2="30" y2="15" stroke="#ef4444" strokeWidth="0.6" strokeDasharray="1.5 1" />
                      
                      <g>
                        <line x1="5" y1="20" x2="30" y2="20" stroke="#ef4444" strokeWidth="1" />
                        <polygon points="5,20 9,18 9,22" fill="#ef4444" />
                        <polygon points="30,20 26,18 26,22" fill="#ef4444" />
                        <text x="17.5" y="15" className="text-[6.5px] font-mono font-bold fill-red-400" textAnchor="middle">Medida</text>
                      </g>
                    </g>
                  </svg>
                )}
              </div>

              {/* Tips list */}
              <div className="space-y-2 text-xs text-slate-300">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block border-b border-slate-800 pb-1">Dicas Importantes</span>
                <div className="space-y-1.5">
                  <div className="flex gap-2.5 items-start">
                    <span className="text-emerald-400 shrink-0">👣</span>
                    <p><strong className="text-white">Posição:</strong> Fique de pé e com o peso do corpo distribuído igualmente em ambos os pés.</p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="text-emerald-400 shrink-0">📏</span>
                    <p><strong className="text-white">Equipamento:</strong> Use uma régua ou fita métrica rígida. Não curve a fita contornando o pé.</p>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <span className="text-emerald-400 shrink-0">📐</span>
                    <p><strong className="text-white">Projeção Linear:</strong> Meça em linha reta, projetando horizontalmente do ponto mais distante do dedão até a marca do osso da base do dedão.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowMetatarsalHelp(false)}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
