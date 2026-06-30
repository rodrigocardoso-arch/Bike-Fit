/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  UploadCloud, 
  Image, 
  Link as LinkIcon, 
  CheckCircle2, 
  ShieldCheck, 
  Briefcase, 
  MapPin, 
  Mail, 
  Plus, 
  FileCheck2, 
  AlertCircle,
  Edit,
  X,
  Check,
  Database,
  Download,
  HelpCircle
} from 'lucide-react';
import { Fitter, AppSettings } from '../types';

interface AdminPanelProps {
  fitters: Fitter[];
  settings: AppSettings;
  onAddFitter: (fitter: Omit<Fitter, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteFitter: (id: string) => Promise<void>;
  onSaveSettings: (settings: AppSettings) => Promise<void>;
  onUpdateFitter: (id: string, updated: Partial<Omit<Fitter, 'id' | 'createdAt'>>) => Promise<void>;
}

export default function AdminPanel({
  fitters,
  settings,
  onAddFitter,
  onDeleteFitter,
  onSaveSettings,
  onUpdateFitter
}: AdminPanelProps) {
  const [fitterName, setFitterName] = useState('');
  const [fitterEmail, setFitterEmail] = useState('');
  const [fitterCity, setFitterCity] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Editing state for specific fitters inline
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingEmail, setEditingEmail] = useState('');
  const [editingCity, setEditingCity] = useState('');

  // Logo settings form
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  const [logoBase64, setLogoBase64] = useState(settings.logoBase64 || '');
  const [previewLogo, setPreviewLogo] = useState(settings.logoBase64 || settings.logoUrl || '');
  const [isDragging, setIsDragging] = useState(false);

  // SMTP Server settings form
  const [smtpHost, setSmtpHost] = useState(settings.smtpHost || '');
  const [smtpPort, setSmtpPort] = useState(settings.smtpPort || '465');
  const [smtpUser, setSmtpUser] = useState(settings.smtpUser || '');
  const [smtpPass, setSmtpPass] = useState(settings.smtpPass || '');
  const [smtpFrom, setSmtpFrom] = useState(settings.smtpFrom || '');
  const [smtpSecure, setSmtpSecure] = useState(settings.smtpSecure ?? true);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [importingDb, setImportingDb] = useState(false);

  // Guide images management state
  const [guideTab, setGuideTab] = useState<'bike' | 'biometry'>('bike');
  const [customImages, setCustomImages] = useState<Record<string, string>>(settings.customImages || {});

  useEffect(() => {
    setLogoUrl(settings.logoUrl || '');
    setLogoBase64(settings.logoBase64 || '');
    setPreviewLogo(settings.logoBase64 || settings.logoUrl || '');
    setSmtpHost(settings.smtpHost || '');
    setSmtpPort(settings.smtpPort || '465');
    setSmtpUser(settings.smtpUser || '');
    setSmtpPass(settings.smtpPass || '');
    setSmtpFrom(settings.smtpFrom || '');
    setSmtpSecure(settings.smtpSecure ?? true);
    setCustomImages(settings.customImages || {});
  }, [settings]);

  const handleExportDb = () => {
    window.location.href = '/api/admin/database/export';
  };

  const handleImportDb = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const json = JSON.parse(text);

        if (!confirm('Atenção: Importar este banco irá substituir todos os dados atuais de Clientes, Bicicletas, Sessões de Ajuste e Profissionais. Deseja prosseguir?')) {
          e.target.value = ''; // clear input
          return;
        }

        setImportingDb(true);
        setErrorMsg('');
        const resp = await fetch('/api/admin/database/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(json)
        });

        const data = await resp.json();
        if (resp.ok && data.success) {
          setSuccessMsg('O banco de dados (.json) foi importado e restaurado com sucesso! Recarregando sistema...');
          setTimeout(() => {
            window.location.reload();
          }, 3000);
        } else {
          setErrorMsg(data.error || 'Falha ao importar o arquivo.');
        }
      } catch (err: any) {
        setErrorMsg('Arquivo de banco de dados inválido ou corrompido: ' + err.message);
      } finally {
        setImportingDb(false);
        e.target.value = ''; // clear input
      }
    };
    reader.readAsText(file);
  };

  const handleSaveSmtpSettings = async () => {
    try {
      setErrorMsg('');
      await onSaveSettings({
        ...settings,
        smtpHost,
        smtpPort,
        smtpUser,
        smtpPass,
        smtpFrom,
        smtpSecure
      });
      setSuccessMsg('Configurações do servidor de e-mail (SMTP) salvas com sucesso!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Erro ao salvar as configurações SMTP.');
    }
  };

  const handleTestSmtpConnection = async () => {
    if (!smtpHost || !smtpUser || !smtpPass) {
      setErrorMsg('Preencha o Host Smtp, E-mail do Usuário e Senha para poder testar.');
      return;
    }
    try {
      setErrorMsg('');
      setSuccessMsg('');
      setTestingSmtp(true);
      const resp = await fetch('/api/settings/test-smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          smtpHost,
          smtpPort,
          smtpUser,
          smtpPass,
          smtpFrom: smtpFrom || smtpUser,
          smtpSecure
        })
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setSuccessMsg('Conexão SMTP de teste realizada com sucesso!');
        setTimeout(() => setSuccessMsg(''), 5000);
      } else {
        setErrorMsg(`Falha de conexão SMTP: ${data.error || 'Verifique suas credenciais.'}`);
      }
    } catch (err: any) {
      setErrorMsg(`Erro na requisição de teste: ${err.message}`);
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleAddFitterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fitterName || !fitterEmail) {
      setErrorMsg('Por favor, preencha o Nome e o E-mail.');
      return;
    }
    try {
      setErrorMsg('');
      await onAddFitter({
        name: fitterName,
        email: fitterEmail,
        city: fitterCity || 'São Paulo'
      });
      setFitterName('');
      setFitterEmail('');
      setFitterCity('');
      setSuccessMsg('Bike Fitter cadastrado com sucesso!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg('Erro ao cadastrar profissional.');
    }
  };

  const handleStartEdit = (fiter: Fitter) => {
    setEditingId(fiter.id);
    setEditingName(fiter.name);
    setEditingEmail(fiter.email);
    setEditingCity(fiter.city);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editingName || !editingEmail) {
      setErrorMsg('Nome e E-mail são obrigatórios!');
      return;
    }
    try {
      setErrorMsg('');
      await onUpdateFitter(id, {
        name: editingName,
        email: editingEmail,
        city: editingCity || 'São Paulo'
      });
      setEditingId(null);
      setSuccessMsg('Profissional/Unidade atualizado com sucesso!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Erro ao atualizar dados do profissional.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Formato inválido. Por favor, selecione uma imagem (PNG, JPG, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setLogoBase64(base64);
      setLogoUrl(''); // Clear the manual URL when manual image is uploaded
      setPreviewLogo(base64);
      setErrorMsg('');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleSaveLogoSettings = async () => {
    try {
      await onSaveSettings({
        ...settings,
        logoUrl,
        logoBase64
      });
      setSuccessMsg('Configurações de logo atualizadas com sucesso!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Ocorreu um erro ao salvar o logotipo.');
    }
  };

  const handleResetLogo = async () => {
    if (confirm('Deseja redefinir o logotipo para o original do sistema?')) {
      setLogoUrl('');
      setLogoBase64('');
      setPreviewLogo('');
      await onSaveSettings({ logoUrl: '', logoBase64: '' });
      setSuccessMsg('Logotipo redefinido para o padrão.');
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  return (
    <div className="space-y-8" id="admin-panel-container">
      {/* Admin Title Card */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-slate-850 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-400 text-slate-950 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Painel do Administrador (Rodrigo)</h2>
            <p className="text-xs text-slate-400">Controles de marca, uploads de identidade visual e equipe de Bike Fitters</p>
          </div>
        </div>
        <div className="bg-slate-800/80 text-cyan-300 font-mono text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-lg border border-slate-755">
          Acesso Total Liberado
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-xl text-xs flex items-center gap-2 border border-emerald-500/20 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl text-xs flex items-center gap-2 border border-red-500/20 animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Register & List Fitters */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 space-y-6 text-slate-800">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-600" />
              <h3 className="font-bold text-slate-800 text-lg">Gerenciamento de Bike Fitters</h3>
            </div>
            <span className="bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full text-xs">
              {fitters.length} Cadastrado(s)
            </span>
          </div>

          {/* Form to Register Fitters */}
          <form onSubmit={handleAddFitterSubmit} className="bg-slate-50 p-4 rounded-xl space-y-4 border border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase">
              <UserPlus className="w-4 h-4 text-cyan-500" />
              <span>Cadastrar Novo Profissional (Bike Fitter / Biomecânico)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Nome Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carlos Fitter de Souza"
                  value={fitterName}
                  onChange={(e) => setFitterName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">E-mail de Acesso *</label>
                <input
                  type="email"
                  required
                  placeholder="Ex: carlos@sportix.com"
                  value={fitterEmail}
                  onChange={(e) => setFitterEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Cidade / Unidade</label>
                <input
                  type="text"
                  placeholder="Ex: Campo Belo (São Paulo)"
                  value={fitterCity}
                  onChange={(e) => setFitterCity(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4.5 h-4.5" />
                  Cadastrar Bike Fitter
                </button>
              </div>
            </div>
          </form>

          {/* Fitters List Table */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Profissionais Ativos</span>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-2">
                    <th className="pb-2">Nome</th>
                    <th className="pb-2">Cidade</th>
                    <th className="pb-2 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {fitters.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-400 italic">
                        Nenhum Bike Fitter dinâmico cadastrado. Os padrões continuarão ativos.
                      </td>
                    </tr>
                  ) : (
                    fitters.map((fiter) => {
                      const isEditing = editingId === fiter.id;
                      return (
                        <tr key={fiter.id} className="hover:bg-slate-50/50 transition duration-150">
                          <td className="py-3 pr-2">
                            {isEditing ? (
                              <div className="space-y-1.5 max-w-[200px]">
                                <input
                                  type="text"
                                  value={editingName}
                                  onChange={(e) => setEditingName(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1 px-2 text-xs focus:ring-1 focus:ring-cyan-500 font-bold"
                                  placeholder="Nome do Profissional"
                                />
                                <input
                                  type="email"
                                  value={editingEmail}
                                  onChange={(e) => setEditingEmail(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1 px-2 text-[10px] focus:ring-1 focus:ring-cyan-500"
                                  placeholder="E-mail"
                                />
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-cyan-600 text-xs shadow-xs uppercase">
                                  {fiter.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-800">{fiter.name}</p>
                                  <p className="text-[10px] text-slate-500 flex items-center gap-1">
                                    <Mail className="w-3 h-3 scale-90" /> {fiter.email}
                                  </p>
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="py-3 text-slate-600">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editingCity}
                                onChange={(e) => setEditingCity(e.target.value)}
                                className="w-full max-w-[150px] bg-slate-50 border border-slate-200 rounded-lg py-1 px-2 text-xs focus:ring-1 focus:ring-cyan-500"
                                placeholder="Cidade / Unidade"
                              />
                            ) : (
                              <span className="flex items-center gap-1 text-[11px] text-slate-700 font-medium">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                {fiter.city}
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            {isEditing ? (
                              <div className="flex gap-1 justify-end">
                                <button
                                  onClick={() => handleSaveEdit(fiter.id)}
                                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 p-2 rounded-lg transition cursor-pointer"
                                  title="Salvar alterações"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-lg transition cursor-pointer"
                                  title="Cancelar"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex gap-1 justify-end">
                                <button
                                  onClick={() => handleStartEdit(fiter)}
                                  className="bg-cyan-50 hover:bg-cyan-100 text-cyan-600 p-2 rounded-lg transition cursor-pointer"
                                  title="Editar Profissional / Unidade"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Deseja revogar o acesso do Bike Fitter ${fiter.name}?`)) {
                                      onDeleteFitter(fiter.id);
                                    }
                                  }}
                                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-2 rounded-lg transition cursor-pointer"
                                  title="Remover Profissional"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Custom Sportix Logo and SMTP Server Configurations */}
        <div className="lg:col-span-5 space-y-6">
          {/* Custom Sportix Logo Management */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6 text-slate-800">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <Image className="w-5 h-5 text-cyan-600" />
              <h3 className="font-bold text-slate-800 text-lg">Identidade Visual da Sportix</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Faça o upload do arquivo oficial do logotipo da <strong>Sportix</strong> para substituir as decorações circundadas com <strong>X</strong> no cabeçalho esquerdo, painel de usuário direito e no grande banner central!
            </p>

            {/* Logo preview slot */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Visualização do Logotipo Atual</span>
              <div className="border border-slate-200 bg-slate-950 p-6 rounded-2xl flex items-center justify-center relative min-h-[140px] shadow-inner">
                {previewLogo ? (
                  <div className="flex flex-col items-center gap-2">
                    <img src={previewLogo} alt="Sportix Logo Preview" className="max-h-20 max-w-[200px] object-contain" referrerPolicy="no-referrer" />
                    <span className="text-[9px] font-mono text-slate-400">Dimensões ideais: Retangular Horizontal</span>
                  </div>
                ) : (
                  <div className="text-center space-y-1">
                    <div className="w-10 h-10 rounded-full bg-cyan-500 text-slate-950 font-black flex items-center justify-center text-sm font-mono tracking-wider mx-auto mb-2">
                      S
                    </div>
                    <span className="text-xs text-slate-400 font-medium block">Padrão do Sistema Ativo</span>
                    <span className="text-[9px] text-slate-500 italic block">(Simbologia "S" Sportix Fit)</span>
                  </div>
                )}
              </div>
            </div>

            {/* File Upload Box (Supports drag and drop + manual select) */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Upload do Logotipo (PNG / JPG / SVG)</span>
              
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`p-6 border-2 border-dashed rounded-2xl transition duration-150 flex flex-col items-center justify-center gap-3 text-center cursor-pointer select-none ${
                  isDragging 
                    ? 'border-cyan-500 bg-cyan-50/10' 
                    : 'border-slate-200 hover:border-cyan-400 hover:bg-slate-50'
                }`}
              >
                <input 
                  type="file" 
                  id="logo-file-picker" 
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden" 
                />
                <label htmlFor="logo-file-picker" className="cursor-pointer flex flex-col items-center gap-2">
                  <UploadCloud className="w-10 h-10 text-cyan-600 animate-bounce" />
                  <div className="text-xs">
                    <span className="text-cyan-600 font-bold hover:underline">Clique para selecionar</span> ou arraste e solte o logotipo aqui
                  </div>
                  <p className="text-[10px] text-slate-400">Tamanho máximo: 5MB</p>
                </label>
              </div>
            </div>

            {/* URL Input Form */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-cyan-600" />
                <span>Ou cole uma URL direta da imagem da Logo</span>
              </label>
              <input
                type="text"
                placeholder="https://sportixbikeshop.com.br/wp-content/uploads/logo.png"
                value={logoUrl}
                onChange={(e) => {
                  setLogoUrl(e.target.value);
                  setPreviewLogo(e.target.value);
                  if (e.target.value) {
                    setLogoBase64(''); // Clear local file when URL is pasted
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={handleSaveLogoSettings}
                className="flex-1 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FileCheck2 className="w-4 h-4" />
                Salvar Identidade
              </button>
              <button
                onClick={handleResetLogo}
                type="button"
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer"
              >
                Resetar Padrão
              </button>
            </div>
          </div>

          {/* Custom Guide Images Management (Print 1, 2, 3, 4) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6 text-slate-800 animate-fade-in" id="custom-guide-images-card">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <Image className="w-5 h-5 text-cyan-600" />
              <h3 className="font-bold text-slate-800 text-lg">Imagens dos Guias de Medição</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Personalize as ilustrações de apoio exibidas ao clicar na interrogação (<HelpCircle className="w-3 text-cyan-500 inline" />) de cada campo de medição. Se não configurar uma imagem, o sistema exibirá as ilustrações técnicas padrão.
            </p>

            {/* Sub Tabs */}
            <div className="flex border-b border-slate-100 pb-2 gap-4">
              <button
                type="button"
                onClick={() => setGuideTab('bike')}
                className={`text-xs font-bold pb-2 border-b-2 transition-all cursor-pointer ${
                  guideTab === 'bike' 
                    ? 'border-cyan-600 text-cyan-600' 
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Cadastro da Bike (Print 1 & 2)
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('biometry')}
                className={`text-xs font-bold pb-2 border-b-2 transition-all cursor-pointer ${
                  guideTab === 'biometry' 
                    ? 'border-cyan-600 text-cyan-600' 
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Ficha Antropométrica (Print 3 & 4)
              </button>
            </div>

            {/* List of Fields */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {(guideTab === 'bike' ? [
                { key: 'stack', label: 'STACK (CENTRO P/ GUIDÃO H)' },
                { key: 'reach', label: 'REACH (CENTRO P/ GUIDÃO V)' },
                { key: 'stemLength', label: 'MESA / AVANÇO' },
                { key: 'saddleHeight', label: 'ALTURA DO SELIM' },
                { key: 'saddleSetback', label: 'RECUO DO SELIM' },
                { key: 'crankLength', label: 'PEDIVELA' },
                { key: 'handlebarWidth', label: 'LARGURA DO GUIDÃO' },
                { key: 'handlebarHeight', label: 'ALTURA DO GUIDÃO' },
              ] : [
                { key: 'height', label: 'ALTURA TOTAL' },
                { key: 'inseam', label: 'CAVALO / INSEAM' },
                { key: 'torso', label: 'TRONCO / TORSO' },
                { key: 'arm', label: 'COMPRIMENTO DO BRAÇO' },
                { key: 'forearm', label: 'ANTEBRAÇO' },
                { key: 'shoulder', label: 'LARGURA DO OMBRO' },
                { key: 'firstMetatarsal', label: '1º METATARSO (PONTA AO DEDÃO)' },
              ]).map((field) => {
                const imgBase64 = customImages[field.key];
                return (
                  <div key={field.key} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 flex items-center justify-between gap-4 transition hover:shadow-2xs">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-750 text-xs truncate uppercase tracking-tight">{field.label}</span>
                        {imgBase64 ? (
                          <span className="bg-emerald-50 text-emerald-600 text-[8px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-100 uppercase shrink-0">
                            Customizado
                          </span>
                        ) : (
                          <span className="bg-slate-200/60 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase shrink-0">
                            Padrão
                          </span>
                        )}
                      </div>
                      
                      {/* Upload and Reset buttons */}
                      <div className="flex items-center gap-2">
                        <label className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold py-1 px-2 rounded-lg text-[9px] transition cursor-pointer flex items-center gap-1 select-none w-fit border border-slate-200 shadow-3xs">
                          <UploadCloud className="w-3.5 h-3.5 text-cyan-600" />
                          <span>Selecionar Imagem</span>
                          <input 
                            type="file" 
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 5 * 1024 * 1024) {
                                  setErrorMsg('O tamanho do arquivo excede o limite de 5MB.');
                                  return;
                                }
                                const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
                                if (!validTypes.includes(file.type)) {
                                  setErrorMsg('Formato inválido. Selecione uma imagem (PNG, JPG, SVG).');
                                  return;
                                }
                                const reader = new FileReader();
                                reader.onload = async (ev) => {
                                  const base64 = ev.target?.result as string;
                                  const updated = { ...customImages, [field.key]: base64 };
                                  setCustomImages(updated);
                                  try {
                                    await onSaveSettings({
                                      ...settings,
                                      customImages: updated
                                    });
                                    setSuccessMsg(`Imagem de apoio para "${field.label}" atualizada com sucesso!`);
                                    setTimeout(() => setSuccessMsg(''), 4000);
                                  } catch (err) {
                                    setErrorMsg('Erro ao salvar as configurações.');
                                  }
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>

                        {imgBase64 && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (confirm(`Deseja remover a imagem de apoio customizada para "${field.label}"?`)) {
                                const updated = { ...customImages };
                                delete updated[field.key];
                                setCustomImages(updated);
                                try {
                                  await onSaveSettings({
                                    ...settings,
                                    customImages: updated
                                  });
                                  setSuccessMsg(`Imagem restaurada para o padrão com sucesso.`);
                                  setTimeout(() => setSuccessMsg(''), 4000);
                                } catch (err) {
                                  setErrorMsg('Erro ao salvar as configurações.');
                                }
                              }
                            }}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 px-2 py-1 rounded-lg transition text-[9px] flex items-center gap-0.5 font-bold cursor-pointer border border-rose-100"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remover</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Preview Thumbnail */}
                    <div className="w-11 h-11 rounded-lg border border-slate-200 bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center p-0.5 relative">
                      {imgBase64 ? (
                        <img 
                          src={imgBase64} 
                          alt="Thumbnail" 
                          className="w-full h-full object-contain rounded" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="text-[9px] text-slate-500 font-mono font-bold">
                          {field.key.substring(0, 3).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SMTP configurations card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6 text-slate-800">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <Mail className="w-5 h-5 text-cyan-600" />
              <h3 className="font-bold text-slate-800 text-lg">Configurações de E-mail (SMTP)</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Configure o servidor SMTP de saída seguro para o envio eletrônico de links de recuperação de senha aos profissionais da equipe Sportix.
            </p>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Servidor SMTP Host</label>
                  <input
                    type="text"
                    placeholder="mail.sportix.com.br"
                    value={smtpHost}
                    onChange={(e) => setSmtpHost(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Porta</label>
                  <input
                    type="text"
                    placeholder="465"
                    value={smtpPort}
                    onChange={(e) => setSmtpPort(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase font-semibold">Usuário Autenticado (E-mail)</label>
                  <input
                    type="email"
                    placeholder="suporte@sportix.com.br"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-semibold text-slate-500">Senha de SMTP</label>
                  <input
                    type="password"
                    placeholder="••••••••••••••"
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase font-semibold">Responder-para (E-mail de envio)</label>
                  <input
                    type="email"
                    placeholder="suporte@sportix.com.br"
                    value={smtpFrom}
                    onChange={(e) => setSmtpFrom(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="smtp-secure-check"
                  checked={smtpSecure}
                  onChange={(e) => setSmtpSecure(e.target.checked)}
                  className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
                />
                <label htmlFor="smtp-secure-check" className="text-xs font-semibold text-slate-650 select-none cursor-pointer">
                  Utilizar SSL/TLS Seguro (Porta 465)
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={handleSaveSmtpSettings}
                className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-slate-950 font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs text-white"
              >
                <FileCheck2 className="w-4 h-4" />
                Salvar SMTP
              </button>
              <button
                onClick={handleTestSmtpConnection}
                disabled={testingSmtp}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer flex items-center justify-center"
              >
                {testingSmtp ? 'Testando...' : 'Testar SMTP'}
              </button>
            </div>
          </div>

          {/* Backup e Restauração de Dados */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6 text-slate-800">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <Database className="w-5 h-5 text-cyan-600" />
              <h3 className="font-bold text-slate-800 text-lg">Backup e Restauração de Dados</h3>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Exporte todo o banco de dados do sistema (clientes, bicicletas, fitters, sessões e configurações) para fazer backups preventivos ou restaurar dados anteriormente salvos.
            </p>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleExportDb}
                className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-3 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                Exportar Banco de Dados (db.json)
              </button>

              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50 space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Restaurar Banco de Dados</span>
                <p className="text-[11px] text-slate-500">Selecione o arquivo de backup <code>db.json</code> para sobrescrever totalmente o banco local:</p>
                
                <input
                  type="file"
                  id="db-file-import"
                  accept=".json"
                  onChange={handleImportDb}
                  className="hidden"
                />
                <label
                  htmlFor="db-file-import"
                  className={`w-full bg-white hover:bg-indigo-50 border border-slate-200 text-cyan-700 font-bold py-2.5 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer select-none ${importingDb ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <UploadCloud className="w-4 h-4 text-cyan-600" />
                  {importingDb ? 'Importando...' : 'Selecionar e Importar Backup (.json)'}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
