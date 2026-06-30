/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Bike, 
  Settings, 
  Sliders, 
  CheckCircle2, 
  X,
  Compass,
  FileCheck2,
  AlertCircle,
  HelpCircle,
  Upload
} from 'lucide-react';
import { Bicycle, Client } from '../types';
import BikeGeometrySvg from './BikeGeometrySvg';

// @ts-ignore
import bikeStackImg from '../assets/images/bike_stack_1781800495452.jpg';
// @ts-ignore
import bikeReachImg from '../assets/images/bike_reach_1781800507172.jpg';
// @ts-ignore
import bikeStemLengthImg from '../assets/images/bike_stem_length_1781800421089.jpg';
// @ts-ignore
import bikeSaddleHeightImg from '../assets/images/bike_saddle_height_1781800433470.jpg';
// @ts-ignore
import bikeSaddleSetbackImg from '../assets/images/bike_saddle_setback_1781800445370.jpg';
// @ts-ignore
import bikeCrankLengthImg from '../assets/images/bike_crank_length_1781800457381.jpg';
// @ts-ignore
import bikeHandlebarWidthImg from '../assets/images/bike_handlebar_width_1781800469118.jpg';
// @ts-ignore
import bikeHandlebarHeightImg from '../assets/images/bike_handlebar_height_1781800479439.jpg';

const GEOMETRY_IMAGES: Record<string, string> = {
  stack: bikeStackImg,
  reach: bikeReachImg,
  stemLength: bikeStemLengthImg,
  saddleHeight: bikeSaddleHeightImg,
  saddleSetback: bikeSaddleSetbackImg,
  crankLength: bikeCrankLengthImg,
  handlebarWidth: bikeHandlebarWidthImg,
  handlebarHeight: bikeHandlebarHeightImg,
};

interface BikeManagerProps {
  bicycles: Bicycle[];
  clients: Client[];
  onAddBicycle: (bike: Omit<Bicycle, 'id'>) => void;
  onUpdateBicycle: (id: string, bike: Partial<Bicycle>) => void;
  onDeleteBicycle: (id: string) => void;
  settings?: any;
  onSaveSettings?: (updated: any) => Promise<void> | void;
}

interface GeometryHelperProps {
  title: string;
  desc: string;
  ascii: string;
  align?: 'left' | 'right' | 'center';
  type?: string;
  customImages?: Record<string, string>;
  settings?: any;
  onSaveSettings?: (updated: any) => Promise<void> | void;
}

function GeometryHelper({ title, desc, ascii, align = 'center', type, customImages, settings, onSaveSettings }: GeometryHelperProps) {
  const [isOpen, setIsOpen] = useState(false);
  const imageSrc = type ? GEOMETRY_IMAGES[type] : undefined;
  const customImage = type && customImages?.[type];
  return (
    <span className="group relative inline-block select-none ml-1">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          setIsOpen(true);
        }}
        className="text-cyan-500 hover:text-cyan-400 cursor-pointer flex items-center justify-center p-0.5 rounded-full focus:outline-none transition-all duration-150 hover:scale-115"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {/* Subtle hover info tooltip */}
      <span className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-48 bg-slate-900 border border-slate-800 text-[10px] text-center text-cyan-300 py-1.5 px-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-[9999] whitespace-nowrap shadow-lg">
        Clique para ver guia de medição
      </span>

      {/* Modal Guide */}
      {isOpen && createPortal(
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 transition-all duration-205"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setIsOpen(false);
          }}
        >
          <div 
            className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto text-left"
            onClick={(e) => e.stopPropagation()} // Prevent close on card click
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-cyan-500/15 pb-3">
              <span className="font-bold text-cyan-400 flex items-center gap-2 font-sans normal-case text-base">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                Guia: {title}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setIsOpen(false);
                }}
                className="text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 p-2 rounded-xl transition cursor-pointer focus:outline-none"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Description */}
            <p className="text-slate-200 font-sans text-sm leading-relaxed normal-case">
              {desc}
            </p>

            {/* Realistic Image Showcase (with support for admin uploaded custom images) */}
            {customImage ? (
              <div className="bg-white rounded-2xl border-2 border-cyan-500/10 p-2 flex items-center justify-center overflow-hidden shadow-inner max-h-64">
                <img 
                  src={customImage} 
                  alt={title} 
                  className="max-h-60 w-auto object-contain rounded-xl select-none" 
                  referrerPolicy="no-referrer" 
                />
              </div>
            ) : type ? (
              <div className="bg-white rounded-2xl border-2 border-cyan-500/10 p-2 flex items-center justify-center overflow-hidden shadow-inner">
                <BikeGeometrySvg type={type} className="w-full h-44" theme="illustration" />
              </div>
            ) : imageSrc ? (
              <div className="bg-white rounded-2xl border-2 border-cyan-500/10 p-2 flex items-center justify-center overflow-hidden shadow-inner max-h-64">
                <img 
                  src={imageSrc} 
                  alt={title} 
                  className="max-h-60 w-auto object-contain rounded-xl select-none" 
                  referrerPolicy="no-referrer" 
                  onError={(e) => {
                    // Fallback to show an elegant placeholder or icon if load fails
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=500&auto=format&fit=crop';
                  }}
                />
              </div>
            ) : null}

            {/* Direct Image Upload inside Helper */}
            {onSaveSettings && type && (
              <div className="border-t border-slate-800/60 pt-3 mt-1 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Customizar Imagem</span>
                  {customImage && (
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        if (confirm(`Remover imagem customizada de "${title}" e voltar ao padrão?`)) {
                          const updatedCustomImages = { ...(customImages || {}) };
                          delete updatedCustomImages[type];
                          try {
                            await onSaveSettings({
                              ...settings,
                              customImages: updatedCustomImages
                            });
                          } catch (err) {
                            console.error(err);
                          }
                        }
                      }}
                      className="text-[10px] text-rose-400 hover:text-rose-300 transition font-bold"
                    >
                      Resetar p/ Padrão
                    </button>
                  )}
                </div>
                
                <label className="bg-slate-800 hover:bg-slate-750 border border-slate-700 text-cyan-400 hover:text-cyan-300 font-extrabold py-2 px-3 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-2 select-none shadow-sm">
                  <Upload className="w-4 h-4 text-cyan-500" />
                  <span>{customImage ? 'Substituir Imagem do Guia' : 'Enviar Imagem do Guia'}</span>
                  <input 
                    type="file" 
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                          alert('O tamanho do arquivo excede o limite de 5MB.');
                          return;
                        }
                        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
                        if (!validTypes.includes(file.type)) {
                          alert('Formato inválido. Selecione uma imagem (PNG, JPG, SVG).');
                          return;
                        }
                        const reader = new FileReader();
                        reader.onload = async (ev) => {
                          const base64 = ev.target?.result as string;
                          const updatedCustomImages = { ...(customImages || {}), [type]: base64 };
                          try {
                            await onSaveSettings({
                              ...settings,
                              customImages: updatedCustomImages
                            });
                          } catch (err) {
                            alert('Erro ao salvar imagem customizada.');
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              </div>
            )}

            {/* ASCII visualization representation */}
            {ascii && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Esquema Técnico:</span>
                <pre className="font-mono text-[10px] leading-[13px] text-cyan-300 bg-slate-950 border border-slate-850 py-2.5 px-3.5 rounded-2xl select-none normal-case overflow-x-auto">
                  {ascii}
                </pre>
              </div>
            )}

            {/* Practical tip box */}
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-4 text-xs text-cyan-300 leading-relaxed font-sans normal-case">
              <span className="font-bold text-cyan-400 block mb-1">💡 Dica Prática:</span>
              Use uma trena ou fita métrica de precisão. Certifique-se de posicionar a bicicleta em nível para que as medidas horizontais (Reach, Recuo) e verticais (Stack, Altura) não fiquem distorcidas.
            </div>

            {/* Action buttons */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setIsOpen(false);
                }}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-bold py-2.5 px-6 rounded-2xl transition-all shadow-lg shadow-cyan-500/20 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
              >
                Entendi, Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </span>
  );
}

export default function BikeManager({
  bicycles,
  clients,
  onAddBicycle,
  onUpdateBicycle,
  onDeleteBicycle,
  settings,
  onSaveSettings
}: BikeManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const customImages = settings?.customImages || {};

  // Form states
  const [clientId, setClientId] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [size, setSize] = useState('');
  const [stack, setStack] = useState<number | ''>('');
  const [reach, setReach] = useState<number | ''>('');
  const [stemLength, setStemLength] = useState<number | ''>('');
  const [saddleHeight, setSaddleHeight] = useState<number | ''>('');
  const [saddleSetback, setSaddleSetback] = useState<number | ''>('');
  const [crankLength, setCrankLength] = useState<number | ''>('');
  const [handlebarWidth, setHandlebarWidth] = useState<number | ''>('');
  const [handlebarHeight, setHandlebarHeight] = useState<number | ''>('');
  const [pedalType, setPedalType] = useState<Bicycle['pedalType']>('Speed');
  const [shoeType, setShoeType] = useState<Bicycle['shoeType']>('Speed');
  const [category, setCategory] = useState<'Speed/Road' | 'MTB' | 'Gravel' | 'Triathlon'>('Speed/Road');
  const [photoUrl, setPhotoUrl] = useState('');
  const [serialNumber, setSerialNumber] = useState('');

  const [activeTab, setActiveTab] = useState<'list' | 'learn'>('list');
  const [errorMsg, setErrorMsg] = useState('');

  const openAddModal = () => {
    setClientId(clients[0]?.id || '');
    setBrand('');
    setModel('');
    setYear(new Date().getFullYear());
    setSize('');
    setCategory('Speed/Road');
    setStack('');
    setReach('');
    setStemLength('');
    setSaddleHeight('');
    setSaddleSetback('');
    setCrankLength('');
    setHandlebarWidth('');
    setHandlebarHeight('');
    setPedalType('Speed');
    setShoeType('Speed');
    setPhotoUrl('');
    setSerialNumber('');
    setErrorMsg('');
    setEditingId(null);
    setIsAdding(true);
  };

  const openEditModal = (bike: Bicycle) => {
    setClientId(bike.clientId);
    setBrand(bike.brand);
    setModel(bike.model);
    setYear(bike.year);
    setSize(bike.size);
    setCategory(bike.category || 'Speed/Road');
    setStack(bike.stack ?? '');
    setReach(bike.reach ?? '');
    setStemLength(bike.stemLength ?? '');
    setSaddleHeight(bike.saddleHeight ?? '');
    setSaddleSetback(bike.saddleSetback ?? '');
    setCrankLength(bike.crankLength ?? '');
    setHandlebarWidth(bike.handlebarWidth ?? '');
    setHandlebarHeight(bike.handlebarHeight ?? '');
    setPedalType(bike.pedalType);
    setShoeType(bike.shoeType);
    setPhotoUrl(bike.photoUrl || '');
    setSerialNumber(bike.serialNumber || '');
    setErrorMsg('');
    setEditingId(bike.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !brand || !model || !size) {
      setErrorMsg('Preencha ao menos o Proprietário, Marca, Modelo e Tamanho.');
      return;
    }

    const payload = {
      clientId,
      brand,
      model,
      year: Number(year),
      size,
      category,
      stack: stack !== '' ? Number(stack) : undefined,
      reach: reach !== '' ? Number(reach) : undefined,
      stemLength: stemLength !== '' ? Number(stemLength) : undefined,
      saddleHeight: saddleHeight !== '' ? Number(saddleHeight) : undefined,
      saddleSetback: saddleSetback !== '' ? Number(saddleSetback) : undefined,
      crankLength: crankLength !== '' ? Number(crankLength) : undefined,
      handlebarWidth: handlebarWidth !== '' ? Number(handlebarWidth) : undefined,
      handlebarHeight: handlebarHeight !== '' ? Number(handlebarHeight) : undefined,
      pedalType,
      shoeType,
      photoUrl,
      serialNumber
    };

    if (editingId) {
      onUpdateBicycle(editingId, payload);
    } else {
      onAddBicycle(payload);
    }

    setIsAdding(false);
  };

  const filteredBikes = bicycles.filter(b => {
    const client = clients.find(c => c.id === b.clientId);
    const searchString = `${b.brand} ${b.model} ${client?.name || ''}`.toLowerCase();
    return searchString.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-white border border-slate-100 rounded-2xl gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Garagem de Bicicletas</h2>
          <p className="text-xs text-slate-400">Gerenciamento geométrico das bikes registradas pelo estúdio</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <div className="bg-slate-100 p-1 rounded-xl flex">
            <button 
              onClick={() => setActiveTab('list')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeTab === 'list' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Lista de Bikes
            </button>
            <button 
              onClick={() => setActiveTab('learn')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${activeTab === 'learn' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Glossário Geométrico
            </button>
          </div>
          <button
            onClick={openAddModal}
            className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5 cursor-pointer ml-auto"
          >
            <Plus className="w-4.5 h-4.5" />
            Cadastrar Bike
          </button>
        </div>
      </div>

      {activeTab === 'list' ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar por marca, modelo ou proprietário..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
            />
          </div>

          {/* Table list of bikes */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest pb-3">
                  <th className="pb-3 px-2">Bicicleta</th>
                  <th className="pb-3">Proprietário</th>
                  <th className="pb-3">Tamanho / Ano</th>
                  <th className="pb-3 font-mono text-center">Stack / Reach</th>
                  <th className="pb-3 font-mono text-center">Saddle H / Setback</th>
                  <th className="pb-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                 {filteredBikes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400 text-sm">
                      Nenhuma bicicleta cadastrada nesta unidade.
                    </td>
                  </tr>
                ) : (
                  filteredBikes.map((bike) => {
                    const client = clients.find(c => c.id === bike.clientId);
                    return (
                      <tr key={bike.id} className="hover:bg-slate-55/40 transition">
                        <td className="py-4 px-2">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-10 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                              {bike.photoUrl ? (
                                <img src={bike.photoUrl} alt={`${bike.brand} ${bike.model}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <Bike className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-800">{bike.brand}</span>
                                <span className="text-slate-600 font-medium">{bike.model}</span>
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                <span className="inline-block px-2 py-0.5 text-[9px] font-bold bg-slate-100 text-slate-700 rounded-md">
                                  🚲 {bike.category || 'Speed/Road'}
                                </span>
                                {bike.serialNumber && (
                                  <span className="inline-block px-2 py-0.5 text-[9px] font-mono text-slate-500 bg-slate-50 border border-slate-150 rounded-md">
                                    S/N: {bike.serialNumber}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 font-semibold text-slate-700">
                          {client ? client.name : 'Não vinculado'}
                        </td>
                        <td className="py-4 text-xs text-slate-500">
                          Tam: <span className="font-bold text-slate-700">{bike.size}</span> | Ano {bike.year}
                        </td>
                        <td className="py-4 text-center font-mono text-xs text-slate-600">
                          {bike.stack ? `${bike.stack} mm` : '-'} / {bike.reach ? `${bike.reach} mm` : '-'}
                        </td>
                        <td className="py-4 text-center font-mono text-xs text-slate-600">
                          {bike.saddleHeight ? `${bike.saddleHeight} mm` : '-'} / {bike.saddleSetback ? `${bike.saddleSetback} mm` : '-'}
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(bike)}
                              className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-2 rounded-lg transition cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Deseja remover o registro geométrico desta ${bike.brand} ${bike.model}?`)) {
                                  onDeleteBicycle(bike.id);
                                }
                              }}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-2 rounded-lg transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Explanatory geometry glossaries with interactive dynamic SVG outline! */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-7 space-y-6">
            <h3 className="font-bold text-slate-800 text-lg">Parâmetros Principais de Geometria</h3>
            
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                <span className="font-bold text-sm text-cyan-600 font-mono">STACK (Eixo Y)</span>
                <p className="text-xs text-slate-400">Distância vertical medida entre o centro do movimento central e o ponto superior do tubo de caixa de direção (head-tube).</p>
                <p className="text-xs text-slate-600 font-medium">Relevância: Determina a altura base do guidão. Bike de Speed possui stack menor, gerando postura aerodinâmica.</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                <span className="font-bold text-sm text-amber-500 font-mono">REACH (Eixo X)</span>
                <p className="text-xs text-slate-400">Distância horizontal constante desenhada do centro do movimento central até a projeção do tubo de caixa de direção.</p>
                <p className="text-xs text-slate-600 font-medium">Relevância: Define o alcance natural do tronco do ciclista pré-ajuste da mesa e do selim.</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                <span className="font-bold text-sm text-emerald-600 font-mono">ALTURA DO SELIM (SADDLE HEIGHT)</span>
                <p className="text-xs text-slate-400">Distância em linha reta do centro do movimento central ao topo médio do selim.</p>
                <p className="text-xs text-slate-600 font-medium">Relevância: Tem influência direta no ângulo do joelho de flexão. Regulado principalmente pela fórmula de Lemond.</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl space-y-1">
                <span className="font-bold text-sm text-pink-600 font-mono">RECUO DO SELIM (SETBACK)</span>
                <p className="text-xs text-slate-400">Afastamento horizontal do bico anterior do selim em relação ao marco perpendicular do movimento central.</p>
                <p className="text-xs text-slate-600 font-medium">Relevância: Distribui o peso do ciclista entre os ombros e a pelve, influenciando no alinhamento do joelho (fórmula Holmes).</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xs border border-slate-800 lg:col-span-5 flex flex-col justify-between relative overflow-hidden">
            <div>
              <h3 className="font-bold text-white text-lg mb-2 flex items-center gap-2">
                <Compass className="w-5 h-5 text-cyan-400" />
                Vetor Biomecânico
              </h3>
              <p className="text-xs text-slate-400 mb-6">Gráfico demonstrativo de medições ortogonais</p>
            </div>

            {/* Glowing CAD-like SVG bicycle design vector showing geometry markers */}
            <div className="flex items-center justify-center py-6">
              <svg viewBox="0 0 300 220" className="w-full max-w-[280px] h-auto stroke-slate-500 stroke-2 fill-none">
                {/* Wheels */}
                <circle cx="50" cy="160" r="35" className="stroke-slate-700 stroke-2" />
                <circle cx="230" cy="160" r="35" className="stroke-slate-700 stroke-2" />
                <circle cx="50" cy="160" r="3" className="fill-slate-600 stroke-none" />
                <circle cx="230" cy="160" r="3" className="fill-slate-600 stroke-none" />

                {/* Bottom Bracket Movimento central */}
                <circle cx="140" cy="160" r="8" className="stroke-cyan-400 stroke-2 fill-slate-800" />

                {/* Frame Tubes */}
                {/* Rear stay */}
                <line x1="50" y1="160" x2="140" y2="160" className="stroke-slate-600" />
                <line x1="50" y1="160" x2="120" y2="85" className="stroke-slate-600" />
                {/* Seat tube */}
                <line x1="140" y1="160" x2="120" y2="85" className="stroke-amber-500 stroke-2" />
                {/* Down tube */}
                <line x1="140" y1="160" x2="185" y2="90" className="stroke-slate-600" />
                {/* Top tube */}
                <line x1="120" y1="85" x2="185" y2="90" className="stroke-slate-600" />
                {/* Fork */}
                <line x1="185" y1="90" x2="230" y2="160" className="stroke-slate-600" />

                {/* Headtube extension box */}
                <circle cx="185" cy="90" r="3" className="fill-cyan-400 stroke-none" />

                {/* Saddle Post and Saddle */}
                <line x1="120" y1="85" x2="108" y2="50" className="stroke-emerald-400 stroke-3" />
                <path d="M 88 50 L 123 50 L 118 45 Z" className="fill-emerald-400 stroke-none" />

                {/* Stem and Handlebar */}
                <line x1="185" y1="90" x2="195" y2="75" className="stroke-pink-400 stroke-3" />
                <circle cx="195" cy="75" r="4" className="fill-pink-400 stroke-none" />

                {/* Stack (Vertical projection) */}
                <line x1="140" y1="160" x2="140" y2="90" className="stroke-cyan-400/40 stroke-dashed stroke-1" />
                <line x1="140" y1="90" x2="185" y2="90" className="stroke-cyan-400/40 stroke-dashed stroke-1" />
                {/* Stack dimension arrow */}
                <path d="M 140 160 L 140 90" className="stroke-cyan-400 stroke-[1.5px] marker-end" />
                
                {/* Reach (Horizontal projection) */}
                <path d="M 140 90 L 185 90" className="stroke-amber-400 stroke-[1.5px]" />

                {/* Annotations text overlay */}
                <text x="145" y="85" className="fill-amber-400 font-mono text-[9px] font-bold">REACH</text>
                <text x="95" y="125" className="fill-cyan-400 font-mono text-[9px] font-bold rotate-90">STACK</text>
              </svg>
            </div>

            <div className="bg-slate-800 p-3.5 rounded-xl text-center">
              <span className="text-[11px] text-slate-300 font-medium">Representação diagramática dos vetores ortogonais.</span>
            </div>
          </div>
        </div>
      )}

      {/* Adding / Editing Modal */}
      {isAdding && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in cursor-pointer"
          onClick={() => setIsAdding(false)}
        >
          <div 
            className="bg-white w-full max-w-2xl rounded-2xl border border-slate-100 shadow-xl overflow-hidden cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-slate-950 text-white p-5 flex justify-between items-center bg-gradient-to-r from-blue-950 to-slate-900">
              <h3 className="font-bold text-lg">
                {editingId ? 'Editar Detalhes Geométricos da Bicicleta' : 'Registrar Nova Bicicleta na Oficina'}
              </h3>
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
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
              {errorMsg && (
                <div className="bg-red-50 text-red-600 p-3.5 rounded-xl text-xs flex items-center gap-2 border border-red-100">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Bike Photo Field */}
              <div className="flex flex-col items-center justify-center pb-3 border-b border-slate-100">
                <label className="text-xs font-bold text-slate-500 uppercase mb-2">Foto da Bicicleta</label>
                <div className="relative group w-full max-w-sm h-36 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center shadow-inner hover:border-cyan-500 transition-colors">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Preview da Bike" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Bike className="w-8 h-8 text-slate-400 group-hover:text-cyan-500 transition-colors" />
                      <span className="text-xs text-slate-400">Clique para inserir foto da bike</span>
                    </div>
                  )}
                  <label className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition text-white text-xs font-bold">
                    <span>Alterar Foto</span>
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

              {/* Step 1: Owner and Basic specs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Proprietário (Ciclista) *</label>
                  <select
                    title="Selecione o Ciclista correspondente"
                    required
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">Selecione um cliente...</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.cpf})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Número de Série (Chassi)</label>
                  <input
                    type="text"
                    placeholder="Ex: SZ1234567890X"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Tamanho do Quadro *</label>
                  {category === 'MTB' ? (
                    <select
                      required
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    >
                      <option value="">Selecione o tamanho MTB de quadro...</option>
                      <option value="15.5">15,5"</option>
                      <option value="17">17"</option>
                      <option value="18.5">18,5"</option>
                      <option value="19">19"</option>
                      <option value="21">21"</option>
                      <option value="23">23"</option>
                      <option value="Outro">Outro tamanho (digitar)...</option>
                    </select>
                  ) : (
                    <select
                      required
                      value={size}
                      onChange={(e) => setSize(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    >
                      <option value="">Selecione o tamanho Road/Speed de quadro...</option>
                      <option value="47">47 cm</option>
                      <option value="48">48 cm</option>
                      <option value="50">50 cm</option>
                      <option value="52">52 cm</option>
                      <option value="54">54 cm</option>
                      <option value="56">56 cm</option>
                      <option value="58">58 cm</option>
                      <option value="60">60 cm</option>
                      <option value="Outro">Outro tamanho (digitar)...</option>
                    </select>
                  )}
                  {/* Custom size input fallback */}
                  {(!['15.5', '17', '18.5', '19', '21', '23', '47', '48', '50', '52', '54', '56', '58', '60', ''].includes(size)) && (
                    <div className="mt-1 flex items-center gap-2 animate-fade-in">
                      <input
                        type="text"
                        required
                        placeholder="Digite o tamanho personalizado (ex: 55, 16.5, M)"
                        value={size === 'Outro' ? '' : size}
                        onChange={(e) => setSize(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setSize('')}
                        className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg py-1.5 px-2.5 font-bold transition shrink-0 cursor-pointer"
                      >
                        Limpar
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Marca *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Specialized, Trek, Scott"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Modelo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Tarmac SL7, Supercaliber"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Modalidade</label>
                  <select
                    title="Modalidade / Tipo de Bike"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="Speed/Road">Speed/Road</option>
                    <option value="MTB">MTB</option>
                    <option value="Gravel">Gravel</option>
                    <option value="Triathlon">Triathlon</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Ano de Fabricação</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <hr className="border-slate-100 my-2" />

              {/* Step 2: Advanced Geometry Parameters in MM */}
              <div className="space-y-2">
                <h4 className="font-bold text-sm text-slate-700">Dimensões Geométricas Atuais (milímetros - mm)</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      STACK (Centro p/ Guidão H - mm)
                      <GeometryHelper 
                        title="Stack" 
                        desc="Distância vertical entre o centro do movimento central e o topo do tubo da caixa de direção. Define a altura da frente do quadro." 
                        ascii={`(Direção) [D]────┐\n           │     │\n           │     │ <─ STACK (Vertical)\n           │     │\n (Mov.C.)  └────[C]`} 
                        align="right"
                        type="stack"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 541"
                      value={stack}
                      onChange={(e) => setStack(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      REACH (Centro p/ Guidão V - mm)
                      <GeometryHelper 
                        title="Reach" 
                        desc="Distância horizontal entre o centro do movimento central e o topo da caixa de direção. Mede o alcance do quadro sem contar a mesa." 
                        ascii={`(Direção) [D] <── REACH (Horiz.) ──┐\n                                   │\n                                  [C] (Mov.C.)`} 
                        align="right"
                        type="reach"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 384"
                      value={reach}
                      onChange={(e) => setReach(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      Mesa/Avanço (mm)
                      <GeometryHelper 
                        title="Mesa / Avanço" 
                        desc="Comprimento da mesa. Meça de centro-a-centro: do parafuso da tampa da caixa de direção até o centro de fixação do guidão." 
                        ascii={`(Garfo) ─ (•)══════════(•) ─ (Guidão)\n            ^─── COMPRIMENTO ───^`} 
                        align="left"
                        type="stemLength"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 100"
                      value={stemLength}
                      onChange={(e) => setStemLength(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      Alt. Selim (mm)
                      <GeometryHelper 
                        title="Altura do Selim" 
                        desc="Distância ao longo do tubo de selim: partindo do centro do movimento central até a superfície superior média do selim." 
                        ascii={`      [Selim] ═══\n         /\n        / <── ALTURA (Linear)\n       /\n     [C] (Mov. Central)`} 
                        align="left"
                        type="saddleHeight"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 730"
                      value={saddleHeight}
                      onChange={(e) => setSaddleHeight(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      Recuo Selim (mm)
                      <GeometryHelper 
                        title="Recuo do Selim" 
                        desc="Distância horizontal entre a ponta anterior do selim e a linha vertical imaginária que passa pelo centro do movimento central." 
                        ascii={`     [Selim] ════ <─ RECUO (Horizontal)\n                | \n                | \n               [C] (Mov. Central)`} 
                        align="right"
                        type="saddleSetback"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 50"
                      value={saddleSetback}
                      onChange={(e) => setSaddleSetback(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                    {saddleSetback !== '' && Number(saddleSetback) > 150 && (
                      <p className="text-[10px] text-amber-500 font-medium leading-tight mt-1">
                        ⚠️ Valor muito alto! No bike fit, o recuo do selim em relação ao movimento central (BB) costuma ficar entre 20mm e 100mm. Verifique se não mediu em centímetros (e.g. 60cm em vez de 60mm) ou se não mediu a distância do selim até o guidão.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      Pedivela (mm)
                      <GeometryHelper 
                        title="Comprimento do Pedivela" 
                        desc="Distância entre o centro de rotação do movimento central e o centro do eixo do pedal. Esta medida está gravada no verso do braço." 
                        ascii={`(Mov.C.) [C]═══════════[P] (Pedal)\n          ^── PEDIVELA ──^`} 
                        align="right"
                        type="crankLength"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="type"
                      placeholder="Ex: 172.5"
                      value={crankLength}
                      onChange={(e) => setCrankLength(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      Larg. Guidão (mm)
                      <GeometryHelper 
                        title="Largura do Guidão" 
                        desc="Speed/Road: meça centro-a-centro do tubo na área dos trocadores. MTB: meça a largura total da barra de ponta a ponta." 
                        ascii={`   (Extremo) [•]======================[•]\n                ^─── LARGURA total ───^`} 
                        align="left"
                        type="handlebarWidth"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 420"
                      value={handlebarWidth}
                      onChange={(e) => setHandlebarWidth(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      Alt. Guidão (mm)
                      <GeometryHelper 
                        title="Altura do Guidão" 
                        desc="Distância vertical paralela partindo do solo (ou do plano horizontal de referência) até a linha central do guidão." 
                        ascii={`               [Guidão] ===\n                  │\n                  │ <── ALTURA (Vertical)\n                  │\n             ============= (Solo)`} 
                        align="left"
                        type="handlebarHeight"
                        customImages={customImages}
                        settings={settings}
                        onSaveSettings={onSaveSettings}
                      />
                    </label>
                    <input
                      type="number"
                      placeholder="Ex: 910"
                      value={handlebarHeight}
                      onChange={(e) => setHandlebarHeight(e.target.value !== '' ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Step 3: Pedals and Shoes */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Tipo de Pedal</label>
                  <select
                    title="Selecione o tipo de pedal"
                    value={pedalType}
                    onChange={(e) => setPedalType(e.target.value as Bicycle['pedalType'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="Speed">Clip Speed (SPD-SL, Look, Speedplay)</option>
                    <option value="MTB">Clip MTB (SPD, CrankBrothers)</option>
                    <option value="Flat">Plataforma (Sem Clip)</option>
                    <option value="Outro">Outro sistema</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Tipo de Sapatilha</label>
                  <select
                    title="Selecione o tipo de sapatilha"
                    value={shoeType}
                    onChange={(e) => setShoeType(e.target.value as Bicycle['shoeType'])}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="Speed">Sapatilha Road / Speed</option>
                    <option value="MTB">Sapatilha Mountain Bike</option>
                    <option value="Gravel">Sapatilha Gravel</option>
                    <option value="Flat">Sapatilha Flat (Sem travessa)</option>
                    <option value="Tenis">Tênis (Sem sapatilha / tradicional)</option>
                    <option value="Outra">Outra</option>
                  </select>
                </div>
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
                  Registrar Especificações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
