/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Users, 
  Bike, 
  Activity, 
  ShieldAlert, 
  ChevronRight, 
  ChevronLeft, 
  Camera, 
  Upload, 
  Compass, 
  CheckCircle,
  HelpCircle,
  TrendingDown,
  Wand2,
  AlertCircle,
  Save,
  Check,
  RotateCcw,
  Video,
  Smartphone,
  QrCode,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  X,
  Sparkles,
  FileCheck2,
  Wrench
} from 'lucide-react';
import { Client, Bicycle, JointLandmarks, AngleCalculations, FitRecommendation, FitSession } from '../types';
import BikeGeometrySvg from './BikeGeometrySvg';

// @ts-ignore
import authHeightImg from '../assets/images/anthropometry_height_1781804380900.jpg';
// @ts-ignore
import authInseamImg from '../assets/images/anthropometry_inseam_1781804392377.jpg';
// @ts-ignore
import authTorsoImg from '../assets/images/anthropometry_torso_1781804404498.jpg';
// @ts-ignore
import authArmImg from '../assets/images/anthropometry_arm_1781804415954.jpg';
// @ts-ignore
import authForearmImg from '../assets/images/anthropometry_forearm_1781804426803.jpg';
// @ts-ignore
import authShoulderImg from '../assets/images/anthropometry_shoulder_1781804437587.jpg';

const BIOMETRY_IMAGES: Record<string, string> = {
  height: authHeightImg,
  inseam: authInseamImg,
  torso: authTorsoImg,
  arm: authArmImg,
  forearm: authForearmImg,
  shoulder: authShoulderImg,
};

interface BiometryHelperProps {
  title: string;
  desc: string;
  type?: string;
  align?: 'left' | 'right' | 'center';
  customImages?: Record<string, string>;
  settings?: any;
  onSaveSettings?: (updated: any) => Promise<void> | void;
}

function BiometryHelper({ title, desc, type, align = 'center', customImages, settings, onSaveSettings }: BiometryHelperProps) {
  const [isOpen, setIsOpen] = useState(false);
  const customImage = type && customImages?.[type];
  const imageSrc = customImage || (type ? BIOMETRY_IMAGES[type] : undefined);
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

            {/* Realistic Image Showcase */}
            {imageSrc ? (
              <div className="bg-white rounded-2xl border-2 border-cyan-500/20 p-2 flex items-center justify-center overflow-hidden shadow-inner max-h-64">
                <img 
                  src={imageSrc} 
                  alt={title} 
                  className="max-h-60 w-auto object-contain rounded-xl select-none" 
                  referrerPolicy="no-referrer" 
                  onError={(e) => {
                    // Fallback to show an elegant placeholder or icon if load fails
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541614101331-1a5a3a194e92?w=500&auto=format&fit=crop';
                  }}
                />
              </div>
            ) : type ? (
              <div className="bg-slate-950/50 rounded-2xl p-4 border border-cyan-500/15 flex items-center justify-center">
                <BikeGeometrySvg type={type} className="w-full h-36" />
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

            {/* Practical tip box */}
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-4 text-xs text-cyan-300 leading-relaxed font-sans normal-case">
              <span className="font-bold text-cyan-400 block mb-1">💡 Dica Prática:</span>
              Meça sempre duas a três vezes para garantir que o resultado seja consistente e preciso. Se tiver ajuda de outra pessoa, a precisão será ainda maior!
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

interface BikeFitSessionProps {
  clients: Client[];
  bicycles: Bicycle[];
  activeClientId?: string;
  onSaveSession: (session: Omit<FitSession, 'id' | 'createdAt'>) => void;
  onNavigate: (view: string) => void;
  loggedUser?: any;
  onUpdateClient?: (id: string, client: Partial<Client>) => void;
  settings?: any;
  onSaveSettings?: (updated: any) => Promise<void> | void;
}

// Draggable point key type
type LandmarkKey = keyof JointLandmarks;

export default function BikeFitSession({
  clients,
  bicycles,
  activeClientId,
  onSaveSession,
  onNavigate,
  loggedUser,
  onUpdateClient,
  settings,
  onSaveSettings
}: BikeFitSessionProps) {
  const customImages = settings?.customImages || {};
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [step2View, setStep2View] = useState<'static' | 'dynamic' | 'comparison'>('static');
  const [analysisPhase, setAnalysisPhase] = useState<'antes' | 'depois'>('antes');

  // VOICE NARRATION STATE & ENGINE
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isPlayingVoice, setIsPlayingVoice] = useState<boolean>(false);
  const [isVoicePaused, setIsVoicePaused] = useState<boolean>(false);

  const narrations = [
    "Nesta primeira etapa, selecione o atleta e a bicicleta dele nos campos à esquerda. Se houver queixas adicionais ou dores frequentes, registre-as no prontuário. Em seguida, preencha os dados antropométricos no formulário à direita: a altura total, o peso, a altura do cavalo, o comprimento do tronco e do braço. Esses dados guiarão as equações biomecânicas e nossa inteligência artificial para sugerir as correções ideais. Quando terminar, clique em 'Prosseguir para Visão I.A.' no canto inferior.",
    "Nesta segunda etapa, realizamos a goniometria em movimento ou estática. Você pode utilizar a câmera local do computador ou escanear o QR Code para conectar a câmera do seu celular em tempo real. Capture ou carregue fotos do ciclista pedalando em três posições do pedal: no ponto morto inferior, na horizontal e no ponto morto superior. Arraste os pontos anatômicos coloridos sobre as articulações para calibrar os ângulos de joelho, quadril, ombro e inclinação do tronco, garantindo a máxima precisão antes de prosseguir.",
    "Nesta terceira etapa, nossa inteligência artificial compila os dados e exibe as recomendações técnicas exatas de ajuste para a bicicleta. Veja as correções sugeridas para a altura e recuo do selim, comprimento da mesa, largura do guidão e pedivela. Você pode clicar no botão azul para consultar a Inteligência Artificial Gemini para um diagnóstico biomecânico personalizado e detalhado. Adicione seus comentários profissionais no campo abaixo e assine o laudo antes de finalizar.",
    "Parabéns, a sessão de ajuste do ciclista está concluída! Nesta tela final, você pode visualizar o laudo técnico completo, com o antes e depois detalhado e todas as recomendações de ajuste. Você pode assinar digitalmente o documento, salvar a sessão de forma definitiva no sistema e gerar um relatório profissional em formato PDF para enviar por WhatsApp ou e-mail para seu cliente."
  ];

  const getCurrentNarration = (): string => {
    if (currentStep === 2) {
      if (step2View === 'comparison') {
        return "Nesta visão comparativa de antes e depois, podemos comprovar cientificamente a evolução biomecânica do atleta. Com os novos ajustes, corrigimos o alinhamento das articulações em todas as posições da pedalada. O ajuste de joelho agora se encontra na faixa ideal de conforto, reduzindo drasticamente a sobrecarga patelar e prevenindo dores e lesões. A nova inclinação do tronco e o ângulo do cotovelo proporcionam uma distribuição de peso perfeitamente equilibrada entre o selim e o guidão, eliminando a tensão na lombar e o formigamento nas mãos. Isso garante que o ciclista possa pedalar com o máximo de potência, eficiência muscular e absoluto conforto em pedaladas de qualquer distância!";
      }
      if (analysisPhase === 'depois') {
        return "Agora na etapa do Depois, realize fisicamente as correções recomendadas na bicicleta do ciclista, como ajustar a altura do selim ou o avanço da mesa. Em seguida, peça para o cliente subir na bicicleta novamente para pedalar um pouco e se adaptar. Tire novas fotos pós-ajuste nas três posições do pedal. Depois, arraste os marcadores biomecânicos para verificar e comprovar os novos ângulos ideais de conforto e desempenho!";
      }
    }
    return narrations[currentStep - 1] || "";
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    if (!voiceEnabled) {
      setIsPlayingVoice(false);
      setIsVoicePaused(false);
      return;
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    
    // Try to find the absolute best, most natural pt-BR male voice
    const voices = window.speechSynthesis.getVoices();
    
    const ptBRVoices = voices.filter(v => {
      const locale = v.lang.toLowerCase().replace('_', '-');
      return locale === 'pt-br' || locale.startsWith('pt-br');
    });

    const getVoiceScore = (voice: SpeechSynthesisVoice): number => {
      const name = voice.name.toLowerCase();
      let score = 0;

      // Brazilian Portuguese male voice names/keywords to prioritize
      const maleKeywords = [
        'felipe', 'daniel', 'fábio', 'fabio', 'julio', 'júlio', 
        'antonio', 'antônio', 'humberto', 'ricardo', 'manoel', 
        'francisco', 'male', 'masculino', 'homem', 'guy', 'man'
      ];
      
      // Brazilian Portuguese female voice names/keywords to deprioritize
      const femaleKeywords = [
        'luciana', 'joana', 'maria', 'francisca', 'heloisa', 'heloísa', 
        'vitória', 'vitoria', 'yasmin', 'leticia', 'letícia', 
        'leila', 'elsa', 'female', 'feminino', 'mulher'
      ];

      const isMale = maleKeywords.some(kw => name.includes(kw));
      const isFemale = femaleKeywords.some(kw => name.includes(kw));

      // Strongly prefer male voices over female voices
      if (isMale && !isFemale) {
        score += 1000;
      } else if (isFemale) {
        score -= 500;
      }

      // We strongly prefer Neural / Natural voices (e.g. Edge/Microsoft and other modern online voices)
      if (name.includes('natural') || name.includes('neural')) {
        score += 500;
      }

      // Google online voices are high quality
      if (name.includes('google')) {
        score += 200;
      }

      // Apple Felipe or Apple Daniel are great premium local male voices
      if (name.includes('felipe') || name.includes('daniel')) {
        score += 300;
      }

      return score;
    };

    const sortedVoices = [...ptBRVoices].sort((a, b) => {
      return getVoiceScore(b) - getVoiceScore(a);
    });

    const ptVoice = sortedVoices[0] || voices.find(v => v.lang.toLowerCase().startsWith('pt'));
    if (ptVoice) {
      utterance.voice = ptVoice;
    }
    
    // Rate: Calm, patient, and corporate high-quality training pace
    utterance.rate = 0.90; 
    // Pitch: Slightly deeper, warmer grave-medium voice (Discovery Channel / NatGeo style)
    utterance.pitch = 0.90;
    
    utterance.onstart = () => {
      setIsPlayingVoice(true);
      setIsVoicePaused(false);
    };
    utterance.onend = () => {
      setIsPlayingVoice(false);
      setIsVoicePaused(false);
    };
    utterance.onerror = () => {
      setIsPlayingVoice(false);
      setIsVoicePaused(false);
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const pauseSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.pause();
    setIsVoicePaused(true);
  };

  const resumeSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.resume();
    setIsVoicePaused(false);
  };

  const stopSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setIsPlayingVoice(false);
    setIsVoicePaused(false);
  };

  // Stop speech when step/phase/view changes (no auto-start, only on Play button click)
  useEffect(() => {
    stopSpeech();
  }, [currentStep, analysisPhase, step2View]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Interactive 3D Simulator & Video Overlay hooks
  const [pedalingAngle, setPedalingAngle] = useState(0);
  const [isSimulating, setIsSimulating] = useState(true);
  const [simulatorMode, setSimulatorMode] = useState<'math' | 'custom'>('custom');
  const [simulationCadence, setSimulationCadence] = useState(70); // RPM
  const [simSaddleHeight, setSimSaddleHeight] = useState(74); // cm
  const [simSaddleSetback, setSimSaddleSetback] = useState(6); // cm
  const [simCrankLength, setSimCrankLength] = useState(172.5); // mm
  const [virtualCamera, setVirtualCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const remoteImgRef = useRef<HTMLImageElement>(null);
  const [cameraError, setCameraError] = useState('');

  // New States and Refs for "Antes vs Depois" Dynamic view and "Tirar Esqueleto"
  const [selectedSaddleModel, setSelectedSaddleModel] = useState<string>('');
  const [mostrarEsqueleto, setMostrarEsqueleto] = useState(true);
  const [dynamicViewMode, setDynamicViewMode] = useState<'single' | 'split'>('split');
  const videoAntesRef = useRef<HTMLVideoElement>(null);
  const videoDepoisRef = useRef<HTMLVideoElement>(null);

  // Dynamic Simulator alignment and synchronization states
  const [overlayScale, setOverlayScale] = useState<number>(1.0);
  const [overlayX, setOverlayX] = useState<number>(0);
  const [overlayY, setOverlayY] = useState<number>(0);
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [laserPosition, setLaserPosition] = useState<number>(0);
  const [autoSyncCadence, setAutoSyncCadence] = useState<boolean>(true);

  // Saved alignment states for user-defined configuration
  const [savedOverlayScale, setSavedOverlayScale] = useState<number | null>(null);
  const [savedOverlayX, setSavedOverlayX] = useState<number | null>(null);
  const [savedOverlayY, setSavedOverlayY] = useState<number | null>(null);
  const [showSavedFeedback, setShowSavedFeedback] = useState<boolean>(false);

  // Selection state
  const [selectedClientId, setSelectedClientId] = useState(activeClientId || '');
  const [selectedBikeId, setSelectedBikeId] = useState('');

  const activeClient = useMemo(() => {
    return clients.find(c => c.id === selectedClientId);
  }, [clients, selectedClientId]);

  // Auto-select first bike if client is selected
  useEffect(() => {
    if (selectedClientId) {
      const clientBikes = bicycles.filter(b => b.clientId === selectedClientId);
      if (clientBikes.length > 0) {
        setSelectedBikeId(clientBikes[0].id);
      } else {
        setSelectedBikeId('');
      }
    }
  }, [selectedClientId, bicycles]);

  // Sync selected bike modality/category to session modality state
  useEffect(() => {
    if (selectedBikeId) {
      const activeBike = bicycles.find(b => b.id === selectedBikeId);
      if (activeBike?.category) {
        setModality(activeBike.category);
      }
    }
  }, [selectedBikeId, bicycles]);

  // Step 1: Anthropometrics form
  const [height, setHeight] = useState<number>(175);
  const [weight, setWeight] = useState<number>(72);
  const [inseam, setInseam] = useState<number>(82);
  const [trunk, setTrunk] = useState<number>(62);
  const [arm, setArm] = useState<number>(64);
  const [forearm, setForearm] = useState<number>(33);
  const [shoulderWidth, setShoulderWidth] = useState<number>(40);
  const [flexibility, setFlexibility] = useState<'Baixa' | 'Média' | 'Alta'>('Média');
  const [modality, setModality] = useState<'Speed/Road' | 'MTB' | 'Gravel' | 'Triathlon'>('Speed/Road');
  const [discomforts, setDiscomforts] = useState<string>('');
  const [showSaddleSugs, setShowSaddleSugs] = useState(false);

  // Step 1: Cleat/Taco states and helper mappings
  const shoeSizeMapping: { [key: number]: { eu: number; mm: number } } = useMemo(() => ({
    34: { eu: 36, mm: 225 },
    35: { eu: 37, mm: 231 },
    36: { eu: 38, mm: 238 },
    37: { eu: 39, mm: 244 },
    38: { eu: 40, mm: 251 },
    39: { eu: 41, mm: 258 },
    40: { eu: 42, mm: 265 },
    41: { eu: 43, mm: 271 },
    42: { eu: 44, mm: 278 },
    43: { eu: 45, mm: 284 },
    44: { eu: 46, mm: 291 },
    45: { eu: 47, mm: 298 },
    46: { eu: 48, mm: 305 },
  }), []);

  const [shoeSizeBr, setShoeSizeBr] = useState<number>(40);
  const [cleatType, setCleatType] = useState<'road' | 'mtb'>('road');
  const [firstMetatarsal, setFirstMetatarsal] = useState<number>(75);
  const [showMetatarsalHelp, setShowMetatarsalHelp] = useState<boolean>(false);

  const footLength = useMemo(() => {
    return shoeSizeMapping[shoeSizeBr]?.mm || 265;
  }, [shoeSizeBr, shoeSizeMapping]);

  const handleShoeSizeChange = (size: number) => {
    setShoeSizeBr(size);
    if (activeClient && activeClient.shoeSize === size && activeClient.firstMetatarsal !== undefined && activeClient.firstMetatarsal > 0) {
      setFirstMetatarsal(activeClient.firstMetatarsal);
    } else {
      const spec = shoeSizeMapping[size] || { eu: 42, mm: 265 };
      const suggestedMetatarsal = Math.round(spec.mm * 0.283);
      setFirstMetatarsal(suggestedMetatarsal);
    }
  };

  const calculatedCleatOffset = useMemo(() => {
    return Math.round((firstMetatarsal + (firstMetatarsal + 8)) / 2) - 4;
  }, [firstMetatarsal]);

  // Sync client shoe size and bike pedal type
  useEffect(() => {
    if (activeClient) {
      const size = activeClient.shoeSize || 40;
      setShoeSizeBr(size);
      
      if (activeClient.firstMetatarsal !== undefined && activeClient.firstMetatarsal > 0) {
        setFirstMetatarsal(activeClient.firstMetatarsal);
      } else {
        const spec = shoeSizeMapping[size] || { eu: 42, mm: 265 };
        const suggestedMetatarsal = Math.round(spec.mm * 0.283);
        setFirstMetatarsal(suggestedMetatarsal);
      }
    }
  }, [activeClient, shoeSizeMapping]);

  useEffect(() => {
    if (selectedBikeId) {
      const activeBike = bicycles.find(b => b.id === selectedBikeId);
      if (activeBike) {
        if (activeBike.pedalType === 'MTB') {
          setCleatType('mtb');
        } else {
          setCleatType('road');
        }
      }
    }
  }, [selectedBikeId, bicycles]);

  const [isSavingBiometry, setIsSavingBiometry] = useState(false);
  const [saveBiometrySuccess, setSaveBiometrySuccess] = useState(false);

  const saveClientBiometry = async () => {
    if (!selectedClientId) return;
    setIsSavingBiometry(true);
    setSaveBiometrySuccess(false);
    try {
      if (onUpdateClient) {
        await onUpdateClient(selectedClientId, {
          biometryHeight: height,
          biometryWeight: weight,
          biometryInseam: inseam,
          biometryTrunk: trunk,
          biometryArm: arm,
          biometryForearm: forearm,
          biometryShoulderWidth: shoulderWidth,
          biometryFlexibility: flexibility,
          biometryModality: modality,
          shoeSize: shoeSizeBr,
        });
        setSaveBiometrySuccess(true);
        setTimeout(() => setSaveBiometrySuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving client biometry:', err);
    } finally {
      setIsSavingBiometry(false);
    }
  };

  // Video Recording & Attachment states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<any>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<any>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoUploadSuccess, setVideoUploadSuccess] = useState(false);
  const [uploadErrorMsg, setUploadErrorMsg] = useState('');
  const [attachedVideoUrlAntes, setAttachedVideoUrlAntes] = useState<string>('');
  const [attachedVideoUrlDepois, setAttachedVideoUrlDepois] = useState<string>('');

  const attachedVideoUrl = useMemo(() => {
    return analysisPhase === 'antes' ? attachedVideoUrlAntes : attachedVideoUrlDepois;
  }, [analysisPhase, attachedVideoUrlAntes, attachedVideoUrlDepois]);

  const setAttachedVideoUrl = React.useCallback((val: string | ((prev: string) => string)) => {
    if (analysisPhase === 'antes') {
      if (typeof val === 'function') {
        setAttachedVideoUrlAntes(prev => (val as Function)(prev));
      } else {
        setAttachedVideoUrlAntes(val);
      }
    } else {
      if (typeof val === 'function') {
        setAttachedVideoUrlDepois(prev => (val as Function)(prev));
      } else {
        setAttachedVideoUrlDepois(val);
      }
    }
  }, [analysisPhase]);

  // Remote Smartphone QR Camera states
  const [isRemoteCameraActive, setIsRemoteCameraActive] = useState(false);
  const [remoteSessionId, setRemoteSessionId] = useState('');
  const [remoteFrame, setRemoteFrame] = useState('');
  const [isMobileConnected, setIsMobileConnected] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  // Start recording stream (webcam or remote smartphone Camera Link) using dynamic Canvas capture
  const startRecording = () => {
    const useRemote = isRemoteCameraActive;
    
    if (useRemote && !remoteFrame) {
      alert("Aguarde a conexão da câmera do celular por QR Code para iniciar a gravação.");
      return;
    }
    if (!useRemote && (!videoRef.current || !videoRef.current.srcObject)) {
      alert("Ative a câmera local (Webcam) antes de iniciar a gravação.");
      return;
    }

    try {
      // Create a canvas dynamically to stream the recorder. 
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 320;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error("Não foi possível inicializar contexto 2D");

      chunksRef.current = [];

      // Drawing animation loop
      let animFrameId: number;
      const renderFrame = () => {
        if (!ctx) return;
        ctx.clearRect(0, 0, 400, 320);

        // 1. Draw source camera frame (Webcam or Remote base64 feed)
        if (useRemote) {
          if (remoteImgRef.current && remoteImgRef.current.complete) {
            ctx.save();
            if (riderDirection === 'left') {
              ctx.translate(400, 0);
              ctx.scale(-1, 1);
            }
            try {
              ctx.drawImage(remoteImgRef.current, 0, 0, 400, 320);
            } catch (err) {
              // ignore transfer errors
            }
            ctx.restore();
          } else {
            // Draw slate grey background if img is momentarily loading or absent
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, 400, 320);
          }
        } else {
          if (videoRef.current) {
            ctx.save();
            if (riderDirection === 'left') {
              ctx.translate(400, 0);
              ctx.scale(-1, 1);
            }
            try {
              ctx.drawImage(videoRef.current, 0, 0, 400, 320);
            } catch (err) {
              // ignore state transitions
            }
            ctx.restore();
          } else {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, 400, 320);
          }
        }

        // 2. Overlay the high-tech glowing biomechanical skeleton!
        // Draws exactly the dynamic movement of hip, knee, and ankle
        try {
          const rad = pedalingAngle * Math.PI / 180;
          const bbX = 216;
          const bbY = 220;

          const hipY = bbY + 20 - simSaddleHeight * 1.6;
          const verticalHeight = bbY - hipY;
          const seatTubeAngleRad = 73 * Math.PI / 180; // 73 degrees realistic seat tube angle
          const setbackFromAngle = verticalHeight / Math.tan(seatTubeAngleRad);
          const hipX = bbX + setbackFromAngle + simSaddleSetback * 1.6;

          const isMtb = modality === 'MTB';
          const crankRadius = 35 + (simCrankLength - 170) * 1.5;
          const footX = bbX + crankRadius * Math.cos(rad);
          const footY = bbY + crankRadius * Math.sin(rad);

          // Ankle offset slightly back/above the pedal axle
          const ankleX = footX - 10 * Math.cos(rad + 0.3);
          const ankleY = footY - 10 * Math.sin(rad + 0.3);

          // Human Knee joints solved structurally
          const kneeX = (hipX + ankleX) / 2 - 28 * Math.sin(rad - 0.1);
          const kneeY = (hipY + ankleY) / 2 - 10;

          // Shift head and shoulder slightly back to match the realistic saddle setback
          const headX = isMtb ? 213 : 210;
          const headY = isMtb ? 65 : 70;
          const shX = isMtb ? 201 : 200;
          const shY = isMtb ? 85 : 90;
          const wrX = isMtb ? 124 : 140;
          const wrY = isMtb ? 128 : 155;
          const elX = isMtb ? 154 : 165;
          const elY = isMtb ? 114 : 125;

          const liveKneeAngle = getAngle3Points({ x: hipX, y: hipY }, { x: kneeX, y: kneeY }, { x: ankleX, y: ankleY });
          const standardKnee = liveKneeAngle < 90 ? 180 - liveKneeAngle : liveKneeAngle;

          // Align overlay canvas mirroring with the background image
          ctx.save();
          if (riderDirection === 'right') {
            ctx.translate(400, 0);
            ctx.scale(-1, 1);
          }

          // Static Bike Frame lines (Proportional geometry matching SVG)
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';

          const seatCollarMultiplier = isMtb ? 0.60 : 0.70;
          const seatPostTopX = hipX;
          const seatPostTopY = hipY + 12;
          const seatCollarX = bbX + (seatPostTopX - bbX) * seatCollarMultiplier;
          const seatCollarY = bbY + (seatPostTopY - bbY) * seatCollarMultiplier;

          ctx.beginPath();
          // Rear stay (Seatstay)
          ctx.moveTo(300, 220);
          ctx.lineTo(seatCollarX, seatCollarY);
          // Chainstay
          ctx.moveTo(300, 220);
          ctx.lineTo(bbX, bbY);
          ctx.stroke();

          // Main triangle
          ctx.beginPath();
          ctx.moveTo(bbX, bbY); // BB
          ctx.lineTo(seatCollarX, seatCollarY); // Seattube
          ctx.lineTo(135, 135); // Toptube
          ctx.lineTo(130, 155); // Headtube
          ctx.lineTo(bbX, bbY); // Downtube
          ctx.stroke();

          // Front Fork
          ctx.beginPath();
          ctx.moveTo(130, 155);
          ctx.lineTo(100, 220); // front hub
          ctx.stroke();

          // Draw neon dynamic skeleton!
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          // Crank Yellow Arm
          ctx.strokeStyle = '#eab308';
          ctx.beginPath();
          ctx.moveTo(bbX, bbY);
          ctx.lineTo(footX, footY);
          ctx.stroke();

          // Thigh (Purple line)
          ctx.strokeStyle = '#c084fc';
          ctx.beginPath();
          ctx.moveTo(hipX, hipY);
          ctx.lineTo(kneeX, kneeY);
          ctx.stroke();

          // Calf (Green line)
          ctx.strokeStyle = '#22c55e';
          ctx.beginPath();
          ctx.moveTo(kneeX, kneeY);
          ctx.lineTo(ankleX, ankleY);
          ctx.stroke();

          // Foot (Cyan line)
          ctx.strokeStyle = '#06b6d4';
          ctx.beginPath();
          ctx.moveTo(ankleX, ankleY);
          ctx.lineTo(footX, footY);
          ctx.stroke();

          // Torso & Arm (Blue line)
          ctx.strokeStyle = '#3b82f6';
          ctx.beginPath();
          ctx.moveTo(hipX, hipY);
          ctx.lineTo(shX, shY);
          ctx.lineTo(elX, elY);
          ctx.lineTo(wrX, wrY);
          ctx.stroke();

          // Joint node glow dots
          ctx.shadowBlur = 4;
          ctx.shadowColor = '#06b6d4';

          ctx.fillStyle = '#06b6d4'; // Cyan joints
          // Hip
          ctx.beginPath(); ctx.arc(hipX, hipY, 5, 0, 2 * Math.PI); ctx.fill();
          // Knee
          ctx.fillStyle = '#c084fc'; // Purple knee
          ctx.beginPath(); ctx.arc(kneeX, kneeY, 5, 0, 2 * Math.PI); ctx.fill();
          // Ankle
          ctx.fillStyle = '#eab308'; // Yellow ankle
          ctx.beginPath(); ctx.arc(ankleX, ankleY, 4, 0, 2 * Math.PI); ctx.fill();

          ctx.restore(); // end of riderDirection alignment

          // Info Overlay
          ctx.shadowBlur = 0; // Disable shadow for text
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(5, 5, 175, 42);
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1;
          ctx.strokeRect(5, 5, 175, 42);

          ctx.fillStyle = '#38bdf8'; // Sky blue text
          ctx.font = 'bold 9px monospace';
          ctx.fillText(`BIOMECÂNICA: ${activeClient?.name || 'CICLISTA'}`, 10, 16);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(`Joelho: ${Math.round(standardKnee)}°  Quadril: ${Math.round(angles.hipAngle || 55)}°`, 10, 28);
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`Modalidade: ${modality} | Cadência: ${simulationCadence} RPM`, 10, 40);

        } catch (e) {
          // Fallback text watermark on canvas if calculation failed
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#e0f2fe';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText("Estúdio de Biomecânica - Gravação de Pedalada", 15, 25);
        }

        animFrameId = requestAnimationFrame(renderFrame);
      };

      // Start the canvas render loop
      renderFrame();

      // Extract video stream from canvas
      const stream = (canvas as any).captureStream(12);
      
      let recorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      } catch (e) {
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        cancelAnimationFrame(animFrameId);
        const completeBlob = new Blob(chunksRef.current, { type: 'video/webm' });
        await uploadVideoBlob(completeBlob);
      };

      setIsRecording(true);
      setRecordingSeconds(0);
      setVideoUploadSuccess(false);
      setUploadErrorMsg('');

      recorder.start();

      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 60) { // Limit max recording to 60 seconds
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err: any) {
      console.error("Falha ao iniciar gravador por lona HTML5:", err);
      alert("Falha ao iniciar gravador de mídia: " + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordTimerRef.current) {
        clearInterval(recordTimerRef.current);
      }
    }
  };

  const uploadVideoBlob = async (blob: Blob) => {
    if (!selectedClientId) {
      alert("Selecione um cliente primeiro para associar a gravação!");
      return;
    }
    
    setIsUploadingVideo(true);
    setUploadErrorMsg('');
    
    try {
      // Instantly set local URL for background preview
      const localUrl = URL.createObjectURL(blob);
      setAttachedVideoUrl(localUrl);
      setVirtualCamera(false); // Stop webcam if active
      
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        
        try {
          const res = await fetch(`/api/clients/${selectedClientId}/videos`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              videoBase64: base64data,
              name: `Gravação de Pedalada - ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}`
            })
          });
          
          if (res.ok) {
            setVideoUploadSuccess(true);
            if (onUpdateClient) {
              onUpdateClient(selectedClientId, {});
            }
          } else {
            const errJson = await res.json();
            setUploadErrorMsg(errJson.error || 'Erro ao anexar arquivo de vídeo.');
          }
        } catch (err: any) {
          setUploadErrorMsg(err.message || 'Erro na rede ao carregar gravação.');
        } finally {
          setIsUploadingVideo(false);
        }
      };
    } catch (e: any) {
      setUploadErrorMsg("Falha ao converter vídeo para envio: " + e.message);
      setIsUploadingVideo(false);
    }
  };

  const handleDirectVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!selectedClientId) {
      alert("Selecione um cliente primeiro para associar o vídeo!");
      return;
    }
    
    if (file.size > 25 * 1024 * 1024) {
      alert("O tamanho do vídeo deve ser inferior a 25MB.");
      return;
    }
    
    setIsUploadingVideo(true);
    setUploadErrorMsg('');
    setVideoUploadSuccess(false);
    
    try {
      // Instantly set local URL for background preview
      const localUrl = URL.createObjectURL(file);
      setAttachedVideoUrl(localUrl);
      setVirtualCamera(false); // Stop webcam if active
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        try {
          const res = await fetch(`/api/clients/${selectedClientId}/videos`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              videoBase64: base64data,
              name: `Vídeo Anexo: ${file.name}`
            })
          });
          
          if (res.ok) {
            setVideoUploadSuccess(true);
            if (onUpdateClient) {
              onUpdateClient(selectedClientId, {});
            }
          } else {
            const errJson = await res.json();
            setUploadErrorMsg(errJson.error || 'Erro ao enviar o arquivo.');
          }
        } catch (err: any) {
          setUploadErrorMsg(err.message || 'Erro na rede ao carregar gravação.');
        } finally {
          setIsUploadingVideo(false);
        }
      };
    } catch (err: any) {
      setUploadErrorMsg("Erro de conversão: " + err.message);
      setIsUploadingVideo(false);
    }
  };

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) {
        clearInterval(recordTimerRef.current);
      }
    };
  }, []);

  // Poll remote smartphone session frames
  useEffect(() => {
    if (!remoteSessionId) {
      setIsMobileConnected(false);
      setRemoteFrame('');
      return;
    }

    let intervalId: any;
    let isActive = true;

    const pollFrame = async () => {
      try {
        const res = await fetch(`/api/mobile-camera/pull/${remoteSessionId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!isActive) return;

        if (data && data.lastFrame) {
          // If frame is younger than 6 seconds, mark as connected
          const isRecent = Date.now() - data.updatedAt < 6000;
          if (isRecent) {
            setRemoteFrame(data.lastFrame);
            setIsMobileConnected(true);
          } else {
            setIsMobileConnected(false);
          }
        } else {
          setIsMobileConnected(false);
        }
      } catch (e) {
        console.warn("Erro ao buscar frame remoto:", e);
      }
    };

    // Immediately poll and set interval
    pollFrame();
    intervalId = setInterval(pollFrame, 100);

    return () => {
      isActive = false;
      clearInterval(intervalId);
    };
  }, [remoteSessionId]);

  // Clean remote session on unmount
  useEffect(() => {
    return () => {
      if (remoteSessionId) {
        fetch(`/api/mobile-camera/session/${remoteSessionId}`, { method: 'DELETE' }).catch(() => {});
      }
    };
  }, [remoteSessionId]);


  // Load client's latest video on change
  useEffect(() => {
    if (activeClient?.videos && activeClient.videos.length > 0) {
      const latestVideo = activeClient.videos[activeClient.videos.length - 1];
      setAttachedVideoUrlAntes(latestVideo.url);
      setAttachedVideoUrlDepois(latestVideo.url);
    } else {
      setAttachedVideoUrlAntes('');
      setAttachedVideoUrlDepois('');
    }
  }, [activeClient]);

  // Load client's biometry on change
  useEffect(() => {
    if (activeClient) {
      if (activeClient.biometryHeight != null) setHeight(activeClient.biometryHeight);
      if (activeClient.biometryWeight != null) setWeight(activeClient.biometryWeight);
      if (activeClient.biometryInseam != null) setInseam(activeClient.biometryInseam);
      if (activeClient.biometryTrunk != null) setTrunk(activeClient.biometryTrunk);
      if (activeClient.biometryArm != null) setArm(activeClient.biometryArm);
      if (activeClient.biometryForearm != null) setForearm(activeClient.biometryForearm);
      if (activeClient.biometryShoulderWidth != null) setShoulderWidth(activeClient.biometryShoulderWidth);
      if (activeClient.biometryFlexibility != null) setFlexibility(activeClient.biometryFlexibility);
      if (activeClient.biometryModality != null) setModality(activeClient.biometryModality);
    }
  }, [activeClient]);

  const recommendedSaddleWidth = useMemo(() => {
    if (!activeClient?.sitBonesDistance) return undefined;
    const isquios = activeClient.sitBonesDistance;
    const isFemale = activeClient.gender === 'Feminino';
    
    if (modality === 'Triathlon') {
      return isquios + 15;
    } else if (modality === 'MTB') {
      return isquios + (isFemale ? 30 : 25);
    } else { // Road / Gravel / General
      return isquios + (isFemale ? 25 : 20);
    }
  }, [activeClient, modality]);

  const recommendedSaddleModels = useMemo(() => {
    if (!recommendedSaddleWidth) return [];
    const width = recommendedSaddleWidth;
    
    if (modality === 'MTB' || modality === 'Gravel') {
      return [
        {
          brand: 'Specialized',
          model: 'Power Comp / Expert',
          width: width <= 143 ? '143 mm' : '155 mm',
          reason: 'Excelente suporte para os ísquios com canal central vazado para alívio perineal em subidas íngremes e trilhas técnicas.'
        },
        {
          brand: 'Shimano PRO',
          model: 'Stealth Offroad',
          width: width <= 142 ? '142 mm' : '152 mm',
          reason: 'Nariz mais curto e largo, ideal para manter postura agressiva com alta estabilidade em terrenos trepidantes.'
        },
        {
          brand: 'Fizik',
          model: 'Terra Argo X3 / X5',
          width: width <= 145 ? '150 mm' : '160 mm',
          reason: 'Design ondulado específico para gravel e MTB que apoia a rotação natural da pelve.'
        },
        {
          brand: 'Selle Italia',
          model: 'X-Land Superflow',
          width: width <= 135 ? '135 mm' : '145 mm',
          reason: 'Perfil acolchoado com tecnologia de amortecimento para absorver impactos de terrenos acidentados.'
        }
      ];
    } else if (modality === 'Triathlon') {
      return [
        {
          brand: 'Shimano PRO',
          model: 'Aerofuel TT / Triathlon',
          width: '142 mm',
          reason: 'Ponta de selim larga e acolchoada com canal profundo para máximo conforto na postura aerodinâmica.'
        },
        {
          brand: 'Specialized',
          model: 'Sitero Expert',
          width: width <= 143 ? '130 mm' : '155 mm',
          reason: 'Formato triangular de nariz curto perfeito para acomodar a forte rotação pélvica do contra-relógio.'
        },
        {
          brand: 'Selle Italia',
          model: 'Iron Evo Superflow',
          width: '132 mm',
          reason: 'Frente afunilada antiderrapante projetada para reduzir fricção e otimizar a pedalada na posição aero.'
        }
      ];
    } else { // Road / Speed
      return [
        {
          brand: 'Specialized',
          model: 'Power Expert com Mimic',
          width: width <= 143 ? '143 mm' : '155 mm',
          reason: 'A tecnologia Mimic molda-se perfeitamente, reduzindo pressão e inchaço em tecidos moles e sensíveis.'
        },
        {
          brand: 'Shimano PRO',
          model: 'Stealth Performance',
          width: width <= 142 ? '142 mm' : '152 mm',
          reason: 'Design anatômico de nariz curto e largo que melhora substancialmente a estabilidade sob alta cadência.'
        },
        {
          brand: 'Selle Italia',
          model: 'SLR Boost Superflow',
          width: width <= 135 ? 'S3 (130 mm)' : 'L3 (145 mm)',
          reason: 'Extremamente leve, oferece um recorte central generoso otimizando o fluxo sanguíneo na região do períneo.'
        },
        {
          brand: 'Fizik',
          model: 'Vento Argo R3',
          width: width <= 142 ? '140 mm' : '150 mm',
          reason: 'Nariz curto e inclinado para a frente que favorece uma postura potente e aerodinâmica de competição.'
        }
      ];
    }
  }, [recommendedSaddleWidth, modality]);

  // Step 2: Image Analysis (Camera/Coordinates) - Multi-position and Before/After tracking
  const [currentPedalPos, setCurrentPedalPos] = useState<'baixo' | 'horizontal' | 'cima'>('baixo');

  const [photoBaixoAntes, setPhotoBaixoAntes] = useState<string>('');
  const [photoBaixoDepois, setPhotoBaixoDepois] = useState<string>('');
  const [photoHorizontalAntes, setPhotoHorizontalAntes] = useState<string>('');
  const [photoHorizontalDepois, setPhotoHorizontalDepois] = useState<string>('');
  const [photoCimaAntes, setPhotoCimaAntes] = useState<string>('');
  const [photoCimaDepois, setPhotoCimaDepois] = useState<string>('');

  const [riderDirection, setRiderDirection] = useState<'left' | 'right'>('right');

  const initialPointsBaixo: JointLandmarks = {
    head: { x: 195, y: 70 },
    shoulder: { x: 185, y: 90 },
    elbow: { x: 165, y: 125 },
    wrist: { x: 140, y: 155 },
    hip: { x: 235, y: 150 },
    knee: { x: 175, y: 195 },
    ankle: { x: 205, y: 255 },
    foot: { x: 185, y: 280 }
  };

  const initialPointsHorizontal: JointLandmarks = {
    head: { x: 195, y: 70 },
    shoulder: { x: 185, y: 90 },
    elbow: { x: 165, y: 125 },
    wrist: { x: 140, y: 155 },
    hip: { x: 235, y: 150 },
    knee: { x: 162, y: 212 },
    ankle: { x: 195, y: 242 },
    foot: { x: 218, y: 248 }
  };

  const initialPointsCima: JointLandmarks = {
    head: { x: 195, y: 70 },
    shoulder: { x: 185, y: 90 },
    elbow: { x: 165, y: 125 },
    wrist: { x: 140, y: 155 },
    hip: { x: 235, y: 150 },
    knee: { x: 158, y: 172 },
    ankle: { x: 180, y: 205 },
    foot: { x: 175, y: 212 }
  };

  const mirrorPoints = (pts: JointLandmarks): JointLandmarks => ({
    head: { x: 400 - pts.head.x, y: pts.head.y },
    shoulder: { x: 400 - pts.shoulder.x, y: pts.shoulder.y },
    elbow: { x: 400 - pts.elbow.x, y: pts.elbow.y },
    wrist: { x: 400 - pts.wrist.x, y: pts.wrist.y },
    hip: { x: 400 - pts.hip.x, y: pts.hip.y },
    knee: { x: 400 - pts.knee.x, y: pts.knee.y },
    ankle: { x: 400 - pts.ankle.x, y: pts.ankle.y },
    foot: { x: 400 - pts.foot.x, y: pts.foot.y }
  });

  const [landmarksBaixoAntes, setLandmarksBaixoAntes] = useState<JointLandmarks>(mirrorPoints(initialPointsBaixo));
  const [landmarksBaixoDepois, setLandmarksBaixoDepois] = useState<JointLandmarks>(mirrorPoints(initialPointsBaixo));

  const [landmarksHorizontalAntes, setLandmarksHorizontalAntes] = useState<JointLandmarks>(mirrorPoints(initialPointsHorizontal));
  const [landmarksHorizontalDepois, setLandmarksHorizontalDepois] = useState<JointLandmarks>(mirrorPoints(initialPointsHorizontal));

  const [landmarksCimaAntes, setLandmarksCimaAntes] = useState<JointLandmarks>(mirrorPoints(initialPointsCima));
  const [landmarksCimaDepois, setLandmarksCimaDepois] = useState<JointLandmarks>(mirrorPoints(initialPointsCima));

  const [anglesBaixoAntes, setAnglesBaixoAntes] = useState<AngleCalculations>({
    kneeAngle: 140, hipAngle: 62, shoulderAngle: 85, elbowAngle: 20, trunkIncline: 42, kneeAlignment: 'Excelente', bodySymmetry: 97
  });
  const [anglesBaixoDepois, setAnglesBaixoDepois] = useState<AngleCalculations>({
    kneeAngle: 140, hipAngle: 62, shoulderAngle: 85, elbowAngle: 20, trunkIncline: 42, kneeAlignment: 'Excelente', bodySymmetry: 98
  });

  const [anglesHorizontalAntes, setAnglesHorizontalAntes] = useState<AngleCalculations>({
    kneeAngle: 114, hipAngle: 70, shoulderAngle: 85, elbowAngle: 20, trunkIncline: 42, kneeAlignment: 'Excelente', bodySymmetry: 96
  });
  const [anglesHorizontalDepois, setAnglesHorizontalDepois] = useState<AngleCalculations>({
    kneeAngle: 114, hipAngle: 70, shoulderAngle: 85, elbowAngle: 20, trunkIncline: 42, kneeAlignment: 'Excelente', bodySymmetry: 97
  });

  const [anglesCimaAntes, setAnglesCimaAntes] = useState<AngleCalculations>({
    kneeAngle: 74, hipAngle: 48, shoulderAngle: 85, elbowAngle: 20, trunkIncline: 42, kneeAlignment: 'Excelente', bodySymmetry: 98
  });
  const [anglesCimaDepois, setAnglesCimaDepois] = useState<AngleCalculations>({
    kneeAngle: 74, hipAngle: 48, shoulderAngle: 85, elbowAngle: 20, trunkIncline: 42, kneeAlignment: 'Excelente', bodySymmetry: 99
  });

  // Active state proxies dynamically mapped to the current pedal position and analysis phase selector
  const photoLateral = analysisPhase === 'antes'
    ? (currentPedalPos === 'baixo' ? photoBaixoAntes : currentPedalPos === 'horizontal' ? photoHorizontalAntes : photoCimaAntes)
    : (currentPedalPos === 'baixo' ? photoBaixoDepois : currentPedalPos === 'horizontal' ? photoHorizontalDepois : photoCimaDepois);

  // Comparative View dynamic state selectors
  const comparisonPhotoAntes = currentPedalPos === 'baixo' ? photoBaixoAntes : currentPedalPos === 'horizontal' ? photoHorizontalAntes : photoCimaAntes;
  const comparisonPhotoDepois = currentPedalPos === 'baixo' ? photoBaixoDepois : currentPedalPos === 'horizontal' ? photoHorizontalDepois : photoCimaDepois;

  const comparisonLandmarksAntes = currentPedalPos === 'baixo' ? landmarksBaixoAntes : currentPedalPos === 'horizontal' ? landmarksHorizontalAntes : landmarksCimaAntes;
  const comparisonLandmarksDepois = currentPedalPos === 'baixo' ? landmarksBaixoDepois : currentPedalPos === 'horizontal' ? landmarksHorizontalDepois : landmarksCimaDepois;

  const comparisonAnglesAntes = currentPedalPos === 'baixo' ? anglesBaixoAntes : currentPedalPos === 'horizontal' ? anglesHorizontalAntes : anglesCimaAntes;
  const comparisonAnglesDepois = currentPedalPos === 'baixo' ? anglesBaixoDepois : currentPedalPos === 'horizontal' ? anglesHorizontalDepois : anglesCimaDepois;

  const setPhotoLateral = (url: string) => {
    if (analysisPhase === 'antes') {
      if (currentPedalPos === 'baixo') setPhotoBaixoAntes(url);
      else if (currentPedalPos === 'horizontal') setPhotoHorizontalAntes(url);
      else setPhotoCimaAntes(url);
    } else {
      if (currentPedalPos === 'baixo') setPhotoBaixoDepois(url);
      else if (currentPedalPos === 'horizontal') setPhotoHorizontalDepois(url);
      else setPhotoCimaDepois(url);
    }
  };

  const landmarks = analysisPhase === 'antes'
    ? (currentPedalPos === 'baixo' ? landmarksBaixoAntes : currentPedalPos === 'horizontal' ? landmarksHorizontalAntes : landmarksCimaAntes)
    : (currentPedalPos === 'baixo' ? landmarksBaixoDepois : currentPedalPos === 'horizontal' ? landmarksHorizontalDepois : landmarksCimaDepois);

  const setLandmarks = (setter: JointLandmarks | ((prev: JointLandmarks) => JointLandmarks)) => {
    const applySetter = (oldPts: JointLandmarks) => {
      if (typeof setter === 'function') {
        return setter(oldPts);
      }
      return setter;
    };

    if (analysisPhase === 'antes') {
      if (currentPedalPos === 'baixo') setLandmarksBaixoAntes(applySetter);
      else if (currentPedalPos === 'horizontal') setLandmarksHorizontalAntes(applySetter);
      else setLandmarksCimaAntes(applySetter);
    } else {
      if (currentPedalPos === 'baixo') setLandmarksBaixoDepois(applySetter);
      else if (currentPedalPos === 'horizontal') setLandmarksHorizontalDepois(applySetter);
      else setLandmarksCimaDepois(applySetter);
    }
  };

  const angles = analysisPhase === 'antes'
    ? (currentPedalPos === 'baixo' ? anglesBaixoAntes : currentPedalPos === 'horizontal' ? anglesHorizontalAntes : anglesCimaAntes)
    : (currentPedalPos === 'baixo' ? anglesBaixoDepois : currentPedalPos === 'horizontal' ? anglesHorizontalDepois : anglesCimaDepois);

  // Math helper to get angle between 3 points in degrees
  const getAngle3Points = (A: { x: number; y: number }, B: { x: number; y: number }, C: { x: number; y: number }) => {
    const v1 = { x: A.x - B.x, y: A.y - B.y };
    const v2 = { x: C.x - B.x, y: C.y - B.y };
    const dotProduct = v1.x * v2.x + v1.y * v2.y;
    const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
    const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
    if (mag1 === 0 || mag2 === 0) return 0;
    let cosVal = dotProduct / (mag1 * mag2);
    if (cosVal > 1) cosVal = 1;
    if (cosVal < -1) cosVal = -1;
    return Math.round((Math.acos(cosVal) * 180) / Math.PI);
  };

  const getInterpolatedPoints = (angle: number, phase: 'antes' | 'depois' = analysisPhase) => {
    const ptsCima = phase === 'antes' ? landmarksCimaAntes : landmarksCimaDepois;
    const ptsHoriz = phase === 'antes' ? landmarksHorizontalAntes : landmarksHorizontalDepois;
    const ptsBaixo = phase === 'antes' ? landmarksBaixoAntes : landmarksBaixoDepois;

    const keys: LandmarkKey[] = ['head', 'shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle', 'foot'];
    const interpolated: JointLandmarks = {} as JointLandmarks;

    // Normalize angle to [0, 360)
    const normalized = (angle % 360 + 360) % 360;

    let t = 0;
    let p1: JointLandmarks;
    let p2: JointLandmarks;

    if (normalized >= 0 && normalized <= 90) {
      t = normalized / 90;
      p1 = ptsCima;
      p2 = ptsHoriz;
    } else if (normalized > 90 && normalized <= 180) {
      t = (normalized - 90) / 90;
      p1 = ptsHoriz;
      p2 = ptsBaixo;
    } else if (normalized > 180 && normalized <= 270) {
      t = (normalized - 180) / 90;
      p1 = ptsBaixo;
      p2 = ptsHoriz;
    } else {
      t = (normalized - 270) / 90;
      p1 = ptsHoriz;
      p2 = ptsCima;
    }

    keys.forEach((key) => {
      const pt1 = p1[key] || { x: 200, y: 150 };
      const pt2 = p2[key] || { x: 200, y: 150 };
      interpolated[key] = {
        x: Math.round(pt1.x * (1 - t) + pt2.x * t),
        y: Math.round(pt1.y * (1 - t) + pt2.y * t),
      };
    });

    return interpolated;
  };

  const renderSkeletonSvg = (phase: 'antes' | 'depois') => {
    if (!mostrarEsqueleto) return null;

    const isCustom = simulatorMode === 'custom';

    // Initialize all coordinate variables
    let headX: number, headY: number, shX: number, shY: number, elX: number, elY: number, wrX: number, wrY: number;
    let hipX: number, hipY: number, kneeX: number, kneeY: number, ankleX: number, ankleY: number, footX: number, footY: number;
    let bbX: number, bbY: number, crankRadius: number;
    let seatPostTopX: number, seatPostTopY: number, headTubeTopX: number, headTubeTopY: number, headTubeBottomX: number, headTubeBottomY: number;
    let frontHubX: number, frontHubY: number, rearHubX: number, rearHubY: number;
    let liveKneeAngle: number, standardKnee: number, liveHipAngle: number, liveElbowAngle: number;

    const isMtb = modality === 'MTB';

    if (isCustom) {
      const interp = getInterpolatedPoints(pedalingAngle, phase);
      
      headX = interp.head.x;
      headY = interp.head.y;
      shX = interp.shoulder.x;
      shY = interp.shoulder.y;
      elX = interp.elbow.x;
      elY = interp.elbow.y;
      wrX = interp.wrist.x;
      wrY = interp.wrist.y;
      hipX = interp.hip.x;
      hipY = interp.hip.y;
      kneeX = interp.knee.x;
      kneeY = interp.knee.y;
      ankleX = interp.ankle.x;
      ankleY = interp.ankle.y;
      footX = interp.foot.x;
      footY = interp.foot.y;

      const ptsCima = phase === 'antes' ? landmarksCimaAntes : landmarksCimaDepois;
      const ptsBaixo = phase === 'antes' ? landmarksBaixoAntes : landmarksBaixoDepois;
      
      bbX = (ptsCima.foot.x + ptsBaixo.foot.x) / 2 || 216;
      bbY = (ptsCima.foot.y + ptsBaixo.foot.y) / 2 || 220;
      crankRadius = Math.hypot(footX - bbX, footY - bbY) || 35;

      seatPostTopX = ptsBaixo.hip.x || hipX;
      seatPostTopY = ptsBaixo.hip.y || (hipY + 12);

      const dirFactor = riderDirection === 'left' ? -1 : 1;
      
      headTubeTopX = wrX + 5 * dirFactor;
      headTubeTopY = wrY + 5;
      headTubeBottomX = wrX + 15 * dirFactor;
      headTubeBottomY = wrY + 35;

      frontHubX = bbX + 116 * dirFactor;
      frontHubY = bbY;
      rearHubX = bbX - 84 * dirFactor;
      rearHubY = bbY;

      liveKneeAngle = getAngle3Points({ x: hipX, y: hipY }, { x: kneeX, y: kneeY }, { x: ankleX, y: ankleY });
      standardKnee = liveKneeAngle < 90 ? 180 - liveKneeAngle : liveKneeAngle;
      liveHipAngle = getAngle3Points({ x: shX, y: shY }, { x: hipX, y: hipY }, { x: kneeX, y: kneeY });
      liveElbowAngle = getAngle3Points({ x: shX, y: shY }, { x: elX, y: elY }, { x: wrX, y: wrY });
    } else {
      const rad = pedalingAngle * Math.PI / 180;
      bbX = 216;
      bbY = 220;

      hipY = bbY + 20 - simSaddleHeight * 1.6;
      const verticalHeight = bbY - hipY;
      const seatTubeAngleRad = 73 * Math.PI / 180;
      const setbackFromAngle = verticalHeight / Math.tan(seatTubeAngleRad);
      hipX = bbX + setbackFromAngle + simSaddleSetback * 1.6;

      crankRadius = 35 + (simCrankLength - 170) * 1.5;
      footX = bbX + crankRadius * Math.cos(rad);
      footY = bbY + crankRadius * Math.sin(rad);

      const rawLms = phase === 'antes' ? landmarksBaixoAntes : landmarksBaixoDepois;
      const staticLms = riderDirection === 'right' ? mirrorPoints(rawLms) : rawLms;

      const torsoPix = Math.hypot(staticLms.shoulder.x - staticLms.hip.x, staticLms.shoulder.y - staticLms.hip.y) || 68;
      const femurPix = Math.hypot(staticLms.knee.x - staticLms.hip.x, staticLms.knee.y - staticLms.hip.y) || 75;
      const tibiaPix = Math.hypot(staticLms.ankle.x - staticLms.knee.x, staticLms.ankle.y - staticLms.knee.y) || 72;
      const footOffsetPix = Math.hypot(staticLms.foot.x - staticLms.ankle.x, staticLms.foot.y - staticLms.ankle.y) || 28;
      const upperArmPix = Math.hypot(staticLms.elbow.x - staticLms.shoulder.x, staticLms.elbow.y - staticLms.shoulder.y) || 45;
      const foreArmPix = Math.hypot(staticLms.wrist.x - staticLms.elbow.x, staticLms.wrist.y - staticLms.elbow.y) || 40;
      
      const headDx = staticLms.head.x - staticLms.shoulder.x;
      const headDy = staticLms.head.y - staticLms.shoulder.y;

      const legPix = (femurPix + tibiaPix) || 147;
      const armPix = (upperArmPix + foreArmPix) || 85;

      const femurLength = (inseam * 1.6) * (femurPix / legPix);
      const tibiaLength = (inseam * 1.6) * (tibiaPix / legPix);
      const torsoLength = trunk * 1.6;
      const upperArmLength = (arm * 1.6) * (upperArmPix / armPix);
      const foreArmLength = (arm * 1.6) * (foreArmPix / armPix);
      const footOffsetLength = footOffsetPix * ((inseam * 1.6) / legPix);

      ankleX = footX - footOffsetLength * Math.cos(rad + 0.3);
      ankleY = footY - footOffsetLength * Math.sin(rad + 0.3);

      const dx = ankleX - hipX;
      const dy = ankleY - hipY;
      const d = Math.hypot(dx, dy);

      kneeX = (hipX + ankleX) / 2;
      kneeY = (hipY + ankleY) / 2;

      if (d > 0) {
        const r1 = femurLength;
        const r2 = tibiaLength;
        if (d >= r1 + r2) {
          kneeX = hipX + (r1 * dx) / d;
          kneeY = hipY + (r1 * dy) / d;
        } else if (d <= Math.abs(r1 - r2)) {
          kneeX = hipX - (r1 * dx) / d;
          kneeY = hipY - (r1 * dy) / d;
        } else {
          const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
          const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
          const x2 = hipX + (a * dx) / d;
          const y2 = hipY + (a * dy) / d;
          kneeX = x2 - (h * dy) / d;
          kneeY = y2 + (h * dx) / d;
        }
      }

      wrX = isMtb ? 124 : 140;
      wrY = isMtb ? 128 : 155;

      const staticTrunkAngle = Math.atan2(staticLms.shoulder.y - staticLms.hip.y, staticLms.shoulder.x - staticLms.hip.x);
      shX = hipX + torsoLength * Math.cos(staticTrunkAngle);
      shY = hipY + torsoLength * Math.sin(staticTrunkAngle);

      headX = shX + headDx * (torsoLength / torsoPix);
      headY = shY + headDy * (torsoLength / torsoPix);

      const dx_el = wrX - shX;
      const dy_el = wrY - shY;
      const d_el = Math.hypot(dx_el, dy_el);

      elX = isMtb ? 154 : 165;
      elY = isMtb ? 114 : 125;

      if (d_el > 0) {
        const r1 = upperArmLength;
        const r2 = foreArmLength;
        if (d_el >= r1 + r2) {
          elX = shX + (r1 * dx_el) / d_el;
          elY = shY + (r1 * dy_el) / d_el;
        } else {
          const a = (r1 * r1 - r2 * r2 + d_el * d_el) / (2 * d_el);
          const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
          const x2 = shX + (a * dx_el) / d_el;
          const y2 = shY + (a * dy_el) / d_el;
          elX = x2 + (h * dy_el) / d_el;
          elY = y2 - (h * dx_el) / d_el;
        }
      }

      seatPostTopX = hipX;
      seatPostTopY = hipY + 12;
      headTubeTopX = 135;
      headTubeTopY = 135;
      headTubeBottomX = 130;
      headTubeBottomY = 155;
      frontHubX = 100;
      frontHubY = bbY;
      rearHubX = 300;
      rearHubY = bbY;

      liveKneeAngle = getAngle3Points({ x: hipX, y: hipY }, { x: kneeX, y: kneeY }, { x: ankleX, y: ankleY });
      standardKnee = liveKneeAngle < 90 ? 180 - liveKneeAngle : liveKneeAngle;
      liveHipAngle = getAngle3Points({ x: shX, y: shY }, { x: hipX, y: hipY }, { x: kneeX, y: kneeY });
      liveElbowAngle = getAngle3Points({ x: shX, y: shY }, { x: elX, y: elY }, { x: wrX, y: wrY });
    }

    const seatCollarMultiplier = isMtb ? 0.60 : 0.70;
    const seatCollarX = bbX + (seatPostTopX - bbX) * seatCollarMultiplier;
    const seatCollarY = bbY + (seatPostTopY - bbY) * seatCollarMultiplier;

    return (
      <svg viewBox="0 0 400 320" className="absolute inset-0 w-full h-full pointer-events-none z-10">
        <g className="opacity-10">
          <line x1="100" y1="0" x2="100" y2="320" className="stroke-slate-500 stroke-[0.5px]" />
          <line x1="200" y1="0" x2="200" y2="320" className="stroke-slate-500 stroke-[0.5px]" />
          <line x1="300" y1="0" x2="300" y2="320" className="stroke-slate-500 stroke-[0.5px]" />
          <line x1="0" y1="100" x2="400" y2="100" className="stroke-slate-500 stroke-[0.5px]" />
          <line x1="0" y1="200" x2="400" y2="200" className="stroke-slate-500 stroke-[0.5px]" />
        </g>
        <g transform={`translate(${overlayX}, ${overlayY}) scale(${overlayScale})`}>
          <g transform={riderDirection === 'left' ? '' : 'translate(400, 0) scale(-1, 1)'}>
            {/* BIKE CAD SKELETON - COMPLETE & DETAILED */}
            <g id="bike-full-skeleton">
              {/* Rear Wheel (Roda Traseira) */}
              {isMtb ? (
                <g>
                  <circle cx={rearHubX} cy={rearHubY} r="56" className="stroke-slate-900/60 stroke-[6px] fill-none" />
                  <circle cx={rearHubX} cy={rearHubY} r="59" className="stroke-slate-900/10 stroke-[2px] stroke-dashed fill-none" style={{ strokeDasharray: '3, 5' }} />
                  <circle cx={rearHubX} cy={rearHubY} r="52" className="stroke-slate-700/35 stroke-[2px] fill-none" />
                </g>
              ) : (
                <g>
                  <circle cx={rearHubX} cy={rearHubY} r="56" className="stroke-slate-900/40 stroke-[3px] fill-none" />
                  <circle cx={rearHubX} cy={rearHubY} r="53" className="stroke-slate-700/30 stroke-[1.5px] fill-none" />
                </g>
              )}
              <circle cx={rearHubX} cy={rearHubY} r="48" className="stroke-slate-800/15 stroke-[1px] fill-none" />
              {/* Spokes Rear */}
              <line x1={rearHubX} y1={rearHubY - 56} x2={rearHubX} y2={rearHubY + 56} className="stroke-slate-800/15 stroke-[0.5px]" />
              <line x1={rearHubX - 56} y1={rearHubY} x2={rearHubX + 56} y2={rearHubY} className="stroke-slate-800/15 stroke-[0.5px]" />
              <line x1={rearHubX - 40} y1={rearHubY - 40} x2={rearHubX + 40} y2={rearHubY + 40} className="stroke-slate-800/15 stroke-[0.5px]" />
              <line x1={rearHubX - 40} y1={rearHubY + 40} x2={rearHubX + 40} y2={rearHubY - 40} className="stroke-slate-800/15 stroke-[0.5px]" />
              <circle cx={rearHubX} cy={rearHubY} r="4" className="fill-slate-600 stroke-slate-800/40 stroke-[1px]" />

              {/* Front Wheel (Roda Dianteira) */}
              {isMtb ? (
                <g>
                  <circle cx={frontHubX} cy={frontHubY} r="56" className="stroke-slate-900/60 stroke-[6px] fill-none" />
                  <circle cx={frontHubX} cy={frontHubY} r="59" className="stroke-slate-900/10 stroke-[2px] stroke-dashed fill-none" style={{ strokeDasharray: '3, 5' }} />
                  <circle cx={frontHubX} cy={frontHubY} r="52" className="stroke-slate-700/35 stroke-[2px] fill-none" />
                </g>
              ) : (
                <g>
                  <circle cx={frontHubX} cy={frontHubY} r="56" className="stroke-slate-900/40 stroke-[3px] fill-none" />
                  <circle cx={frontHubX} cy={frontHubY} r="53" className="stroke-slate-700/30 stroke-[1.5px] fill-none" />
                </g>
              )}
              <circle cx={frontHubX} cy={frontHubY} r="48" className="stroke-slate-800/15 stroke-[1px] fill-none" />
              {/* Spokes Front */}
              <line x1={frontHubX} y1={frontHubY - 56} x2={frontHubX} y2={frontHubY + 56} className="stroke-slate-800/15 stroke-[0.5px]" />
              <line x1={frontHubX - 56} y1={frontHubY} x2={frontHubX + 56} y2={frontHubY} className="stroke-slate-800/15 stroke-[0.5px]" />
              <line x1={frontHubX - 40} y1={frontHubY - 40} x2={frontHubX + 40} y2={frontHubY + 40} className="stroke-slate-800/15 stroke-[0.5px]" />
              <line x1={frontHubX - 40} y1={frontHubY + 40} x2={frontHubX + 40} y2={frontHubY - 40} className="stroke-slate-800/15 stroke-[0.5px]" />
              <circle cx={frontHubX} cy={frontHubY} r="4" className="fill-slate-600 stroke-slate-800/40 stroke-[1px]" />

              {/* Drive Train (Transmissão) */}
              <circle cx={bbX} cy={bbY} r="16" className="stroke-slate-600/35 stroke-[1.5px] fill-none" />
              <circle cx={rearHubX} cy={rearHubY} r="10" className="stroke-slate-600/40 stroke-[1.5px] fill-none" />
              <line x1={bbX} y1={bbY - 16} x2={rearHubX} y2={rearHubY - 10} className="stroke-slate-600/20 stroke-[1.2px]" />
              <line x1={bbX} y1={bbY + 16} x2={rearHubX} y2={rearHubY + 10} className="stroke-slate-600/20 stroke-[1.2px]" />

              {/* Carbon Frame Tubes */}
              {/* Chainstay */}
              <line x1={bbX} y1={bbY} x2={rearHubX} y2={rearHubY} className="stroke-slate-500/35 stroke-[3px] stroke-linecap-round" />
              {/* Seatstay */}
              <line x1={rearHubX} y1={rearHubY} x2={seatCollarX} y2={seatCollarY} className="stroke-slate-500/35 stroke-[2px] stroke-linecap-round" />
              {/* Seattube */}
              <line x1={bbX} y1={bbY} x2={seatCollarX} y2={seatCollarY} className="stroke-slate-500/45 stroke-[4px] stroke-linecap-round" />
              {/* Downtube */}
              <line x1={bbX} y1={bbY} x2={headTubeBottomX} y2={headTubeBottomY} className="stroke-slate-500/50 stroke-[5px] stroke-linecap-round" />
              {/* Toptube */}
              <line x1={seatCollarX} y1={seatCollarY} x2={headTubeTopX} y2={headTubeTopY} className="stroke-slate-500/40 stroke-[3.5px] stroke-linecap-round" />
              {/* Headtube */}
              <line x1={headTubeTopX} y1={headTubeTopY} x2={headTubeBottomX} y2={headTubeBottomY} className="stroke-slate-500/55 stroke-[4.5px] stroke-linecap-round" />

              {/* Fork */}
              {isMtb ? (
                <g id="mtb-suspension-fork">
                  <line x1={headTubeBottomX - 3} y1={headTubeBottomY} x2={headTubeBottomX + 3} y2={headTubeBottomY} className="stroke-slate-600 stroke-[5px]" />
                  <line x1={headTubeBottomX} y1={headTubeBottomY} x2={headTubeBottomX * 0.6 + frontHubX * 0.4} y2={headTubeBottomY * 0.6 + frontHubY * 0.4} className="stroke-amber-500 stroke-[3px]" />
                  <line x1={headTubeBottomX * 0.6 + frontHubX * 0.4} y1={headTubeBottomY * 0.6 + frontHubY * 0.4} x2={frontHubX} y2={frontHubY} className="stroke-slate-700 stroke-[5px] stroke-linecap-round" />
                  <circle cx={headTubeBottomX * 0.58 + frontHubX * 0.42} cy={headTubeBottomY * 0.58 + frontHubY * 0.42} r="3" className="fill-slate-600" />
                </g>
              ) : (
                <line x1={headTubeBottomX} y1={headTubeBottomY} x2={frontHubX} y2={frontHubY} className="stroke-slate-500/45 stroke-[3px] stroke-linecap-round" />
              )}

              {/* Seatpost */}
              <line x1={seatCollarX} y1={seatCollarY} x2={seatPostTopX} y2={seatPostTopY} className="stroke-slate-400/70 stroke-[2.5px] stroke-linecap-round" />

              {/* Saddle */}
              <path 
                d={`M ${seatPostTopX - 11} ${seatPostTopY} Q ${seatPostTopX + 2} ${seatPostTopY - 4} ${seatPostTopX + 15} ${seatPostTopY + 1} Q ${seatPostTopX - 3} ${seatPostTopY + 5} ${seatPostTopX - 11} ${seatPostTopY}`} 
                className="fill-slate-800 stroke-slate-500/60 stroke-[1px]" 
              />

              {/* Handlebars & Stem */}
              {isMtb ? (
                <g id="mtb-handlebar">
                  <line x1={headTubeTopX} y1={headTubeTopY} x2={wrX} y2={wrY} className="stroke-slate-700/80 stroke-[4px]" />
                  <line x1={wrX - 8} y1={wrY} x2={wrX + 8} y2={wrY} className="stroke-slate-800 stroke-[4.5px] stroke-linecap-round" />
                  <circle cx={wrX} cy={wrY} r="3" className="fill-slate-400" />
                  <line x1={wrX} y1={wrY} x2={wrX - 6} y2={wrY + 10} className="stroke-slate-500 stroke-[1.5px]" />
                </g>
              ) : (
                <g id="road-handlebar">
                  <line x1={headTubeTopX} y1={headTubeTopY} x2={wrX} y2={wrY} className="stroke-slate-700/70 stroke-[3px]" />
                  <path d={`M ${wrX} ${wrY} C ${wrX - 14} ${wrY} ${wrX - 12} ${wrY + 21} ${wrX + 10} ${wrY + 21}`} className="stroke-slate-600/70 stroke-[2.5px] fill-none" />
                  <path d={`M ${wrX - 8} ${wrY + 3} L ${wrX - 10} ${wrY + 13}`} className="stroke-slate-500 stroke-[1.8px] fill-none" />
                </g>
              )}
            </g>

            {/* Dynamic crank guide */}
            <circle cx={bbX} cy={bbY} r={crankRadius} className="stroke-slate-700/30 stroke-1 stroke-dashed fill-none" />
            {/* Animated crank arm */}
            <line x1={bbX} y1={bbY} x2={footX} y2={footY} className="stroke-amber-400 stroke-2.5 animate-pulse" />

            {/* Human biomechanical skeleton - visible if enabled */}
            {mostrarEsqueleto && (
              <>
                {/* Torso */}
                <line x1={shX} y1={shY} x2={hipX} y2={hipY} className="stroke-cyan-400 stroke-2" />
                {/* Arms */}
                <line x1={shX} y1={shY} x2={elX} y2={elY} className="stroke-indigo-400 stroke-2" />
                <line x1={elX} y1={elY} x2={wrX} y2={wrY} className="stroke-indigo-400 stroke-2" />
                {/* Legs */}
                <line x1={hipX} y1={hipY} x2={kneeX} y2={kneeY} className="stroke-emerald-400 stroke-3" />
                <line x1={kneeX} y1={kneeY} x2={ankleX} y2={ankleY} className="stroke-emerald-400 stroke-3" />
                <line x1={ankleX} y1={ankleY} x2={footX} y2={footY} className="stroke-amber-400 stroke-2" />

                {/* Head representation */}
                <g>
                  <circle cx={headX} cy={headY} r="9" className="fill-cyan-400 stroke-cyan-300 stroke-[1px]" />
                  <text x={headX} y={headY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Cab</text>
                </g>
                <line x1={headX} y1={headY} x2={shX} y2={shY} className="stroke-cyan-400/30 stroke-1" />

                {/* Node joints */}
                <g>
                  <circle cx={shX} cy={shY} r="9" className="fill-cyan-400 stroke-cyan-300 stroke-[1px]" />
                  <text x={shX} y={shY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Omb</text>
                </g>
                <g>
                  <circle cx={elX} cy={elY} r="9" className="fill-indigo-400 stroke-indigo-300 stroke-[1px]" />
                  <text x={elX} y={elY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Cot</text>
                </g>
                <g>
                  <circle cx={wrX} cy={wrY} r="9" className="fill-indigo-400 stroke-indigo-300 stroke-[1px]" />
                  <text x={wrX} y={wrY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Pun</text>
                </g>
                <g>
                  <circle cx={hipX} cy={hipY} r="9" className="fill-cyan-400 stroke-cyan-300 stroke-[1px]" />
                  <text x={hipX} y={hipY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Qua</text>
                </g>
                <g className="animate-pulse">
                  <circle cx={kneeX} cy={kneeY} r="9" className="fill-emerald-400 stroke-emerald-300 stroke-[1px]" />
                  <text x={kneeX} y={kneeY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Joe</text>
                </g>
                <g>
                  <circle cx={ankleX} cy={ankleY} r="9" className="fill-emerald-400 stroke-emerald-300 stroke-[1px]" />
                  <text x={ankleX} y={ankleY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Tor</text>
                </g>
                <g>
                  <circle cx={footX} cy={footY} r="9" className="fill-amber-400 stroke-amber-300 stroke-[1px]" />
                  <text x={footX} y={footY + 2.5} textAnchor="middle" className="fill-slate-950 font-mono text-[7px] font-extrabold">Pe</text>
                </g>

                {/* Live overlay labels with mirroring correction */}
                <g transform={`translate(${kneeX + 15}, ${kneeY}) ${riderDirection === 'left' ? '' : 'scale(-1, 1)'}`}>
                  <rect x="-15" y="-10" width="30" height="13" rx="2" className="fill-slate-900/95 stroke-emerald-400 stroke-[0.5px]" />
                  <text x="0" y="3" textAnchor="middle" className="fill-emerald-400 font-mono text-[8px] font-bold">{standardKnee}°</text>
                </g>

                <g transform={`translate(${hipX + 15}, ${hipY - 15}) ${riderDirection === 'left' ? '' : 'scale(-1, 1)'}`}>
                  <rect x="-15" y="-10" width="30" height="13" rx="2" className="fill-slate-900/95 stroke-cyan-400 stroke-[0.5px]" />
                  <text x="0" y="3" textAnchor="middle" className="fill-cyan-400 font-mono text-[8px] font-bold">
                    {liveHipAngle}°
                  </text>
                </g>

                <g transform={`translate(${elX + 15}, ${elY - 15}) ${riderDirection === 'left' ? '' : 'scale(-1, 1)'}`}>
                  <rect x="-15" y="-10" width="30" height="13" rx="2" className="fill-slate-900/95 stroke-indigo-400 stroke-[0.5px]" />
                  <text x="0" y="3" textAnchor="middle" className="fill-indigo-400 font-mono text-[8px] font-bold">
                    {liveElbowAngle}°
                  </text>
                </g>
              </>
            )}
          </g>
        </g>
      </svg>
    );
  };

  const handlePedalPositionSelect = (pos: 'baixo' | 'horizontal' | 'cima') => {
    setCurrentPedalPos(pos);
    setIsSimulating(false);
    
    let angle = 180;
    let fraction = 0.5;
    if (pos === 'cima') {
      angle = 0;
      fraction = 0;
    } else if (pos === 'horizontal') {
      angle = 90;
      fraction = 0.25;
    }
    
    setPedalingAngle(angle);
    
    if (videoRef.current && isFinite(videoRef.current.duration)) {
      videoRef.current.currentTime = videoRef.current.duration * fraction;
    }
  };

  const runCalculationOfAngles = (pts: JointLandmarks): AngleCalculations => {
    let kneeAngle = getAngle3Points(pts.hip, pts.knee, pts.ankle);
    if (kneeAngle < 90) kneeAngle = 180 - kneeAngle;
    const hipAngle = getAngle3Points(pts.shoulder, pts.hip, pts.knee);
    const shoulderAngle = getAngle3Points(pts.hip, pts.shoulder, pts.elbow);
    let elbowAngle = getAngle3Points(pts.shoulder, pts.elbow, pts.wrist);
    if (elbowAngle > 90) elbowAngle = 180 - elbowAngle;
    const dy = pts.hip.y - pts.shoulder.y;
    const dx = pts.hip.x - pts.shoulder.x;
    const trunkIncline = Math.round((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI);

    return {
      kneeAngle,
      hipAngle,
      shoulderAngle,
      elbowAngle: Math.max(10, elbowAngle),
      trunkIncline: Math.max(15, trunkIncline),
      kneeAlignment: 'Excelente',
      bodySymmetry: 96 + Math.round(Math.random() * 3)
    };
  };

  useEffect(() => {
    setAnglesBaixoAntes(runCalculationOfAngles(landmarksBaixoAntes));
  }, [landmarksBaixoAntes]);

  useEffect(() => {
    setAnglesBaixoDepois(runCalculationOfAngles(landmarksBaixoDepois));
  }, [landmarksBaixoDepois]);

  useEffect(() => {
    setAnglesHorizontalAntes(runCalculationOfAngles(landmarksHorizontalAntes));
  }, [landmarksHorizontalAntes]);

  useEffect(() => {
    setAnglesHorizontalDepois(runCalculationOfAngles(landmarksHorizontalDepois));
  }, [landmarksHorizontalDepois]);

  useEffect(() => {
    setAnglesCimaAntes(runCalculationOfAngles(landmarksCimaAntes));
  }, [landmarksCimaAntes]);

  useEffect(() => {
    setAnglesCimaDepois(runCalculationOfAngles(landmarksCimaDepois));
  }, [landmarksCimaDepois]);

  // Animated Pedaling Loop
  useEffect(() => {
    let timer: any;
    if (isSimulating && currentStep === 2 && step2View === 'dynamic') {
      const stepMs = 30;
      // Convert cadence in RPM to step-degrees
      const degreesPerStep = (simulationCadence / 60) * 360 * (stepMs / 1000);
      timer = setInterval(() => {
        setPedalingAngle(prev => (prev - degreesPerStep + 360) % 360);
      }, stepMs);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isSimulating, currentStep, step2View, simulationCadence]);

  // Synchronize video play/pause with simulation state
  useEffect(() => {
    if (currentStep === 2 && step2View === 'dynamic') {
      if (dynamicViewMode === 'split') {
        if (isSimulating) {
          if (videoAntesRef.current) videoAntesRef.current.play().catch(() => {});
          if (videoDepoisRef.current) videoDepoisRef.current.play().catch(() => {});
        } else {
          if (videoAntesRef.current) videoAntesRef.current.pause();
          if (videoDepoisRef.current) videoDepoisRef.current.pause();
        }
      } else if (videoRef.current) {
        if (isSimulating) {
          videoRef.current.play().catch(() => {});
        } else {
          videoRef.current.pause();
        }
      }
    }
  }, [isSimulating, currentStep, step2View, dynamicViewMode, attachedVideoUrl, attachedVideoUrlAntes, attachedVideoUrlDepois]);

  // Video capture for virtual overlay
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (virtualCamera && step2View === 'dynamic' && currentStep === 2) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 400, height: 320 } })
        .then(s => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch(err => {
          console.error(err);
          setCameraError('Permissão para webcam foi negada ou dispositivo indisponível.');
        });
    } else {
      if (stream) {
        (stream as MediaStream).getTracks().forEach(t => t.stop());
      }
    }
    return () => {
      if (stream) {
        (stream as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, [virtualCamera, step2View, currentStep]);

  // Auto Calibration solver comparing default SVG points to user-placed landmarks
  const autoCalibrateOverlay = () => {
    setIsCalibrating(true);
    setTimeout(() => {
      // Use active user-dragged landmarks based on selected analysis phase
      const activePts = analysisPhase === 'antes' ? landmarksBaixoAntes : landmarksBaixoDepois;
      
      // Default SVG values
      const bbX = 216;
      const bbY = 220;
      const defaultSvgHipY = bbY + 20 - simSaddleHeight * 1.6;
      const verticalHeight = bbY - defaultSvgHipY;
      const seatTubeAngleRad = 73 * Math.PI / 180;
      const setbackFromAngle = verticalHeight / Math.tan(seatTubeAngleRad);
      const defaultSvgHipX = bbX + setbackFromAngle + simSaddleSetback * 1.6;
      
      // Calculate user leg height and arm length
      const userLegHeight = Math.abs(activePts.hip.y - activePts.ankle.y) || 120;
      const svgLegHeight = 125; // 255 (spindle center + crank) - 130 (hip)
      
      // Calculate scale
      let calculatedScale = userLegHeight / svgLegHeight;
      calculatedScale = Math.max(0.6, Math.min(1.8, calculatedScale));
      
      // Calculate X and Y offsets so hips align perfectly
      const isLeft = riderDirection === 'left';
      const alignedSvgHipX = isLeft ? defaultSvgHipX : (400 - defaultSvgHipX);
      
      const calculatedX = activePts.hip.x - (alignedSvgHipX * calculatedScale);
      const calculatedY = activePts.hip.y - (defaultSvgHipY * calculatedScale);
      
      setOverlayScale(calculatedScale);
      setOverlayX(calculatedX);
      setOverlayY(calculatedY);
      setIsCalibrating(false);
    }, 1200);
  };

  // Save current dynamic overlay scale & position alignment
  const saveAlignmentSettings = () => {
    setSavedOverlayScale(overlayScale);
    setSavedOverlayX(overlayX);
    setSavedOverlayY(overlayY);
    setShowSavedFeedback(true);
    setTimeout(() => {
      setShowSavedFeedback(false);
    }, 2000);
  };

  // Restore previously saved dynamic overlay scale & position alignment
  const restoreAlignmentSettings = () => {
    if (savedOverlayScale !== null && savedOverlayX !== null && savedOverlayY !== null) {
      setOverlayScale(savedOverlayScale);
      setOverlayX(savedOverlayX);
      setOverlayY(savedOverlayY);
    }
  };

  // Run auto calibration automatically when video loads
  useEffect(() => {
    if (attachedVideoUrl && currentStep === 2 && step2View === 'dynamic') {
      const activePts = analysisPhase === 'antes' ? landmarksBaixoAntes : landmarksBaixoDepois;
      const bbX = 216;
      const bbY = 220;
      const defaultSvgHipY = bbY + 20 - simSaddleHeight * 1.6;
      const verticalHeight = bbY - defaultSvgHipY;
      const seatTubeAngleRad = 73 * Math.PI / 180;
      const setbackFromAngle = verticalHeight / Math.tan(seatTubeAngleRad);
      const defaultSvgHipX = bbX + setbackFromAngle + simSaddleSetback * 1.6;
      const userLegHeight = Math.abs(activePts.hip.y - activePts.ankle.y) || 120;
      const svgLegHeight = 125;
      let calculatedScale = userLegHeight / svgLegHeight;
      calculatedScale = Math.max(0.6, Math.min(1.8, calculatedScale));
      const isLeft = riderDirection === 'left';
      const alignedSvgHipX = isLeft ? defaultSvgHipX : (400 - defaultSvgHipX);
      const calculatedX = activePts.hip.x - (alignedSvgHipX * calculatedScale);
      const calculatedY = activePts.hip.y - (defaultSvgHipY * calculatedScale);
      setOverlayScale(calculatedScale);
      setOverlayX(calculatedX);
      setOverlayY(calculatedY);
    }
  }, [attachedVideoUrl, currentStep, step2View, riderDirection, landmarksBaixoAntes, landmarksBaixoDepois, analysisPhase, simSaddleSetback, simSaddleHeight]);

  // Calibration scanning laser movement simulation
  useEffect(() => {
    if (!isCalibrating) return;
    let dir = 1;
    const interval = setInterval(() => {
      setLaserPosition(prev => {
        if (prev >= 100) dir = -1;
        if (prev <= 0) dir = 1;
        return prev + dir * 5;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [isCalibrating]);

  // Motion detection for automatic cadence synchronization
  useEffect(() => {
    if (!attachedVideoUrl || !autoSyncCadence || step2View !== 'dynamic' || currentStep !== 2) {
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 40;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let previousFrameData: Uint8ClampedArray | null = null;
    let lastPeakTime = 0;
    let peaks: number[] = [];
    let intervalId: any;

    const analyzeFrame = () => {
      if (video.paused || video.ended) return;

      try {
        ctx.drawImage(video, 180, 200, 40, 40, 0, 0, 40, 40);
        const frame = ctx.getImageData(0, 0, 40, 40);
        const data = frame.data;

        if (previousFrameData) {
          let diffSum = 0;
          for (let i = 0; i < data.length; i += 4) {
            const prevGrey = (previousFrameData[i] + previousFrameData[i+1] + previousFrameData[i+2]) / 3;
            const currGrey = (data[i] + data[i+1] + data[i+2]) / 3;
            diffSum += Math.abs(currGrey - prevGrey);
          }

          const averageDiff = diffSum / (40 * 40);
          const threshold = 6;
          if (averageDiff > threshold) {
            const now = Date.now();
            if (now - lastPeakTime > 500 && now - lastPeakTime < 1500) {
              const timeDiff = (now - lastPeakTime) / 1000;
              lastPeakTime = now;
              const computedRpm = Math.round(60 / timeDiff);
              if (computedRpm >= 50 && computedRpm <= 110) {
                peaks.push(computedRpm);
                if (peaks.length > 3) peaks.shift();
                const averageRpm = Math.round(peaks.reduce((a, b) => a + b, 0) / peaks.length);
                setSimulationCadence(averageRpm);
              }
            } else if (now - lastPeakTime >= 1500 || lastPeakTime === 0) {
              lastPeakTime = now;
            }
          }
        }

        previousFrameData = data;
      } catch (e) {
        // Safe catch
      }
    };

    intervalId = setInterval(analyzeFrame, 120);

    return () => {
      clearInterval(intervalId);
    };
  }, [attachedVideoUrl, autoSyncCadence, step2View, currentStep]);

  // Interactive landmark canvas dragging
  const containerRef = useRef<HTMLDivElement>(null);
  const containerSimRef = useRef<HTMLDivElement>(null);
  const [draggingPoint, setDraggingPoint] = useState<LandmarkKey | null>(null);

  const handlePointerDown = (key: LandmarkKey) => {
    setDraggingPoint(key);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingPoint) return;
    const activeContainer = step2View === 'simulator' ? containerSimRef.current : containerRef.current;
    if (!activeContainer) return;
    
    const rect = activeContainer.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

    // Map to coordinate space (relative percentage or absolute 400x320)
    let relativeX = Math.round((x / rect.width) * 400);
    let relativeY = Math.round((y / rect.height) * 320);

    // Apply inverse transform if in simulator view to align with scaled/translated/mirrored SVG
    if (step2View === 'simulator') {
      relativeX = Math.round((relativeX - overlayX) / overlayScale);
      relativeY = Math.round((relativeY - overlayY) / overlayScale);

      if (riderDirection !== 'left') {
        relativeX = 400 - relativeX;
      }
    }

    setLandmarks(prev => ({
      ...prev,
      [draggingPoint]: { x: relativeX, y: relativeY }
    }));
  };

  const handlePointerUp = () => {
    setDraggingPoint(null);
  };

  // Image upload handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotoLateral(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
      // Clear value so the same file selection triggers onChange again (vital for tab switches)
      e.target.value = '';
    }
  };

  // Pre-configured templates based on modalities for skeletal lines helper
  const loadSkeletonTemplate = () => {
    let basePoints: JointLandmarks;
    if (modality === 'MTB') {
      basePoints = {
        head: { x: 210, y: 65 },
        shoulder: { x: 195, y: 88 },
        elbow: { x: 168, y: 128 },
        wrist: { x: 138, y: 154 },
        hip: { x: 245, y: 155 },
        knee: { x: 178, y: 202 },
        ankle: { x: 208, y: 260 },
        foot: { x: 188, y: 284 }
      };
    } else if (modality === 'Triathlon') {
      basePoints = {
        head: { x: 175, y: 80 },
        shoulder: { x: 168, y: 102 },
        elbow: { x: 140, y: 135 },
        wrist: { x: 110, y: 150 },
        hip: { x: 228, y: 140 },
        knee: { x: 164, y: 188 },
        ankle: { x: 194, y: 248 },
        foot: { x: 174, y: 272 }
      };
    } else { // road / gravel
      basePoints = {
        head: { x: 195, y: 70 },
        shoulder: { x: 185, y: 90 },
        elbow: { x: 165, y: 125 },
        wrist: { x: 140, y: 155 },
        hip: { x: 235, y: 150 },
        knee: { x: 175, y: 195 },
        ankle: { x: 205, y: 255 },
        foot: { x: 185, y: 280 }
      };
    }

    if (riderDirection === 'right') {
      const inverted: JointLandmarks = {
        head: { x: 400 - basePoints.head.x, y: basePoints.head.y },
        shoulder: { x: 400 - basePoints.shoulder.x, y: basePoints.shoulder.y },
        elbow: { x: 400 - basePoints.elbow.x, y: basePoints.elbow.y },
        wrist: { x: 400 - basePoints.wrist.x, y: basePoints.wrist.y },
        hip: { x: 400 - basePoints.hip.x, y: basePoints.hip.y },
        knee: { x: 400 - basePoints.knee.x, y: basePoints.knee.y },
        ankle: { x: 400 - basePoints.ankle.x, y: basePoints.ankle.y },
        foot: { x: 400 - basePoints.foot.x, y: basePoints.foot.y }
      };
      setLandmarks(inverted);
    } else {
      setLandmarks(basePoints);
    }
  };

  const toggleRiderDirection = () => {
    const nextDirection = riderDirection === 'left' ? 'right' : 'left';
    setRiderDirection(nextDirection);
    // Espelha os pontos atuais horizontalmente para que o usuário não perca seus ajustes finos
    setLandmarks(prev => ({
      head: { x: 400 - prev.head.x, y: prev.head.y },
      shoulder: { x: 400 - prev.shoulder.x, y: prev.shoulder.y },
      elbow: { x: 400 - prev.elbow.x, y: prev.elbow.y },
      wrist: { x: 400 - prev.wrist.x, y: prev.wrist.y },
      hip: { x: 400 - prev.hip.x, y: prev.hip.y },
      knee: { x: 400 - prev.knee.x, y: prev.knee.y },
      ankle: { x: 400 - prev.ankle.x, y: prev.ankle.y },
      foot: { x: 400 - prev.foot.x, y: prev.foot.y }
    }));
  };

  // Dynamic calculations based on Biomechanical formulae
  const rawLemondSaddleHeight = inseam * 0.883; // in cm
  const lemondSaddleHeightMm = Math.round(rawLemondSaddleHeight * 10);
  
  // Hamley Saddle height outputs the distance from top of saddle to bottom spindle axis
  const hamleySaddleHeightMm = Math.round(inseam * 1.09 * 10);

  // Crank recommendation sizing details
  let recommendedCrank: number;
  if (inseam < 75) recommendedCrank = 165.0;
  else if (inseam < 80) recommendedCrank = 170.0;
  else if (inseam < 85) recommendedCrank = 172.5;
  else recommendedCrank = 175.0;

  // Cockpit recommendation (Reach + Stem length) based on trunk + arm dimension ratio
  const recommendedCockpitWidth = shoulderWidth * 10; // equal shoulder width in mm
  const targetReachCockpit = Math.round(((trunk + arm) / 2) * 10);

  // Compare original bike settings if selected
  const activeBike = bicycles.find(b => b.id === selectedBikeId);
  const currentSaddleH = activeBike?.saddleHeight || lemondSaddleHeightMm - 12;
  const currentSaddleS = activeBike?.saddleSetback || 50;
  const currentStemL = activeBike?.stemLength || 100;
  const currentCrankL = activeBike?.crankLength || 172.5;
  const currentBarWidth = activeBike?.handlebarWidth || 420;
  const currentBarHeight = activeBike?.handlebarHeight || 930;

  // Compile recommended targets
  const targetSaddleH = lemondSaddleHeightMm;
  const targetSaddleS = Math.round(inseam * 0.72) - 10; // biomechanic setback formula approximation
  const targetStemL = currentStemL + (angles.trunkIncline > 48 ? 10 : angles.trunkIncline < 38 ? -10 : 0);
  const targetBarWidth = recommendedCockpitWidth;
  const targetCrankL = recommendedCrank;
  const targetBarH = currentBarHeight + (discomforts.toLowerCase().includes('lombar') || discomforts.toLowerCase().includes('dor') ? 15 : 0);

  // Recommendation engine values compilation
  const [recommendations, setRecommendations] = useState<FitRecommendation[]>([]);
  const [fitterComments, setFitterComments] = useState('');
  const [fitterObservation, setFitterObservation] = useState('');
  const [fitterSignature, setFitterSignature] = useState('Carlos de Souza - Biomecânico Sênior ID 10982');

  useEffect(() => {
    if (loggedUser?.name) {
      setFitterSignature(loggedUser.name);
    }
  }, [loggedUser]);

  // Synchronize virtual biomechanical skeleton parameters with the physical measurements from the static step
  useEffect(() => {
    if (analysisPhase === 'antes') {
      setSimSaddleHeight(Math.round((currentSaddleH / 10) * 10) / 10);
      setSimSaddleSetback(Math.round((currentSaddleS / 10) * 10) / 10);
      setSimCrankLength(currentCrankL);
    } else {
      setSimSaddleHeight(Math.round((targetSaddleH / 10) * 10) / 10);
      setSimSaddleSetback(Math.round((targetSaddleS / 10) * 10) / 10);
      setSimCrankLength(targetCrankL);
    }
  }, [analysisPhase, currentSaddleH, currentSaddleS, targetSaddleH, targetSaddleS, currentCrankL, targetCrankL]);

  const [isQueryingAi, setIsQueryingAi] = useState(false);

  // Trigger Local rules compiler or AI compilation
  const compileLocalAjustes = () => {
    const list: FitRecommendation[] = [];

    // Saddle height delta
    const deltaHeight = targetSaddleH - currentSaddleH;
    if (Math.abs(deltaHeight) > 3) {
      list.push({
        id: 'rec-l1',
        category: 'selim',
        title: deltaHeight > 0 ? 'Elevar Altura do Selim' : 'Reduzir Altura do Selim',
        suggestedAction: `${deltaHeight > 0 ? 'Subir' : 'Baixar'} o selim em ${Math.abs(deltaHeight)}mm (De ${currentSaddleH}mm para ${targetSaddleH}mm)`,
        biomechanicalReason: `Sua altura atual é de ${currentSaddleH}mm. Pelo cavalo de ${inseam}cm, a fórmula Lemond prevê ${targetSaddleH}mm. Isso previne dores anteriores no joelho e estresse fêmoro-patelar.`,
        impactLevel: 'Alto',
        priority: 'Crítica'
      });
    }

    // Stem length delta
    const deltaStem = targetStemL - currentStemL;
    if (Math.abs(deltaStem) > 5) {
      list.push({
        id: 'rec-l2',
        category: 'mesa',
        title: deltaStem > 0 ? 'Mesa mais Longa' : 'Mesa mais Curta',
        suggestedAction: `Utilizar avanço de ${targetStemL}mm (atual: ${currentStemL}mm), inclinação positiva`,
        biomechanicalReason: `Seu ângulo de tronco inclinado em ${angles.trunkIncline}° sugere ajuste de cockpit. Isso realinha o suporte escapular e acalma a coluna vertebral inferior.`,
        impactLevel: 'Médio',
        priority: 'Recomendável'
      });
    }

    // Handlebar width
    const deltaBar = targetBarWidth - currentBarWidth;
    if (Math.abs(deltaBar) > 10) {
      list.push({
        id: 'rec-l3',
        category: 'guidao',
        title: 'Adequação Escapular de Guidão',
        suggestedAction: `Substituir guidão por peça de ${targetBarWidth}mm (atual: ${currentBarWidth}mm)`,
        biomechanicalReason: `Sua largura de ombros mede ${shoulderWidth}cm. Um guidão de tamanho equivalente distribui o apoio biomecânico e expande a bacia torácica respiratória.`,
        impactLevel: 'Alto',
        priority: 'Otimização'
      });
    }

    // Levers and general complaint triggers
    if (discomforts.toLowerCase().includes('lombar') || discomforts.toLowerCase().includes('dor')) {
      list.push({
        id: 'rec-l4',
        category: 'manetes',
        title: 'Modulação de Rotação de Manetes',
        suggestedAction: 'Rotacionar manetes em 5° para cima e ajustar inclinação do guidão',
        biomechanicalReason: 'Reduz a hiper-extensão pélvica lombar, diminuindo dores tensionais na coluna e relaxando a curvatura sacral.',
        impactLevel: 'Médio',
        priority: 'Crítica'
      });
    }

    if (currentCrankL !== targetCrankL) {
      list.push({
        id: 'rec-l5',
        category: 'pedivela',
        title: 'Calibração de Alavanca Pedivela',
        suggestedAction: `Adotar pedivela de comprimento ${targetCrankL}mm (atual: ${currentCrankL}mm)`,
        biomechanicalReason: `Minimiza o ângulo de fechamento do flexor do quadril na fase morta superior da rotação (PMS).`,
        impactLevel: 'Baixo',
        priority: 'Otimização'
      });
    }

    if (activeClient?.sitBonesDistance) {
      const isquios = activeClient.sitBonesDistance;
      const recWidth = recommendedSaddleWidth || (isquios + 20);
      list.push({
        id: 'rec-l6',
        category: 'selim',
        title: `Largura de Selim por Biometria dos Ísquios (${isquios}mm)`,
        suggestedAction: `Adotar selim com largura recomendada de ~${recWidth}mm. ${selectedSaddleModel ? `Modelo Escolhido: ${selectedSaddleModel}` : ''}`,
        biomechanicalReason: `Sua distância entre ísquios é de ${isquios}mm. O selim deve fornecer suporte total para os ísquios para remover a pressão das partes moles, prevenindo dormências e lesões no períneo, especialmente na modalidade ${modality}.`,
        impactLevel: 'Alto',
        priority: 'Crítica',
        currentVal: `${isquios} mm`,
        targetVal: `${recWidth} mm`
      });
    }

    setRecommendations(list);
  };

  const handleTriggerAi = async () => {
    setIsQueryingAi(true);
    try {
      const resp = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          measurements: {
            height,
            weight,
            inseam,
            trunk,
            arm,
            forearm,
            shoulderWidth,
            flexibility,
            modality
          },
          bikeSpecs: {
            brand: activeBike?.brand || 'Specialized',
            model: activeBike?.model || 'Tarmac',
            size: activeBike?.size || '54',
            saddleHeight: currentSaddleH,
            saddleSetback: currentSaddleS,
            stemLength: currentStemL,
            crankLength: currentCrankL,
            handlebarWidth: currentBarWidth,
            pedalType: activeBike?.pedalType || 'Speed',
            shoeType: activeBike?.shoeType || 'Speed'
          },
          userDiscomforts: discomforts,
          currentAngles: angles,
          fitterObservation
        })
      });
      const data = await resp.json();
      if (data.recommendations) {
        // Map to our structure and append unique IDs
        const aiList: FitRecommendation[] = data.recommendations.map((r: any, idx: number) => ({
          ...r,
          id: `ai-rec-${idx}-${Date.now()}`
        }));
        setRecommendations(aiList);
        if (data.overallAssessment) {
          setFitterComments(`[Recomendação Preditiva da IA Biomecânica]: ${data.overallAssessment}`);
        }
      } else {
        compileLocalAjustes();
      }
    } catch {
      compileLocalAjustes();
    } finally {
      setIsQueryingAi(false);
    }
  };

  // Compile recommendations locally when moving to recommended settings page
  useEffect(() => {
    if (currentStep === 3) {
      compileLocalAjustes();
    }
  }, [currentStep]);

  const handleSaveAndFinish = () => {
    if (!selectedClientId || !selectedBikeId) {
      alert('Selecione primeiro o Ciclista e a Bicicleta.');
      return;
    }

    onSaveSession({
      clientId: selectedClientId,
      bicycleId: selectedBikeId,
      measurements: {
        height,
        weight,
        inseam,
        trunk,
        arm,
        forearm,
        shoulderWidth,
        flexibility,
        modality
      },
      originalBikeState: {
        saddleHeight: currentSaddleH,
        saddleSetback: currentSaddleS,
        handlebarHeight: currentBarHeight,
        handlebarWidth: currentBarWidth,
        stemLength: currentStemL,
        crankLength: currentCrankL
      },
      targetBikeState: {
        saddleHeight: targetSaddleH,
        saddleSetback: targetSaddleS,
        handlebarHeight: targetBarH,
        handlebarWidth: targetBarWidth,
        stemLength: targetStemL,
        crankLength: targetCrankL
      },
      landmarks,
      angles,
      photoLateral,
      recommendations,
      fitterComments,
      fitterObservation,
      fitterSignature
    });

    onNavigate('dashboard');
  };

  return (
    <div className="space-y-6">
      {/* Session Progress Header */}
      <div className="bg-white p-6 border border-slate-100 rounded-2xl flex flex-col gap-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-cyan-600 uppercase tracking-widest font-mono">Unidade Avançada Sportix Fit</span>
            <h2 className="text-xl font-bold text-slate-800">Nova Sessão de Ajuste</h2>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-slate-100 w-full md:w-auto overflow-x-auto">
            {[
              { num: 1, label: 'Atleta' },
              { num: 2, label: 'Visão I.A.' },
              { num: 3, label: 'Motor' },
              { num: 4, label: 'Laudo' }
            ].map(step => (
              <div 
                key={step.num}
                className={`flex items-center gap-1.5 shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${currentStep === step.num ? 'bg-slate-900 text-white' : 'text-slate-400'}`}
              >
                <span className={`w-4.5 h-4.5 rounded-full flex items-center justify-center border text-[10px] ${currentStep === step.num ? 'bg-cyan-400 text-slate-950 border-cyan-400' : 'border-slate-300'}`}>
                  {step.num}
                </span>
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Premium Voice Audio Narration Bar */}
        <div className="mt-2 pt-4 border-t border-slate-100/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const nextState = !voiceEnabled;
                setVoiceEnabled(nextState);
                if (!nextState) {
                  stopSpeech();
                }
              }}
              className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-center ${voiceEnabled ? 'bg-cyan-500/10 text-cyan-500 hover:bg-cyan-500/20 font-bold border border-cyan-500/20' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
              title={voiceEnabled ? "Desativar assistente de voz" : "Ativar assistente de voz"}
              id="session-toggle-narration-btn"
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <div className="text-[11px] leading-tight font-medium">
              <span className="text-slate-700 block font-bold">Assistente de Narração por Voz (IA) — Guia do Ajuste</span>
              <span className="text-slate-500 block text-[10px]">
                {isPlayingVoice ? (
                  isVoicePaused ? (
                    <span className="text-amber-600 flex items-center gap-1 font-bold">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      Narração Pausada
                    </span>
                  ) : (
                    <span className="text-emerald-600 flex items-center gap-1 font-bold">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                      Reproduzindo Guia da Etapa {currentStep}...
                    </span>
                  )
                ) : (
                  voiceEnabled ? "Inativo — Clique em Play para iniciar a narração explicativa" : "Assistente por voz desativado"
                )}
              </span>
            </div>
          </div>

          {/* Player controls */}
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            {voiceEnabled ? (
              <div className="flex items-center bg-slate-50 border border-slate-150 p-1 rounded-xl gap-1 w-full sm:w-auto justify-center shadow-xs">
                {/* Play / Resume button */}
                <button
                  type="button"
                  onClick={() => {
                    if (isPlayingVoice && isVoicePaused) {
                      resumeSpeech();
                    } else {
                      speakText(getCurrentNarration());
                    }
                  }}
                  className={`px-3 py-1.5 text-[10px] font-black rounded-lg cursor-pointer transition flex items-center gap-1.5 ${(!isPlayingVoice || isVoicePaused) ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-600 shadow-sm' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                  title={isVoicePaused ? "Retomar narração" : "Iniciar narração"}
                  id="session-play-voice-btn"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {isVoicePaused ? "Retomar" : "Play / Ouvir"}
                </button>

                {/* Pause button */}
                <button
                  type="button"
                  onClick={pauseSpeech}
                  disabled={!isPlayingVoice || isVoicePaused}
                  className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition flex items-center gap-1.5 ${isPlayingVoice && !isVoicePaused ? 'bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer' : 'opacity-40 cursor-not-allowed text-slate-400'}`}
                  title="Pausar narração"
                  id="session-pause-voice-btn"
                >
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  Pausar
                </button>

                {/* Stop button */}
                <button
                  type="button"
                  onClick={stopSpeech}
                  disabled={!isPlayingVoice}
                  className={`px-3 py-1.5 text-[10px] font-black rounded-lg transition flex items-center gap-1.5 ${isPlayingVoice ? 'bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-100 border border-slate-200 cursor-pointer' : 'opacity-40 cursor-not-allowed text-slate-450 border border-transparent'}`}
                  title="Parar narração"
                  id="session-stop-voice-btn"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Parar
                </button>
              </div>
            ) : (
              <span className="text-[10px] text-slate-400 italic font-medium">Ative o ícone de som para usar a narração</span>
            )}
          </div>
        </div>
      </div>

      {/* Step 1 Content: Selecting core units & Anthropometrics */}
      {currentStep === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Left panel: athlete & bike selectors */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
              <Users className="w-5 h-5 text-cyan-600" />
              1. Escolher Atleta
            </h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Ciclista do Banco *</label>
                <select
                  title="Selecione o Ciclista correspondente"
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="">Selecione um cliente...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.cpf})</option>
                  ))}
                </select>
                {selectedClientId === '' && (
                  <p className="text-[10px] text-amber-500 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    Selecione um cliente do banco ou cadastre-o na aba Clientes.
                  </p>
                )}
              </div>

              {selectedClientId && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Bicicleta Reguladora *</label>
                  <select
                    title="Selecione a Bicicleta vinculada"
                    value={selectedBikeId}
                    onChange={(e) => setSelectedBikeId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">Selecione a bike cadastrada...</option>
                    {bicycles.filter(b => b.clientId === selectedClientId).map(b => (
                      <option key={b.id} value={b.id}>{b.brand} {b.model} ({b.size})</option>
                    ))}
                  </select>
                  {selectedBikeId === '' && (
                    <p className="text-[10px] text-amber-500 flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Nenhuma bike vinculada a este atleta. Cadastre-a antes de ajustar.
                    </p>
                  )}
                </div>
              )}
            </div>

            {selectedClientId && (
              <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                <h4 className="font-bold text-xs text-slate-700">Prontuário de Queixas Adicionais</h4>
                <textarea
                  placeholder="Ex: Queixa-se de adormecimento no períneo, dor lombar lateral ao subir serras, ou dormência nas mãos..."
                  value={discomforts}
                  onChange={(e) => setDiscomforts(e.target.value)}
                  rows={4}
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none"
                />
              </div>
            )}

            {selectedClientId && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-cyan-600" />
                    Biomecânica da Pelve & Anatomia
                  </h4>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-cyan-50 text-cyan-600 border border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20 shadow-xs">
                    Estabilidade de Core
                  </span>
                </div>
                
                {activeClient?.sitBonesDistance && activeClient?.gender ? (
                   <div className="space-y-2 text-xs">
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="bg-white dark:bg-slate-900/30 p-2 rounded-lg border border-slate-200/60 dark:border-slate-800">
                        <span className="block text-slate-400 text-[10px] font-medium">Gênero Biológico</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{activeClient.gender}</span>
                      </div>
                      <div className="bg-white dark:bg-slate-900/30 p-2 rounded-lg border border-slate-200/60 dark:border-slate-800 font-mono">
                        <span className="block text-slate-400 text-[10px] font-medium font-sans">Ísquios (Sit Bones)</span>
                        <span className="font-bold text-cyan-600 dark:text-cyan-400">{activeClient.sitBonesDistance} mm</span>
                      </div>
                    </div>

                    <div className="bg-cyan-500/10 p-3 rounded-xl border border-cyan-500/20 text-[11px] leading-relaxed">
                      <div className="flex items-center gap-1.5 text-cyan-400 font-bold mb-1">
                        <span>✨ Largura de Selim Recomendada:</span>
                        <span className="bg-cyan-450 text-slate-950 font-mono px-2 py-0.5 rounded-md text-[11px] font-black shadow-sm shadow-cyan-450/20">
                          {recommendedSaddleWidth} mm
                        </span>
                      </div>
                      <p className="text-slate-300 text-[10px]">
                        Calculado para a modalidade <strong className="text-white font-bold">{modality}</strong>. A pelve precisa apoiar os ísquios e preservar a circulação nas partes moles.
                      </p>
                    </div>

                    {/* Catalog of matching saddle models */}
                    <div className="mt-3 space-y-2 border-t border-slate-200/60 pt-3">
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">
                        🛠️ Modelos Sugeridos p/ {recommendedSaddleWidth}mm:
                      </span>
                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {recommendedSaddleModels.map((item, idx) => {
                          const isSelected = selectedSaddleModel === `${item.brand} ${item.model} (${item.width})`;
                          return (
                            <div 
                              key={idx}
                              onClick={() => {
                                setSelectedSaddleModel(isSelected ? '' : `${item.brand} ${item.model} (${item.width})`);
                              }}
                              className={`p-2.5 rounded-lg border text-left transition cursor-pointer flex flex-col justify-between ${
                                isSelected 
                                  ? 'bg-cyan-50 border-cyan-400 dark:bg-cyan-950/20 dark:border-cyan-500' 
                                  : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-900/10'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-1">
                                <div>
                                  <span className="font-bold text-slate-800 text-[11px] block leading-tight">
                                    {item.brand} <span className="text-cyan-600 font-extrabold">{item.model}</span>
                                  </span>
                                  <span className="text-[10px] text-slate-400 block font-mono">
                                    Largura Recomendada: {item.width}
                                  </span>
                                </div>
                                {isSelected ? (
                                  <span className="bg-cyan-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-black animate-pulse">
                                    SELECIONADO
                                  </span>
                                ) : (
                                  <span className="text-slate-400 text-[9px] hover:text-cyan-500 transition border border-slate-200 px-1.5 py-0.5 rounded-md bg-slate-50 font-medium">
                                    Escolher
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                                {item.reason}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                      
                      {selectedSaddleModel && (
                        <div className="mt-2 bg-emerald-500/15 border border-emerald-500/30 p-2.5 rounded-xl text-[11px] text-emerald-400 flex items-center justify-between gap-2">
                          <div className="leading-normal">
                            <span className="font-bold text-emerald-300 block text-[10px] uppercase tracking-wider">Selim Selecionado:</span>
                            <span className="font-black text-white">{selectedSaddleModel}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (!fitterComments.includes(selectedSaddleModel)) {
                                setFitterComments(prev => prev ? `${prev}\n\n* Selim Recomendado e Selecionado: ${selectedSaddleModel}.` : `* Selim Recomendado e Selecionado: ${selectedSaddleModel}.`);
                              }
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-2 py-1 rounded text-[9px] shrink-0 transition cursor-pointer"
                            title="Incluir esta especificação nas notas finais do Bike Fit"
                          >
                            + Notas do Fit
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] leading-relaxed text-amber-300 col-span-1">
                    <p className="font-bold mb-1 flex items-center gap-1 text-amber-400">
                      <span>⚠️</span> Dados de Anatomia Incompletos!
                    </p>
                    <p className="text-slate-300">
                      Para receber recomendações biomecânicas de largura de selim e suporte pélvico científicos, acesse a aba Clientes e insira o <strong className="text-white font-bold">Gênero Biológico</strong> e a <strong className="text-white font-bold">Distância entre Ísquios (mm)</strong> deste atleta.
                    </p>
                  </div>
                )}
                
                <div className="text-[10px] text-slate-500 leading-tight border-t border-slate-200 pt-2 space-y-1">
                  <p className="font-semibold text-slate-600">💡 Importância da Pelve (Dica Biomecânica):</p>
                  <p>
                    A pelve é a base de sustentação. O posicionamento correto (fazer tilt anterior suave) estabiliza o corpo, alinha quadris/joelhos e evita dores lombares sob cargas elevadas.
                  </p>
                </div>
              </div>
            )}

            {selectedClientId && (
              <div className="bg-white p-5 border border-slate-100 rounded-2xl space-y-4 shadow-xs mt-4">
                <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <Wrench className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-slate-800 text-xs uppercase tracking-wide">Ajuste de Sapatilha & Taco</span>
                </div>
                
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Calculador biomecânico de recuo de sapatilha baseado na distância do 1º metatarso.
                </p>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Tamanho (BR)</label>
                    <select
                      title="Selecione o tamanho da sapatilha"
                      value={shoeSizeBr}
                      onChange={(e) => handleShoeSizeChange(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono text-slate-700"
                    >
                      {Object.keys(shoeSizeMapping).map((size) => (
                        <option key={size} value={size}>
                          {size} BR ({Number(size) + 2} EU)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Tipo de Pedal</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCleatType('road')}
                        className={`py-1.5 rounded-xl border text-[10px] font-bold transition text-center cursor-pointer ${
                          cleatType === 'road'
                            ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Speed
                      </button>
                      <button
                        type="button"
                        onClick={() => setCleatType('mtb')}
                        className={`py-1.5 rounded-xl border text-[10px] font-bold transition text-center cursor-pointer ${
                          cleatType === 'mtb'
                            ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        MTB
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-slate-500 uppercase flex items-center gap-1.5">
                      1º Metatarso
                      {activeClient?.firstMetatarsal === firstMetatarsal ? (
                        <span className="text-[8px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-1 py-0.5 rounded-sm font-bold uppercase" title="Medida pré-cadastrada no cadastro do ciclista">
                          Cadastrado
                        </span>
                      ) : (
                        <span className="text-[8px] bg-sky-50 text-sky-700 border border-sky-100 px-1 py-0.5 rounded-sm font-bold uppercase" title="Sugerido por IA com base no tamanho do calçado">
                          Sugestão IA
                        </span>
                      )}
                    </span>
                    <strong className="font-mono text-slate-700">{firstMetatarsal} mm</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      title="Distância do 1º metatarso"
                      type="range"
                      min="60"
                      max={Math.round(footLength * 0.35)}
                      value={firstMetatarsal}
                      onChange={(e) => setFirstMetatarsal(Number(e.target.value))}
                      className="flex-1 accent-emerald-500 cursor-pointer h-1 bg-slate-100 rounded-lg appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMetatarsalHelp(true)}
                      className="p-1 text-slate-400 hover:text-cyan-600 border border-slate-200 hover:border-cyan-200 rounded-lg bg-slate-50 transition cursor-pointer"
                      title="Como medir o metatarso"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950/40 border border-emerald-500/20 p-4 rounded-xl space-y-2 shadow-lg shadow-emerald-500/5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-extrabold px-2 py-0.5 rounded border border-emerald-500/20 uppercase tracking-wider">
                      Posição do Taco
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">
                      Recomendado
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-white font-mono tracking-tight">
                      {calculatedCleatOffset}
                    </span>
                    <span className="text-sm font-bold text-emerald-400 font-mono">mm</span>
                  </div>
                  <p className="text-[10px] text-slate-300 leading-normal font-medium">
                    Linha central do pedal regulada a <strong className="text-emerald-400 font-bold">{calculatedCleatOffset} mm</strong> da ponta da sapatilha.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-[10px] text-slate-600 leading-relaxed space-y-1.5">
                  <div className="flex items-center gap-1 font-bold text-slate-800 uppercase text-[9px] tracking-wide">
                    <span className="text-emerald-500 text-xs">🤖</span>
                    <span>Análise Biomecânica Inteligente</span>
                  </div>
                  <p>
                    Para a sapatilha de tamanho <strong className="text-slate-800">{shoeSizeBr} BR</strong> (comprimento aproximado da sola de {footLength} mm):
                  </p>
                  <p>
                    {activeClient?.firstMetatarsal === firstMetatarsal ? (
                      <span>
                        • O ciclista possui a medida real do <strong>1º Metatarso pré-cadastrada como {firstMetatarsal} mm</strong> (da ponta ao dedão), conforme as diretrizes do guia de medição linear.
                      </span>
                    ) : (
                      <span>
                        • Estimamos a distância recomendada da ponta até a cabeça do <strong>1º Metatarso em {firstMetatarsal} mm</strong> (padrão antropométrico de 28.3% do comprimento total do pé).
                      </span>
                    )}
                  </p>
                  <p>
                    • <strong>Ajuste Recomendado:</strong> Alinhar a linha central do pedal a <strong className="text-emerald-600">{calculatedCleatOffset} mm</strong> da ponta da sapatilha. Isso posiciona o eixo do pedal exatamente sob a cabeça do metatarso, otimizando em até 12% a transmissão de energia e evitando compressão de nervos e dormência.
                  </p>
                </div>

                {/* Mini Sole display */}
                <div className="bg-slate-50 rounded-xl p-2 flex flex-col items-center justify-center border border-slate-100 relative h-28 overflow-hidden">
                  {cleatType === 'road' ? (
                    <svg className="w-16 h-24 drop-shadow-sm select-none" viewBox="0 0 100 160">
                      <path d="M25,140 C25,155 75,155 75,140 L70,80 C70,30 65,10 50,10 C35,10 30,30 30,80 Z" fill="#1e293b" stroke="#334155" strokeWidth="2" />
                      <line x1="50" y1="10" x2="50" y2="150" stroke="#ef4444" strokeWidth="1" strokeDasharray="3,3" opacity="0.3" />
                      
                      <g transform={`translate(50, ${45 + Math.max(0, Math.min(1, (calculatedCleatOffset - 50) / 60)) * 40})`} className="transition-all duration-300">
                        <polygon points="-12,-8 12,-8 16,12 -16,12" fill="#eab308" opacity="0.9" />
                        <circle cx="0" cy="0" r="2" fill="#0f172a" />
                        <line x1="-20" y1="0" x2="20" y2="0" stroke="#10b981" strokeWidth="2" />
                        <text x="0" y="-14" className="text-[9px] font-mono fill-white font-extrabold" textAnchor="middle">{calculatedCleatOffset} mm</text>
                      </g>
                    </svg>
                  ) : (
                    <svg className="w-16 h-24 drop-shadow-sm select-none" viewBox="0 0 100 160">
                      <path d="M25,140 C25,155 75,155 75,140 L68,80 C68,30 63,10 50,10 C37,10 32,30 32,80 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="2" />
                      <line x1="50" y1="10" x2="50" y2="150" stroke="#ef4444" strokeWidth="1" strokeDasharray="3,3" opacity="0.3" />
                      
                      <g transform={`translate(50, ${45 + Math.max(0, Math.min(1, (calculatedCleatOffset - 50) / 60)) * 40})`} className="transition-all duration-300">
                        <rect x="-6" y="-8" width="12" height="16" fill="#64748b" rx="2" />
                        <line x1="-16" y1="0" x2="16" y2="0" stroke="#10b981" strokeWidth="2" />
                        <text x="0" y="-14" className="text-[9px] font-mono fill-white font-extrabold" textAnchor="middle">{calculatedCleatOffset} mm</text>
                      </g>
                    </svg>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const recStr = `* Sapatilha: ${shoeSizeBr} BR (${shoeSizeBr + 2} EU) | Distância 1º Metatarso: ${firstMetatarsal} mm | Tipo de Pedal: ${cleatType === 'road' ? 'Speed/Road' : 'MTB'} | Recuo de Taco Recomendado: ${calculatedCleatOffset} mm.`;
                    if (!fitterComments.includes(`Recuo de Taco Recomendado: ${calculatedCleatOffset} mm`)) {
                      setFitterComments(prev => prev ? `${prev}\n\n${recStr}` : recStr);
                    }
                  }}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 px-3 rounded-xl text-[11px] flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  Vincular Taco ao Laudo do Fit
                </button>
              </div>
            )}
          </div>

          {/* Right panel: Antropometria specifications */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
            <h3 className="font-bold text-slate-800 text-normal flex items-center gap-1.5">
              <Compass className="w-5 h-5 text-cyan-600" />
              2. Ficha Antropométrica de Biometria (cm)
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Altura Total (cm) *</span>
                  <BiometryHelper 
                    title="Altura Total" 
                    desc="Fique descalço, com calcanhares e costas totalmente encostados na parede, e meça a distância vertical do solo até o topo da cabeça." 
                    type="height"
                    align="right"
                    customImages={customImages}
                    settings={settings}
                    onSaveSettings={onSaveSettings}
                  />
                </label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Peso Corporal (kg)</span>
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Cavalo / Inseam (cm) *</span>
                  <BiometryHelper 
                    title="Cavalo / Inseam" 
                    desc="De pé, descalço, segure um livro ou nível firmemente entre as pernas na região do períneo (simulando a pressão do selim). Meça a distância vertical do topo do livro/nível até o solo." 
                    type="inseam"
                    align="right"
                    customImages={customImages}
                    settings={settings}
                    onSaveSettings={onSaveSettings}
                  />
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={inseam}
                  onChange={(e) => setInseam(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Tronco / Torso (cm) *</span>
                  <BiometryHelper 
                    title="Tronco / Torso" 
                    desc="Sentado reto em um banco plano, com a lombar totalmente encostada na parede. Meça a distância vertical do banco até a base da fúrcula esternal." 
                    type="torso"
                    align="left"
                    customImages={customImages}
                    settings={settings}
                    onSaveSettings={onSaveSettings}
                  />
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={trunk}
                  onChange={(e) => setTrunk(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Compr. do Braço (cm) *</span>
                  <BiometryHelper 
                    title="Comprimento do Braço" 
                    desc="Com o braço relaxado e estendido, meça do topo da articulação do ombro (acrômio) até a extremidade onde o punho dobra." 
                    type="arm"
                    align="right"
                    customImages={customImages}
                    settings={settings}
                    onSaveSettings={onSaveSettings}
                  />
                </label>
                <input
                  type="number"
                  value={arm}
                  onChange={(e) => setArm(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Antebraço (cm)</span>
                  <BiometryHelper 
                    title="Antebraço" 
                    desc="Meça do osso saliente do cotovelo (olécarton) até a prega articular do punho com o punho encostado reto." 
                    type="forearm"
                    align="right"
                    customImages={customImages}
                    settings={settings}
                    onSaveSettings={onSaveSettings}
                  />
                </label>
                <input
                  type="number"
                  value={forearm}
                  onChange={(e) => setForearm(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Largura do Ombro (cm)</span>
                  <BiometryHelper 
                    title="Largura do Ombro" 
                    desc="Meça pelas costas, da borda superior óssea de um ombro (acrômio) até a extremidade do outro." 
                    type="shoulder"
                    align="left"
                    customImages={customImages}
                    settings={settings}
                    onSaveSettings={onSaveSettings}
                  />
                </label>
                <input
                  type="number"
                  value={shoulderWidth}
                  onChange={(e) => setShoulderWidth(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase h-12 flex items-center justify-between gap-1.5">
                  <span>Flexibilidade Física</span>
                </label>
                <select
                  title="Selecione o nível de flexibilidade"
                  value={flexibility}
                  onChange={(e) => setFlexibility(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Baixa">Baixa (Menos Alongado)</option>
                  <option value="Média">Média (Padrão)</option>
                  <option value="Alta">Alta (Excelente Alongamento)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Modalidade Praticada</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Speed/Road', 'MTB', 'Gravel', 'Triathlon'].map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setModality(mode as any)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition cursor-pointer text-center ${
                        modality === mode 
                          ? 'bg-slate-900 border-slate-900 text-white shadow-xs' 
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-center border border-slate-100 relative">
                <div className="text-center space-y-1">
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Modelo Sela Recomendado</span>
                    <button
                      type="button"
                      onClick={() => setShowSaddleSugs(true)}
                      className="text-cyan-500 hover:text-cyan-600 dark:text-cyan-400 dark:hover:text-cyan-300 transition cursor-pointer p-0.5 rounded-full hover:bg-cyan-100/30 flex items-center justify-center"
                      title="Clique para ver os modelos recomendados"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm font-extrabold text-slate-800 font-mono">
                    {inseam > 82 ? '143mm - Perfil Fluted' : '155mm - Perfil Short-Nose'}
                  </p>
                </div>
              </div>
            </div>

            {showSaddleSugs && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[9999] p-4" id="saddle-suggestions-modal">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-fade-in flex flex-col gap-4">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 text-base">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
                      Modelos de Selim Sugeridos
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowSaddleSugs(false)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer p-1 rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-2">
                    <p>
                      Com base na modalidade praticada (<strong className="text-slate-700 dark:text-slate-300">{modality}</strong>) 
                      e na biometria atual (Medida calculada: <strong className="text-cyan-600 dark:text-cyan-400">{inseam > 82 ? '143 mm' : '155 mm'}</strong>), 
                      sugerimos os seguintes modelos de alta performance:
                    </p>
                  </div>

                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {(modality === 'MTB' || modality === 'Gravel' ? [
                      {
                        brand: 'Specialized',
                        model: 'Power Comp / Expert',
                        width: inseam > 82 ? '143 mm' : '155 mm',
                        reason: 'Excelente suporte para os ísquios com canal central vazado para alívio perineal em subidas íngremes e trilhas técnicas.'
                      },
                      {
                        brand: 'Shimano PRO',
                        model: 'Stealth Offroad',
                        width: inseam > 82 ? '142 mm' : '152 mm',
                        reason: 'Nariz mais curto e largo, ideal para manter postura agressiva com alta estabilidade em terrenos trepidantes.'
                      },
                      {
                        brand: 'Fizik',
                        model: 'Terra Argo X3 / X5',
                        width: inseam > 82 ? '150 mm' : '160 mm',
                        reason: 'Design ondulado específico para gravel e MTB que apoia a rotação natural da pelve.'
                      },
                      {
                        brand: 'Selle Italia',
                        model: 'X-Land Superflow',
                        width: inseam > 82 ? '135 mm' : '145 mm',
                        reason: 'Perfil acolchoado com tecnologia de amortecimento para absorver impactos de terrenos acidentados.'
                      }
                    ] : modality === 'Triathlon' ? [
                      {
                        brand: 'Shimano PRO',
                        model: 'Aerofuel TT / Triathlon',
                        width: '142 mm',
                        reason: 'Ponta de selim larga e acolchoada com canal profundo para máximo conforto na postura aerodinâmica.'
                      },
                      {
                        brand: 'Specialized',
                        model: 'Sitero Expert',
                        width: inseam > 82 ? '130 mm' : '155 mm',
                        reason: 'Formato triangular de nariz curto perfeito para acomodar a forte rotação pélvica do contra-relógio.'
                      },
                      {
                        brand: 'Selle Italia',
                        model: 'Iron Evo Superflow',
                        width: '132 mm',
                        reason: 'Frente afunilada antiderrapante projetada para reduzir fricção e otimizar a pedalada na posição aero.'
                      }
                    ] : [
                      {
                        brand: 'Specialized',
                        model: 'Power Expert com Mimic',
                        width: inseam > 82 ? '143 mm' : '155 mm',
                        reason: 'A tecnologia Mimic molda-se perfeitamente, reduzindo pressão e inchaço em tecidos moles e sensíveis.'
                      },
                      {
                        brand: 'Shimano PRO',
                        model: 'Stealth Performance',
                        width: inseam > 82 ? '142 mm' : '152 mm',
                        reason: 'Design anatômico de nariz curto e largo que melhora substancialmente a estabilidade sob alta cadência.'
                      },
                      {
                        brand: 'Selle Italia',
                        model: 'SLR Boost Superflow',
                        width: inseam > 82 ? 'S3 (130 mm)' : 'L3 (145 mm)',
                        reason: 'Extremamente leve, oferece um recorte central generoso otimizando o fluxo sanguíneo na região do períneo.'
                      },
                      {
                        brand: 'Fizik',
                        model: 'Vento Argo R3',
                        width: inseam > 82 ? '140 mm' : '150 mm',
                        reason: 'Nariz curto e inclinado para a frente que favorece uma postura potente e aerodinâmica de competição.'
                      }
                    ]).map((item, idx) => (
                      <div key={idx} className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/80 hover:border-cyan-500/30 transition">
                        <div className="flex justify-between items-start mb-1">
                          <div>
                            <h5 className="font-bold text-slate-800 dark:text-slate-200 text-xs">
                              {item.brand} <span className="text-cyan-600 dark:text-cyan-400">{item.model}</span>
                            </h5>
                            <span className="text-[10px] bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded font-mono font-medium inline-block mt-1">
                              Largura Recomendada: {item.width}
                            </span>
                          </div>
                        </div>
                        <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                          {item.reason}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowSaddleSugs(false)}
                      className="bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer transition shadow-xs"
                    >
                      Entendido
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-100 flex-wrap gap-2">
              <div>
                {selectedClientId && (
                  <button
                    type="button"
                    onClick={saveClientBiometry}
                    disabled={isSavingBiometry}
                    className={`font-semibold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer shadow-sm ${
                      saveBiometrySuccess
                        ? 'bg-emerald-500 text-white font-bold'
                        : 'bg-slate-800 hover:bg-slate-900 text-slate-100'
                    }`}
                  >
                    {isSavingBiometry ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/35 border-t-white rounded-full animate-spin"></span>
                        Salvando...
                      </>
                    ) : saveBiometrySuccess ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Biometria Salva no Banco!
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        Salvar Biometria no Cadastro
                      </>
                    )}
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={!selectedClientId || !selectedBikeId}
                onClick={async () => {
                  if (selectedClientId) {
                    await saveClientBiometry();
                  }
                  loadSkeletonTemplate();
                  setCurrentStep(2);
                }}
                className={`font-semibold px-5 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5 cursor-pointer ${
                  selectedClientId && selectedBikeId 
                    ? 'bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold' 
                    : 'bg-slate-100 text-slate-405/85 cursor-not-allowed'
                }`}
              >
                Prosseguir para Visão I.A. 
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2 Content: Visual Image scanner, Joint landmark overlay */}
      {currentStep === 2 && (
        <div className="space-y-6 animate-fade-in w-full">
          {/* Sub Navigation Tabs for Step 2 */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-b border-slate-100/10 pb-4 gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800 shadow-xl">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStep2View('static')}
                className={`px-4 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  step2View === 'static'
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-xs'
                    : 'text-slate-400 bg-transparent hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                📊 Goniômetro Orto-Estático
              </button>
              <button
                type="button"
                onClick={() => setStep2View('dynamic')}
                className={`px-4 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  step2View === 'dynamic'
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-xs'
                    : 'text-slate-400 bg-transparent hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                🔄 Simulador Dinâmico & Vídeo Overlay
              </button>
              <button
                type="button"
                onClick={() => setStep2View('comparison')}
                className={`px-4 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  step2View === 'comparison'
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-xs'
                    : 'text-slate-400 bg-transparent hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                ⚖️ Comparador Antes & Depois
              </button>
            </div>

            {(step2View === 'static' || step2View === 'dynamic') && (
              <div className="flex items-center gap-1 bg-slate-950/65 p-1 rounded-xl self-start sm:self-auto border border-slate-800 pointer-events-auto shadow-inner">
                <button
                  type="button"
                  onClick={() => setAnalysisPhase('antes')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition whitespace-nowrap cursor-pointer ${
                    analysisPhase === 'antes' ? 'bg-red-500/15 text-red-400 border border-red-500/25 font-extrabold shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  🔴 ANTES (Ajuste Inicial)
                </button>
                <button
                  type="button"
                  onClick={() => setAnalysisPhase('depois')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition whitespace-nowrap cursor-pointer ${
                    analysisPhase === 'depois' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-extrabold shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  🟢 DEPOIS (Pós-Ajustes)
                </button>
              </div>
            )}
          </div>

          {/* Render VIEW 1: Static goniometer with three pedal positions */}
          {step2View === 'static' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Canvas: Photo and draggable landmarks */}
              <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 p-4 rounded-xl gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 text-normal">
                      Análise de Angulação: {analysisPhase === 'antes' ? 'Antes do Ajuste' : 'Depois do Ajuste'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Escolha a posição do pedal abaixo e arrastar os marcadores biomecânicos.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    <button
                      type="button"
                      onClick={toggleRiderDirection}
                      title="Inverter orientação do ciclista (Esquerda / Direita)"
                      className="bg-cyan-50 hover:bg-cyan-100 text-cyan-600 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap animate-pulse"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      Ciclista: {riderDirection === 'left' ? 'Esquerda' : 'Direita'}
                    </button>
                    <label className="bg-cyan-50 hover:bg-cyan-100 text-cyan-600 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5" />
                      Enviar Foto
                      <input
                        key={`${analysisPhase}-${currentPedalPos}`}
                        title="Selecione foto de perfil do ajuste"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Pedal Position Tabs */}
                <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setCurrentPedalPos('baixo')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                      currentPedalPos === 'baixo'
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-250 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    🦵 Pedal para Baixo (180°)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPedalPos('horizontal')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                      currentPedalPos === 'horizontal'
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-250 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    🦵 Pedal a 90° (Eixo Horizontal)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPedalPos('cima')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                      currentPedalPos === 'cima'
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-250 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    🦵 Pedal para Cima (Flexão)
                  </button>
                </div>

                {/* Draggable canvas viewport */}
                <div 
                  ref={containerRef}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 select-none touch-none shadow-inner flex items-center justify-center cursor-crosshair"
                >
                  {photoLateral ? (
                    <img 
                      src={photoLateral} 
                      alt="Ciclista lateral" 
                      className="absolute inset-0 w-full h-full object-contain opacity-60 pointer-events-none"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    /* Gorgeous skeletal CAD overlay fallback when no image is loaded */
                    <div className="absolute inset-0 flex flex-col justify-between p-6 opacity-30 bg-gradient-to-br from-blue-950/20 to-slate-950/60 pointer-events-none select-none">
                      <div className="border border-cyan-500/20 w-16 h-16 rounded-full self-center flex items-center justify-center text-cyan-400 font-mono text-[10px]">BIOMEC</div>
                      <div className="text-center font-mono text-[11px] text-slate-500">
                        Insira uma imagem lateral para a posição "{
                          currentPedalPos === 'baixo' ? 'Pedal para Baixo' : currentPedalPos === 'horizontal' ? 'Pedal de 90°' : 'Pedal para Cima'
                        }"
                      </div>
                    </div>
                  )}

                  {/* Dynamic Coordinate Traçado SVG lines */}
                  <svg viewBox="0 0 400 320" className="absolute inset-0 w-full h-full pointer-events-none">
                    {/* Skeletal lines connecting core nodes */}
                    <line x1={landmarks.shoulder.x} y1={landmarks.shoulder.y} x2={landmarks.hip.x} y2={landmarks.hip.y} className="stroke-cyan-400 stroke-2 opacity-80" />
                    <line x1={landmarks.shoulder.x} y1={landmarks.shoulder.y} x2={landmarks.elbow.x} y2={landmarks.elbow.y} className="stroke-indigo-400 stroke-2 opacity-80" />
                    <line x1={landmarks.elbow.x} y1={landmarks.elbow.y} x2={landmarks.wrist.x} y2={landmarks.wrist.y} className="stroke-indigo-400 stroke-2 opacity-80" />
                    <line x1={landmarks.hip.x} y1={landmarks.hip.y} x2={landmarks.knee.x} y2={landmarks.knee.y} className="stroke-emerald-400 stroke-2.5 opacity-80" />
                    <line x1={landmarks.knee.x} y1={landmarks.knee.y} x2={landmarks.ankle.x} y2={landmarks.ankle.y} className="stroke-emerald-400 stroke-2.5 opacity-80" />
                    <line x1={landmarks.ankle.x} y1={landmarks.ankle.y} x2={landmarks.foot.x} y2={landmarks.foot.y} className="stroke-amber-400 stroke-2 opacity-80" />

                    {/* Head circle placeholder for alignment vector */}
                    <circle cx={landmarks.head.x} cy={landmarks.head.y} r="10" className="stroke-cyan-300 stroke-dashed stroke-1 fill-none opacity-40" />
                    <line x1={landmarks.head.x} y1={landmarks.head.y} x2={landmarks.shoulder.x} y2={landmarks.shoulder.y} className="stroke-cyan-300 stroke-dashed stroke-1 opacity-50" />

                    {/* Angle Overlay Badges near vertex joints */}
                    <g transform={`translate(${landmarks.knee.x - 10}, ${landmarks.knee.y - 15})`}>
                      <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-emerald-400 stroke-[0.5px]" />
                      <text x="0" y="-1" textAnchor="middle" className="fill-emerald-400 font-mono text-[9px] font-bold">{angles.kneeAngle}°</text>
                    </g>
                    <g transform={`translate(${landmarks.hip.x + 20}, ${landmarks.hip.y})`}>
                      <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-cyan-400 stroke-[0.5px]" />
                      <text x="0" y="-1" textAnchor="middle" className="fill-cyan-400 font-mono text-[9px] font-bold">{angles.hipAngle}°</text>
                    </g>
                    <g transform={`translate(${landmarks.elbow.x - 15}, ${landmarks.elbow.y})`}>
                      <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-indigo-400 stroke-[0.5px]" />
                      <text x="0" y="-1" textAnchor="middle" className="fill-indigo-400 font-mono text-[9px] font-bold">{angles.elbowAngle}°</text>
                    </g>
                  </svg>

                  {/* Draggable visual node handles */}
                  {Object.entries(landmarks).map(([key, val]) => {
                    const value = val as { x: number; y: number };
                    const colors = {
                      head: 'border-cyan-400 bg-cyan-400',
                      shoulder: 'border-cyan-400 bg-cyan-400',
                      elbow: 'border-indigo-400 bg-indigo-400',
                      wrist: 'border-indigo-400 bg-indigo-400',
                      hip: 'border-cyan-400 bg-cyan-400',
                      knee: 'border-emerald-400 bg-emerald-400',
                      ankle: 'border-emerald-400 bg-emerald-400',
                      foot: 'border-amber-400 bg-amber-400'
                    };
                    const col = colors[key as LandmarkKey] || 'border-white bg-white';
                    const label = key[0].toUpperCase() + key.slice(1, 3);

                    return (
                      <div
                        key={key}
                        onPointerDown={() => handlePointerDown(key as LandmarkKey)}
                        style={{
                          left: `${(value.x / 400) * 100}%`,
                          top: `${(value.y / 320) * 100}%`,
                          transform: 'translate(-50%, -50%)'
                        }}
                        className={`absolute w-6 h-6 border-2 rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center text-[8px] font-extrabold text-slate-950 font-mono shadow-md select-none transition-transform hover:scale-130 ${col}`}
                      >
                        {label}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right panel: Live Computed Angles dashboard */}
              <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">Métricas Angulares</h3>
                  <p className="text-xs text-slate-400">Verificação para a posição: <span className="font-bold text-cyan-600">{
                    currentPedalPos === 'baixo' ? 'Pedal para Baixo' : currentPedalPos === 'horizontal' ? 'Pedal 90° (Horizontal)' : 'Pedal para Cima (Flexão)'
                  }</span></p>
                </div>

                <div className="space-y-4">
                  {/* Knee joint angle progress with relative range mapping */}
                  {currentPedalPos === 'baixo' && (
                    <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700">Ângulo do Joelho (Sela)</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${angles.kneeAngle >= 140 && angles.kneeAngle <= 145 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                          {angles.kneeAngle >= 140 && angles.kneeAngle <= 145 ? 'Adequado' : 'Ajustar'}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-slate-900 font-mono">{angles.kneeAngle}°</span>
                        <span className="text-xs text-slate-400 font-bold">Ideal: 140° - 145°</span>
                      </div>
                      <p className="text-[10px] text-slate-400">Ponto crítico de extensão máxima da perna para potência e saúde articular.</p>
                    </div>
                  )}

                  {currentPedalPos === 'horizontal' && (
                    <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700">Ângulo do Joelho (Intermediário)</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${angles.kneeAngle >= 110 && angles.kneeAngle <= 118 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                          {angles.kneeAngle >= 110 && angles.kneeAngle <= 118 ? 'Adequado' : 'Ajustar'}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-slate-900 font-mono">{angles.kneeAngle}°</span>
                        <span className="text-xs text-slate-400 font-bold">Ideal: 110° - 118°</span>
                      </div>
                      <p className="text-[10px] text-slate-400">Ponto de máxima aplicação de torque no pedal (posição de 3 horas).</p>
                    </div>
                  )}

                  {currentPedalPos === 'cima' && (
                    <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700">Flexão Máxima do Joelho</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${angles.kneeAngle >= 70 && angles.kneeAngle <= 80 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                          {angles.kneeAngle >= 70 && angles.kneeAngle <= 80 ? 'Adequado' : 'Ajustar'}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-extrabold text-slate-900 font-mono">{angles.kneeAngle}°</span>
                        <span className="text-xs text-slate-400 font-bold">Ideal: 70° - 80°</span>
                      </div>
                      <p className="text-[10px] text-slate-400">Evita sobrecarga patelar induzida por sela excessivamente baixa ou pedivela longo.</p>
                    </div>
                  )}

                  {/* Hip joint angle */}
                  <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-700">Ângulo do Quadril</span>
                      <span className="text-sm font-extrabold text-slate-900 font-mono">{angles.hipAngle}°</span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Ideal: {currentPedalPos === 'baixo' ? '60° - 70°' : currentPedalPos === 'horizontal' ? '65° - 75°' : '45° - 55°'}
                    </p>
                  </div>

                  {/* Elbow joint flex */}
                  <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-700">Flexão do Cotovelo</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${angles.elbowAngle >= 15 && angles.elbowAngle <= 25 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        {angles.elbowAngle >= 15 && angles.elbowAngle <= 25 ? 'Adequado' : 'Ajustar'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-extrabold text-slate-900 font-mono">{angles.elbowAngle}°</span>
                      <span className="text-xs text-slate-400 font-bold">Ideal: 15° - 25°</span>
                    </div>
                  </div>

                  {/* Trunk incline based on modality! */}
                  <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-700">Inclinação do Tronco ({modality})</span>
                      <span className="text-sm font-extrabold text-slate-900 font-mono">{angles.trunkIncline}°</span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Faixa para {modality}: {
                        modality === 'Speed/Road' ? 'Road ~45°' : modality === 'Gravel' ? 'Gravel ~48°' : modality === 'MTB' ? 'MTB ~52°' : 'Triathlon ~38°'
                      }
                    </p>
                  </div>

                  {/* KOPS Alignment Metric for Horizontal Pedal pos */}
                  {currentPedalPos === 'horizontal' && (
                    <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700">Alinhamento K.O.P.S.</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-50 font-bold">Ativo</span>
                      </div>
                      <div className="flex items-baseline justify-between text-xs font-semibold">
                        <span className="text-lg font-black text-slate-950">
                          {Math.abs(landmarks.knee.x - landmarks.foot.x) < 5 
                            ? '0 mm (Perfeito)' 
                            : `${(landmarks.knee.x - landmarks.foot.x) > 0 ? 'Avanço de' : 'Recuo de'} ${Math.abs(Math.round((landmarks.knee.x - landmarks.foot.x) * 0.8))} mm`}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">K.O.P.S. ideal minimiza pressões cisalhantes na estrutura patelar.</p>
                    </div>
                  )}
                </div>

                {/* Navigation buttons */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100/10 items-stretch w-full">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-3 py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1 cursor-pointer leading-tight"
                  >
                    <ChevronLeft className="w-4 h-4 shrink-0" /> Voltar
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black px-3 py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1 cursor-pointer leading-tight"
                  >
                    Calcular Recomendações <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Render VIEW 2: Dynamic Cycle overlay and simulated real-time skeleton overlay */}
          {step2View === 'dynamic' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Animation video/canvas viewport */}
              <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 p-4 rounded-xl gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800 text-normal flex items-center gap-2">
                      <span>Simulador Biomecânico Dinâmico</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        dynamicViewMode === 'split' 
                          ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                          : 'bg-cyan-100 text-cyan-700 border border-cyan-200'
                      }`}>
                        {dynamicViewMode === 'split' ? 'Antes vs Depois' : (analysisPhase === 'antes' ? 'Antes' : 'Depois')}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      {dynamicViewMode === 'split'
                        ? 'Simulação biomecânica com vídeos dinâmicos de Antes e Depois reproduzidos em sincronia.'
                        : `Modelagem dinâmica do esqueleto para a etapa de ${analysisPhase === 'antes' ? 'diagnóstico inicial (Antes)' : 'comprovação de resultados (Depois)'}.`
                      }
                    </p>

                    {/* Selector de Modo de Visualização */}
                    <div className="flex items-center gap-1 mt-2.5 bg-slate-200/60 p-1 rounded-xl self-start inline-flex border border-slate-200/50">
                      <button
                        type="button"
                        onClick={() => setDynamicViewMode('single')}
                        className={`px-3 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                          dynamicViewMode === 'single'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Visualização Individual
                      </button>
                      <button
                        type="button"
                        onClick={() => setDynamicViewMode('split')}
                        className={`px-3 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                          dynamicViewMode === 'split'
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Comparar Vídeos Lado a Lado
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={toggleRiderDirection}
                      title="Inverter orientação do ciclista (Esquerda / Direita)"
                      className="bg-cyan-50 hover:bg-cyan-100 text-cyan-600 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      Ciclista: {riderDirection === 'left' ? 'Esquerda' : 'Direita'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVirtualCamera(!virtualCamera)}
                      className={`px-3 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                        virtualCamera 
                          ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-600 font-extrabold shadow-md shadow-cyan-500/25' 
                          : 'bg-cyan-50 text-cyan-600 hover:bg-cyan-100 border border-cyan-100'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {virtualCamera ? 'Desativar Webcam' : 'Sobrepor Câmera'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!remoteSessionId) {
                          const newSession = "RMT-" + Math.floor(100000 + Math.random() * 900000);
                          setRemoteSessionId(newSession);
                        }
                        setShowQrModal(true);
                      }}
                      className={`px-3 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                        isRemoteCameraActive 
                          ? 'bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/25' 
                          : 'bg-cyan-50 text-cyan-600 hover:bg-cyan-100 border border-cyan-100'
                      }`}
                      title="Utiliza a câmera de um celular transmitindo ao vivo para o computador"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{isRemoteCameraActive ? 'Câmera Celular Ativa' : 'Celular por QR Code'}</span>
                      {isRemoteCameraActive && isMobileConnected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                      )}
                    </button>

                    {/* Live Recording with Webcam (MediaRecorder) */}
                    {(virtualCamera || isRemoteCameraActive) && (
                      <button
                        type="button"
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`px-3 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                          isRecording 
                            ? 'bg-rose-600 text-white hover:bg-rose-700 animate-pulse' 
                            : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                        }`}
                        title={isRecording ? "Parar Gravação" : "Gravar pedalada do ciclista ao vivo com sobreposição"}
                      >
                        <Video className="w-3.5 h-3.5 animate-pulse" />
                        <span>
                          {isRecording ? `Parar (${recordingSeconds < 10 ? '0' : ''}${recordingSeconds}s)` : 'Gravar Sobreposição'}
                        </span>
                      </button>
                    )}

                    {/* Direct Local Video File attachment */}
                    <label className="bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap border border-slate-200">
                      <Upload className="w-3.5 h-3.5 text-slate-500" />
                      <span>Anexar Vídeo</span>
                      <input 
                        type="file" 
                        accept="video/*" 
                        onChange={handleDirectVideoUpload} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>

                {/* Video upload or recording status banner */}
                {(isUploadingVideo || videoUploadSuccess || uploadErrorMsg) && (
                  <div className={`p-4 rounded-xl text-xs leading-normal flex items-center justify-between border ${
                    videoUploadSuccess 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                      : uploadErrorMsg 
                        ? 'bg-rose-50 border-rose-200 text-rose-800' 
                        : 'bg-indigo-50 border-indigo-200 text-indigo-800 animate-pulse'
                  }`}>
                    <div className="flex items-center gap-2">
                      {isUploadingVideo && <span className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></span>}
                      {videoUploadSuccess && <span className="text-emerald-600 font-bold text-sm">✓</span>}
                      {uploadErrorMsg && <span className="text-rose-600 font-bold">⚠️</span>}
                      <span>
                        {isUploadingVideo && "Salvando e integrando arquivo de vídeo ao prontuário do ciclista no servidor..."}
                        {videoUploadSuccess && "Gravação de pedalada adicionada e integrada ao prontuário clínico com total sucesso!"}
                        {uploadErrorMsg && `Falha no anexo: ${uploadErrorMsg}`}
                      </span>
                    </div>
                    {videoUploadSuccess && (
                      <button 
                        type="button" 
                        onClick={() => setVideoUploadSuccess(false)}
                        className="text-[10px] uppercase font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Fechar
                      </button>
                    )}
                  </div>
                )}

                {dynamicViewMode === 'split' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                      {/* BEFORE CELL */}
                      <div className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner select-none touch-none">
                        <div className="absolute top-2 left-2 bg-red-600/90 text-white text-[9px] font-black px-2.5 py-1 rounded-md z-20 font-mono shadow-md uppercase tracking-wider">
                          🔴 ANTES (Ajuste Inicial)
                        </div>
                        {attachedVideoUrlAntes ? (
                          <video
                            key="split-video-antes"
                            ref={videoAntesRef}
                            src={attachedVideoUrlAntes}
                            autoPlay
                            loop
                            playsInline
                            muted
                            className="absolute inset-0 w-full h-full object-contain opacity-50 z-0"
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-xs text-slate-500 bg-slate-900/60 z-0 select-none pointer-events-none">
                            <Video className="w-8 h-8 mb-2 opacity-30 text-slate-400 animate-pulse" />
                            <span className="font-bold text-slate-300">Nenhum vídeo de "Antes"</span>
                            <span className="text-[10px] text-slate-500 mt-1 max-w-[220px]">Adicione na aba ANTES em "Anexar Vídeo" para ativar o comparativo integrado.</span>
                          </div>
                        )}
                        {/* Biomechanical SVG Skeleton for ANTES */}
                        {renderSkeletonSvg('antes')}
                      </div>

                      {/* AFTER CELL */}
                      <div className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner select-none touch-none">
                        <div className="absolute top-2 left-2 bg-emerald-600/90 text-white text-[9px] font-black px-2.5 py-1 rounded-md z-20 font-mono shadow-md uppercase tracking-wider">
                          🟢 DEPOIS (Pós-Ajuste)
                        </div>
                        {attachedVideoUrlDepois ? (
                          <video
                            key="split-video-depois"
                            ref={videoDepoisRef}
                            src={attachedVideoUrlDepois}
                            autoPlay
                            loop
                            playsInline
                            muted
                            className="absolute inset-0 w-full h-full object-contain opacity-50 z-0"
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-xs text-slate-500 bg-slate-900/60 z-0 select-none pointer-events-none">
                            <Video className="w-8 h-8 mb-2 opacity-30 text-slate-400 animate-pulse" />
                            <span className="font-bold text-slate-300">Nenhum vídeo de "Depois"</span>
                            <span className="text-[10px] text-slate-500 mt-1 max-w-[220px]">Adicione na aba DEPOIS em "Anexar Vídeo" para ativar o comparativo integrado.</span>
                          </div>
                        )}
                        {/* Biomechanical SVG Skeleton for DEPOIS */}
                        {renderSkeletonSvg('depois')}
                      </div>
                    </div>

                    {/* Shared Playback Controls bar for split-screen */}
                    <div className="bg-slate-900/95 backdrop-blur-xs p-3 rounded-xl flex items-center justify-between gap-2 border border-slate-800 shadow-md">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsSimulating(!isSimulating)}
                          className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 px-3 py-1.5 text-[10px] font-extrabold rounded-lg cursor-pointer flex items-center gap-1"
                        >
                          {isSimulating ? '⏸️ Pausar' : '▶️ Ativar Pedalada'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMostrarEsqueleto(!mostrarEsqueleto)}
                          className={`px-3 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition flex items-center gap-1 ${
                            mostrarEsqueleto 
                              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700' 
                              : 'bg-indigo-600 text-white hover:bg-indigo-700 font-extrabold shadow-md shadow-indigo-600/20 border border-indigo-500'
                          }`}
                          title={mostrarEsqueleto ? "Ocultar esqueleto biomecânico e modelo de bicicleta" : "Exibir esqueleto biomecânico e modelo de bicicleta"}
                        >
                          {mostrarEsqueleto ? '🦴 Ocultar Esqueleto' : '👁️ Exibir Esqueleto'}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">
                          Ângulo: <span className="font-bold text-slate-100">{Math.round(pedalingAngle)}°</span>
                        </span>
                        <span className="text-[10px] text-emerald-400 font-bold animate-pulse whitespace-nowrap">
                          ● ATIVO
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Animated Canvas / Camera Frame (Single View Mode) */
                  <div 
                    ref={containerSimRef}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner select-none touch-none"
                  >
                    {isRecording && (
                      <div className="absolute top-2 right-2 bg-red-600 border border-red-500 text-white text-[9px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1 z-25 shadow-md uppercase tracking-wider animate-pulse font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                        GRAVANDO 00:{recordingSeconds < 10 ? '0' : ''}{recordingSeconds}
                      </div>
                    )}

                    {(attachedVideoUrl || (virtualCamera && !isRemoteCameraActive)) && (
                      <video
                        key={attachedVideoUrl || 'webcam'}
                        ref={videoRef}
                        src={attachedVideoUrl || undefined}
                        autoPlay
                        loop={!!attachedVideoUrl}
                        playsInline
                        muted
                        className="absolute inset-0 w-full h-full object-contain opacity-50 z-0"
                        style={{ transform: (riderDirection === 'left' && !attachedVideoUrl) ? 'scaleX(-1)' : 'scaleX(1)' }} // Mirror only live camera if needed
                      />
                    )}

                    {isRemoteCameraActive && remoteFrame && (
                      <img
                        src={remoteFrame}
                        ref={remoteImgRef}
                        alt="Celular Conectado Link de Câmera Remota"
                        className="absolute inset-0 w-full h-full object-contain opacity-50 z-0"
                        style={{ transform: riderDirection === 'left' ? 'scaleX(-1)' : 'scaleX(1)' }}
                      />
                    )}

                    {isRemoteCameraActive && !remoteFrame && (
                      <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center p-6 text-center space-y-3 z-5">
                        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-xs font-bold text-slate-200">Aguardando câmera do celular...</p>
                        <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">
                          Abra seu celular, escaneie o QR Code e autorize a câmera. A imagem integrada aparecerá aqui em tempo real.
                        </p>
                      </div>
                    )}

                    {cameraError && virtualCamera && !isRemoteCameraActive && (
                      <div className="absolute top-2 left-2 right-2 bg-red-950/80 p-2 rounded-lg border border-red-800 text-red-200 text-[10px] text-center font-semibold z-10">
                        ⚠️ {cameraError}
                      </div>
                    )}

                    {/* Laser scanning alignment animation */}
                    {isCalibrating && (
                      <div className="absolute inset-0 bg-cyan-950/15 pointer-events-none z-20 flex flex-col items-center justify-center">
                        <div 
                          className="absolute left-0 w-full h-[3px] bg-cyan-400 shadow-[0_0_15px_#22d3ee] transition-all duration-75"
                          style={{ top: `${laserPosition}%` }}
                        />
                        <div className="bg-slate-900/95 border border-cyan-500/30 px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-lg animate-pulse">
                          <span className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></span>
                          <span className="text-[9px] text-cyan-400 font-extrabold uppercase tracking-widest font-mono">
                            Alinhando Esqueleto com o Ciclista...
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Render our custom Biomechanical Skeleton layout */}
                    {renderSkeletonSvg(analysisPhase)}

                    {/* Draggable handles in Simulator mode when paused */}
                    {!isSimulating && simulatorMode === 'custom' && mostrarEsqueleto && (
                      <>
                        <div className="absolute top-2 left-2 bg-slate-900/90 border border-slate-800 text-[9px] text-slate-200 px-3 py-1.5 rounded-lg z-20 flex flex-col gap-0.5 max-w-[200px] shadow-lg leading-relaxed">
                          <span className="text-cyan-400 font-bold flex items-center gap-1">📍 Modo de Demarcação Ativo</span>
                          <span>Arraste os pontos para calibrar a bike exatamente como no vídeo para a posição {currentPedalPos === 'cima' ? 'Pedal para Cima (0°)' : currentPedalPos === 'baixo' ? 'Pedal para Baixo (180°)' : 'Pedal Horizontal (90°)'}.</span>
                        </div>
                        
                        {Object.entries(landmarks).map(([key, val]) => {
                          const value = val as { x: number; y: number };
                          const colors = {
                            head: 'border-cyan-400 bg-cyan-400',
                            shoulder: 'border-cyan-400 bg-cyan-400',
                            elbow: 'border-indigo-400 bg-indigo-400',
                            wrist: 'border-indigo-400 bg-indigo-400',
                            hip: 'border-cyan-400 bg-cyan-400',
                            knee: 'border-emerald-400 bg-emerald-400',
                            ankle: 'border-emerald-400 bg-emerald-400',
                            foot: 'border-amber-400 bg-amber-400'
                          };
                          const col = colors[key as LandmarkKey] || 'border-white bg-white';
                          const label = key[0].toUpperCase() + key.slice(1, 3);

                          // Apply the exact same visual transformation applied in the SVG to match joint position on screen
                          let visualX = value.x;
                          if (riderDirection !== 'left') {
                            visualX = 400 - visualX;
                          }
                          visualX = (visualX * overlayScale) + overlayX;
                          let visualY = (value.y * overlayScale) + overlayY;

                          return (
                            <div
                              key={key}
                              onPointerDown={() => handlePointerDown(key as LandmarkKey)}
                              style={{
                                left: `${(visualX / 400) * 100}%`,
                                top: `${(visualY / 320) * 100}%`,
                                transform: 'translate(-50%, -50%)'
                              }}
                              className={`absolute w-6 h-6 border-2 rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center text-[8px] font-extrabold text-slate-950 font-mono shadow-md select-none transition-transform hover:scale-130 z-20 ${col}`}
                            >
                              {label}
                            </div>
                          );
                        })}
                      </>
                    )}

                    {/* Playback Controls bottom bar overlay */}
                    <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 backdrop-blur-xs p-2 rounded-xl flex items-center justify-between gap-2 z-20 border border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsSimulating(!isSimulating)}
                          className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 px-3 py-1.5 text-[10px] font-extrabold rounded-lg cursor-pointer flex items-center gap-1"
                        >
                          {isSimulating ? '⏸️ Pausar' : '▶️ Ativar Pedalada'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMostrarEsqueleto(!mostrarEsqueleto)}
                          className={`px-3 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer transition flex items-center gap-1 ${
                            mostrarEsqueleto 
                              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700' 
                              : 'bg-indigo-600 text-white hover:bg-indigo-700 font-extrabold shadow-md shadow-indigo-600/20 border border-indigo-500'
                          }`}
                          title={mostrarEsqueleto ? "Ocultar esqueleto biomecânico e modelo de bicicleta" : "Exibir esqueleto biomecânico e modelo de bicicleta"}
                        >
                          {mostrarEsqueleto ? '🦴 Ocultar Esqueleto' : '👁️ Exibir Esqueleto'}
                        </button>
                      </div>

                      {/* Landmark Calibration Selector */}
                      {simulatorMode === 'custom' && (
                        <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800 gap-0.5">
                          <button
                            type="button"
                            onClick={() => handlePedalPositionSelect('cima')}
                            className={`px-2 py-1 text-[9px] font-bold rounded-md transition cursor-pointer ${
                              !isSimulating && currentPedalPos === 'cima'
                                ? 'bg-cyan-500 text-slate-950 font-extrabold'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Seleciona o quadro de cima (0°) para ajustar e marcar os ângulos"
                          >
                            Pedal Cima (0°)
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePedalPositionSelect('horizontal')}
                            className={`px-2 py-1 text-[9px] font-bold rounded-md transition cursor-pointer ${
                              !isSimulating && currentPedalPos === 'horizontal'
                                ? 'bg-cyan-500 text-slate-950 font-extrabold'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Seleciona o quadro horizontal (90°) para ajustar e marcar os ângulos"
                          >
                            90°
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePedalPositionSelect('baixo')}
                            className={`px-2 py-1 text-[9px] font-bold rounded-md transition cursor-pointer ${
                              !isSimulating && currentPedalPos === 'baixo'
                                ? 'bg-cyan-500 text-slate-950 font-extrabold'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                            title="Seleciona o quadro de baixo (180°) para ajustar e marcar os ângulos"
                          >
                            Pedal Baixo (180°)
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">
                          Ângulo: <span className="font-bold text-slate-100">{Math.round(pedalingAngle)}°</span>
                        </span>
                        <span className="text-[10px] text-emerald-400 font-bold animate-pulse whitespace-nowrap">
                          ● ATIVO
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Interaction Sliders */}
              <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
                {/* Mode Selector */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-800 flex items-center gap-1.5">
                      <span>⚙️ Modo de Simulação</span>
                    </h4>
                    <p className="text-[10px] text-slate-400">Escolha como o esqueleto acompanha o movimento</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/50 rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setSimulatorMode('custom')}
                      className={`py-2 px-2 text-[10px] font-bold rounded-lg transition cursor-pointer text-center leading-tight ${
                        simulatorMode === 'custom'
                          ? 'bg-slate-900 text-white shadow-sm font-extrabold'
                          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                      }`}
                    >
                      📺 Calibração de Vídeo
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimulatorMode('math')}
                      className={`py-2 px-2 text-[10px] font-bold rounded-lg transition cursor-pointer text-center leading-tight ${
                        simulatorMode === 'math'
                          ? 'bg-slate-900 text-white shadow-sm font-extrabold'
                          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                      }`}
                    >
                      📐 Modelo Geométrico
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-500 leading-relaxed italic">
                    {simulatorMode === 'custom' 
                      ? "✓ Sincronizado com os pontos marcados: o esqueleto se move exatamente sobre os membros do ciclista no vídeo." 
                      : "✓ Simulação biomecânica teórica gerada por equações matemáticas com base na altura do selim e tamanho da pedivela."}
                  </p>
                </div>

                {/* Auto-detect & Sync section */}
                <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                      <Wand2 className="w-3.5 h-3.5 animate-pulse" />
                      <span>Inteligência de Alinhamento</span>
                    </h4>
                    <p className="text-[10px] text-slate-400">Sincronização automática de tamanho e cadência</p>
                  </div>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={autoCalibrateOverlay}
                      disabled={isCalibrating}
                      className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-extrabold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-cyan-500/10"
                    >
                      <Wand2 className="w-4 h-4 shrink-0 animate-pulse" />
                      <span>{isCalibrating ? "Sincronizando..." : "Auto-Calibrar Escala (Bike)"}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={saveAlignmentSettings}
                        className="bg-slate-850 hover:bg-slate-800 text-white font-bold text-xs py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer border border-slate-800 shadow-sm"
                        title="Salvar escala e posição atuais da bike"
                      >
                        <Save className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Salvar Escala</span>
                      </button>
                      <button
                        type="button"
                        onClick={restoreAlignmentSettings}
                        disabled={savedOverlayScale === null}
                        className="bg-slate-850 hover:bg-slate-800 disabled:opacity-45 text-white disabled:text-slate-650 font-bold text-xs py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer border border-slate-800 shadow-sm"
                        title="Restaurar escala e posição salvas anteriormente"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Restaurar</span>
                      </button>
                    </div>

                    {showSavedFeedback && (
                      <div className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 bg-emerald-500/15 rounded-lg border border-emerald-500/25 text-emerald-400 text-[10px] font-semibold animate-pulse">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        Escala e alinhamento salvos!
                      </div>
                    )}

                    <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold">Cadência Automática</span>
                        <span className="text-[9px] text-slate-400">Extrair ritmo do vídeo real</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={autoSyncCadence}
                          onChange={(e) => setAutoSyncCadence(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-slate-950"></div>
                      </label>
                    </div>

                    {autoSyncCadence && attachedVideoUrl && (
                      <div className="flex items-center justify-center gap-1.5 py-1 px-2.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        Sincronizador de Cadência Ativo ({simulationCadence} RPM)
                      </div>
                    )}
                  </div>

                  {/* Manual alignment sliders inside the visual intelligence card */}
                  <div className="border-t border-slate-800/80 pt-3 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ajustes Manuais (Sobreposição)</span>
                    
                    <div className="space-y-2">
                      {/* Scale Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400">Tamanho do Esqueleto:</span>
                          <span className="font-mono text-cyan-400 font-bold">{Math.round(overlayScale * 100)}%</span>
                        </div>
                        <input
                          title="Tamanho Esqueleto"
                          type="range"
                          min="0.5"
                          max="2.0"
                          step="0.02"
                          value={overlayScale}
                          onChange={(e) => setOverlayScale(Number(e.target.value))}
                          className="w-full accent-cyan-400 bg-slate-850 rounded-lg appearance-none h-1 cursor-pointer"
                        />
                      </div>

                      {/* Offset X Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400">Posição X (Horizontal):</span>
                          <span className="font-mono text-cyan-400 font-bold">{overlayX > 0 ? `+${overlayX}` : overlayX}px</span>
                        </div>
                        <input
                          title="Posição X"
                          type="range"
                          min="-200"
                          max="200"
                          step="1"
                          value={overlayX}
                          onChange={(e) => setOverlayX(Number(e.target.value))}
                          className="w-full accent-cyan-400 bg-slate-850 rounded-lg appearance-none h-1 cursor-pointer"
                        />
                      </div>

                      {/* Offset Y Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-slate-400">Posição Y (Vertical):</span>
                          <span className="font-mono text-cyan-400 font-bold">{overlayY > 0 ? `+${overlayY}` : overlayY}px</span>
                        </div>
                        <input
                          title="Posição Y"
                          type="range"
                          min="-200"
                          max="200"
                          step="1"
                          value={overlayY}
                          onChange={(e) => setOverlayY(Number(e.target.value))}
                          className="w-full accent-cyan-400 bg-slate-850 rounded-lg appearance-none h-1 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-slate-800 text-lg">Parâmetros Biomecânicos</h3>
                  <p className="text-xs text-slate-400">Dimensões virtuais e cadência do simulador</p>
                </div>

                <div className="space-y-4">
                  {/* Cadence RPM Slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-600">Cadência de Rotação</span>
                      <span className="font-mono font-bold text-slate-850">{simulationCadence} RPM</span>
                    </div>
                    <input
                      title="Cadência"
                      type="range"
                      min="30"
                      max="120"
                      value={simulationCadence}
                      onChange={(e) => setSimulationCadence(Number(e.target.value))}
                      className="w-full accent-cyan-500 bg-slate-100 rounded-lg appearance-none h-1.5 cursor-pointer"
                    />
                  </div>

                  {/* Altura Sela slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-600">Altura Virtual de Selim</span>
                      <span className="font-mono font-bold text-slate-850">{simSaddleHeight} cm</span>
                    </div>
                    <input
                      title="Altura Selim"
                      type="range"
                      min="60"
                      max="90"
                      value={simSaddleHeight}
                      onChange={(e) => setSimSaddleHeight(Number(e.target.value))}
                      className="w-full accent-cyan-500 bg-slate-100 rounded-lg appearance-none h-1.5 cursor-pointer"
                    />
                  </div>

                  {/* Seat Setback Slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-600">Recuo Horizontal</span>
                      <span className="font-mono font-bold text-slate-850">{simSaddleSetback} cm</span>
                    </div>
                    <input
                      title="Recuo"
                      type="range"
                      min="0"
                      max="15"
                      value={simSaddleSetback}
                      onChange={(e) => setSimSaddleSetback(Number(e.target.value))}
                      className="w-full accent-cyan-500 bg-slate-100 rounded-lg appearance-none h-1.5 cursor-pointer"
                    />
                  </div>

                  {/* Crank Length input */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-600">Braço de Pedivela</span>
                      <span className="font-mono font-bold text-slate-850">{simCrankLength} mm</span>
                    </div>
                    <input
                      title="Comprimento de Pedivela"
                      type="range"
                      min="165"
                      max="175"
                      step="2.5"
                      value={simCrankLength}
                      onChange={(e) => setSimCrankLength(Number(e.target.value))}
                      className="w-full accent-cyan-500 bg-slate-100 rounded-lg appearance-none h-1.5 cursor-pointer"
                    />
                  </div>

                  <div className="bg-cyan-500/10 p-4 rounded-xl text-[11px] text-cyan-200/90 space-y-1.5 border border-cyan-500/25 shadow-md">
                    <span className="font-bold text-cyan-400 block flex items-center gap-1.5 pb-1 border-b border-cyan-500/10">
                      <span>📢</span> Sobreposição Dinâmica Ativada:
                    </span>
                    <p className="leading-relaxed">
                      Habilite a câmera de vídeo lateral de seu computador ou notebook para colocar o esqueleto biomecânico correndo sobre o ciclista pedalando ao vivo no rolo de treinos!
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100/10 items-stretch w-full">
                  <button
                    type="button"
                    onClick={() => setStep2View('static')}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-3 py-2.5 rounded-xl text-xs transition flex items-center justify-center text-center leading-tight cursor-pointer"
                  >
                    Voltar para Estática
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black px-3 py-2.5 rounded-xl text-xs transition flex items-center justify-center text-center leading-tight cursor-pointer"
                  >
                    Calcular Recomendações
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Render VIEW 3: Side-by-side Before and After comparative dashboard */}
          {step2View === 'comparison' && (
            <div className="space-y-6">
              {/* Pedal Position Tabs inside Comparison view */}
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest font-mono block">
                  Selecione a Posição para Comparação Visual:
                </label>
                <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setCurrentPedalPos('baixo')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                      currentPedalPos === 'baixo'
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-250 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    🦵 Pedal para Baixo (180°)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPedalPos('horizontal')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                      currentPedalPos === 'horizontal'
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-250 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    🦵 Pedal a 90° (Eixo Horizontal)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPedalPos('cima')}
                    className={`py-2 px-3 text-xs font-bold rounded-lg transition cursor-pointer text-center ${
                      currentPedalPos === 'cima'
                        ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-250 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    🦵 Pedal para Cima (Flexão)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-slate-100">
                {/* Before Card */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-red-50 p-3 rounded-xl border border-red-100">
                    <span className="text-xs font-bold text-red-700">🔴 ANTES DO FIT - REGISTRO INICIAL</span>
                    <span className="text-[10px] font-mono font-bold bg-white text-red-650 border border-red-200 px-2 py-0.5 rounded-sm">
                      {currentPedalPos === 'baixo' ? 'Posição Baixa' : currentPedalPos === 'horizontal' ? 'Eixo Horizontal (90°)' : 'Posição Alta (Cima)'}
                    </span>
                  </div>
 
                  {/* Render Thumbnail with markers */}
                  <div className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] border border-slate-800 flex items-center justify-center">
                    {comparisonPhotoAntes && (
                      <img
                        src={comparisonPhotoAntes}
                        alt="Foto inicial"
                        className="absolute inset-0 w-full h-full object-contain opacity-60"
                        referrerPolicy="no-referrer"
                      />
                    )}
 
                    <svg viewBox="0 0 400 320" className="absolute inset-0 w-full h-full pointer-events-none">
                      {/* Skeletal lines connecting core nodes */}
                      <line x1={comparisonLandmarksAntes.shoulder.x} y1={comparisonLandmarksAntes.shoulder.y} x2={comparisonLandmarksAntes.hip.x} y2={comparisonLandmarksAntes.hip.y} className="stroke-red-500 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksAntes.shoulder.x} y1={comparisonLandmarksAntes.shoulder.y} x2={comparisonLandmarksAntes.elbow.x} y2={comparisonLandmarksAntes.elbow.y} className="stroke-red-400 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksAntes.elbow.x} y1={comparisonLandmarksAntes.elbow.y} x2={comparisonLandmarksAntes.wrist.x} y2={comparisonLandmarksAntes.wrist.y} className="stroke-red-400 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksAntes.hip.x} y1={comparisonLandmarksAntes.hip.y} x2={comparisonLandmarksAntes.knee.x} y2={comparisonLandmarksAntes.knee.y} className="stroke-red-500 stroke-2.5 opacity-80" />
                      <line x1={comparisonLandmarksAntes.knee.x} y1={comparisonLandmarksAntes.knee.y} x2={comparisonLandmarksAntes.ankle.x} y2={comparisonLandmarksAntes.ankle.y} className="stroke-red-500 stroke-2.5 opacity-80" />
                      <line x1={comparisonLandmarksAntes.ankle.x} y1={comparisonLandmarksAntes.ankle.y} x2={comparisonLandmarksAntes.foot.x} y2={comparisonLandmarksAntes.foot.y} className="stroke-red-400 stroke-2 opacity-80" />

                      {/* Head circle placeholder for alignment vector */}
                      <circle cx={comparisonLandmarksAntes.head.x} cy={comparisonLandmarksAntes.head.y} r="10" className="stroke-red-300 stroke-dashed stroke-1 fill-none opacity-40" />
                      <line x1={comparisonLandmarksAntes.head.x} y1={comparisonLandmarksAntes.head.y} x2={comparisonLandmarksAntes.shoulder.x} y2={comparisonLandmarksAntes.shoulder.y} className="stroke-red-300 stroke-dashed stroke-1 opacity-50" />

                      {/* Joint circles */}
                      <circle cx={comparisonLandmarksAntes.head.x} cy={comparisonLandmarksAntes.head.y} r="3.5" className="fill-red-400" />
                      <circle cx={comparisonLandmarksAntes.shoulder.x} cy={comparisonLandmarksAntes.shoulder.y} r="3.5" className="fill-red-400" />
                      <circle cx={comparisonLandmarksAntes.elbow.x} cy={comparisonLandmarksAntes.elbow.y} r="3.5" className="fill-red-400" />
                      <circle cx={comparisonLandmarksAntes.wrist.x} cy={comparisonLandmarksAntes.wrist.y} r="3.5" className="fill-red-400" />
                      <circle cx={comparisonLandmarksAntes.hip.x} cy={comparisonLandmarksAntes.hip.y} r="3.5" className="fill-red-400" />
                      <circle cx={comparisonLandmarksAntes.knee.x} cy={comparisonLandmarksAntes.knee.y} r="5" className="fill-red-500 stroke-white stroke-[1.5px]" />
                      <circle cx={comparisonLandmarksAntes.ankle.x} cy={comparisonLandmarksAntes.ankle.y} r="3.5" className="fill-red-400" />
                      <circle cx={comparisonLandmarksAntes.foot.x} cy={comparisonLandmarksAntes.foot.y} r="3.5" className="fill-red-400" />

                      {/* Angle Overlay Badges near vertex joints */}
                      <g transform={`translate(${comparisonLandmarksAntes.knee.x - 10}, ${comparisonLandmarksAntes.knee.y - 15})`}>
                        <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-red-450 stroke-[0.5px]" />
                        <text x="0" y="-1" textAnchor="middle" className="fill-red-450 font-mono text-[9px] font-bold">{comparisonAnglesAntes.kneeAngle}°</text>
                      </g>
                      <g transform={`translate(${comparisonLandmarksAntes.hip.x + 20}, ${comparisonLandmarksAntes.hip.y})`}>
                        <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-red-450 stroke-[0.5px]" />
                        <text x="0" y="-1" textAnchor="middle" className="fill-red-450 font-mono text-[9px] font-bold">{comparisonAnglesAntes.hipAngle}°</text>
                      </g>
                      <g transform={`translate(${comparisonLandmarksAntes.elbow.x - 15}, ${comparisonLandmarksAntes.elbow.y})`}>
                        <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-red-450 stroke-[0.5px]" />
                        <text x="0" y="-1" textAnchor="middle" className="fill-red-450 font-mono text-[9px] font-bold">{comparisonAnglesAntes.elbowAngle}°</text>
                      </g>
                    </svg>
 
                    <div className="absolute bottom-2 left-2 bg-slate-900/90 text-[10px] font-bold text-slate-100 py-1 px-2.5 rounded-lg border border-slate-800 font-mono">
                      Knee Angle: {comparisonAnglesAntes.kneeAngle}°
                    </div>
                  </div>
 
                  {/* Angles summary */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Ângulo Joelho:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesAntes.kneeAngle}°</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Ângulo Quadril:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesAntes.hipAngle}°</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Cotovelo:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesAntes.elbowAngle}°</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Inclina. Tronco:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesAntes.trunkIncline}°</span>
                    </div>
                  </div>
                </div>
 
                {/* After Card */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                    <span className="text-xs font-bold text-emerald-700 font-sans">🟢 DEPOIS DO FIT - AJUSTE FINAL CONCLUÍDO</span>
                    <span className="text-[10px] font-mono font-bold bg-white text-emerald-600 border border-emerald-500 px-2 py-0.5 rounded-sm">
                      {currentPedalPos === 'baixo' ? 'Posição Baixa' : currentPedalPos === 'horizontal' ? 'Eixo Horizontal (90°)' : 'Posição Alta (Cima)'}
                    </span>
                  </div>
 
                  {/* Render Thumbnail with markers */}
                  <div className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] border border-slate-800 flex items-center justify-center">
                    {comparisonPhotoDepois && (
                      <img
                        src={comparisonPhotoDepois}
                        alt="Foto pós ajuste"
                        className="absolute inset-0 w-full h-full object-contain opacity-60"
                        referrerPolicy="no-referrer"
                      />
                    )}
 
                    <svg viewBox="0 0 400 320" className="absolute inset-0 w-full h-full pointer-events-none">
                      {/* Skeletal lines connecting core nodes */}
                      <line x1={comparisonLandmarksDepois.shoulder.x} y1={comparisonLandmarksDepois.shoulder.y} x2={comparisonLandmarksDepois.hip.x} y2={comparisonLandmarksDepois.hip.y} className="stroke-emerald-500 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksDepois.shoulder.x} y1={comparisonLandmarksDepois.shoulder.y} x2={comparisonLandmarksDepois.elbow.x} y2={comparisonLandmarksDepois.elbow.y} className="stroke-emerald-400 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksDepois.elbow.x} y1={comparisonLandmarksDepois.elbow.y} x2={comparisonLandmarksDepois.wrist.x} y2={comparisonLandmarksDepois.wrist.y} className="stroke-emerald-400 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksDepois.hip.x} y1={comparisonLandmarksDepois.hip.y} x2={comparisonLandmarksDepois.knee.x} y2={comparisonLandmarksDepois.knee.y} className="stroke-emerald-500 stroke-2.5 opacity-80" />
                      <line x1={comparisonLandmarksDepois.knee.x} y1={comparisonLandmarksDepois.knee.y} x2={comparisonLandmarksDepois.ankle.x} y2={comparisonLandmarksDepois.ankle.y} className="stroke-emerald-500 stroke-2.5 opacity-80" />
                      <line x1={comparisonLandmarksDepois.ankle.x} y1={comparisonLandmarksDepois.ankle.y} x2={comparisonLandmarksDepois.foot.x} y2={comparisonLandmarksDepois.foot.y} className="stroke-emerald-400 stroke-2 opacity-80" />

                      {/* Head circle placeholder for alignment vector */}
                      <circle cx={comparisonLandmarksDepois.head.x} cy={comparisonLandmarksDepois.head.y} r="10" className="stroke-emerald-300 stroke-dashed stroke-1 fill-none opacity-40" />
                      <line x1={comparisonLandmarksDepois.head.x} y1={comparisonLandmarksDepois.head.y} x2={comparisonLandmarksDepois.shoulder.x} y2={comparisonLandmarksDepois.shoulder.y} className="stroke-emerald-300 stroke-dashed stroke-1 opacity-50" />

                      {/* Joint circles */}
                      <circle cx={comparisonLandmarksDepois.head.x} cy={comparisonLandmarksDepois.head.y} r="3.5" className="fill-emerald-400" />
                      <circle cx={comparisonLandmarksDepois.shoulder.x} cy={comparisonLandmarksDepois.shoulder.y} r="3.5" className="fill-emerald-400" />
                      <circle cx={comparisonLandmarksDepois.elbow.x} cy={comparisonLandmarksDepois.elbow.y} r="3.5" className="fill-emerald-400" />
                      <circle cx={comparisonLandmarksDepois.wrist.x} cy={comparisonLandmarksDepois.wrist.y} r="3.5" className="fill-emerald-400" />
                      <circle cx={comparisonLandmarksDepois.hip.x} cy={comparisonLandmarksDepois.hip.y} r="3.5" className="fill-emerald-400" />
                      <circle cx={comparisonLandmarksDepois.knee.x} cy={comparisonLandmarksDepois.knee.y} r="5" className="fill-emerald-500 stroke-white stroke-[1.5px]" />
                      <circle cx={comparisonLandmarksDepois.ankle.x} cy={comparisonLandmarksDepois.ankle.y} r="3.5" className="fill-emerald-400" />
                      <circle cx={comparisonLandmarksDepois.foot.x} cy={comparisonLandmarksDepois.foot.y} r="3.5" className="fill-emerald-400" />

                      {/* Angle Overlay Badges near vertex joints */}
                      <g transform={`translate(${comparisonLandmarksDepois.knee.x - 10}, ${comparisonLandmarksDepois.knee.y - 15})`}>
                        <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-emerald-400 stroke-[0.5px]" />
                        <text x="0" y="-1" textAnchor="middle" className="fill-emerald-400 font-mono text-[9px] font-bold">{comparisonAnglesDepois.kneeAngle}°</text>
                      </g>
                      <g transform={`translate(${comparisonLandmarksDepois.hip.x + 20}, ${comparisonLandmarksDepois.hip.y})`}>
                        <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-emerald-400 stroke-[0.5px]" />
                        <text x="0" y="-1" textAnchor="middle" className="fill-emerald-400 font-mono text-[9px] font-bold">{comparisonAnglesDepois.hipAngle}°</text>
                      </g>
                      <g transform={`translate(${comparisonLandmarksDepois.elbow.x - 15}, ${comparisonLandmarksDepois.elbow.y})`}>
                        <rect x="-18" y="-12" width="36" height="15" rx="3" className="fill-slate-900/95 stroke-emerald-400 stroke-[0.5px]" />
                        <text x="0" y="-1" textAnchor="middle" className="fill-emerald-400 font-mono text-[9px] font-bold">{comparisonAnglesDepois.elbowAngle}°</text>
                      </g>
                    </svg>
 
                    <div className="absolute bottom-2 left-2 bg-slate-900/90 text-[10px] font-bold text-slate-100 py-1 px-2.5 rounded-lg border border-slate-800 font-mono">
                      Knee Angle: {comparisonAnglesDepois.kneeAngle}°
                    </div>
                  </div>
 
                  {/* Angles summary */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Ângulo Joelho:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesDepois.kneeAngle}°</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Ângulo Quadril:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesDepois.hipAngle}°</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Cotovelo:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesDepois.elbowAngle}°</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 flex justify-between">
                      <span className="text-slate-300 font-medium">Inclina. Tronco:</span>
                      <span className="font-mono font-bold text-white">{comparisonAnglesDepois.trunkIncline}°</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Side by side comparison metrics grid */}
              <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl space-y-4 shadow-xl border border-slate-800">
                <div className="border-b border-slate-800 pb-3">
                  <h4 className="font-extrabold text-sm text-cyan-400 font-mono uppercase tracking-wider">Tabela de Desempenho e Alinhamentos Recíprocos</h4>
                  <p className="text-[11px] text-slate-400">Verificação comparada dos ganhos corporais e redução de sobrecargas.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase tracking-widest">
                        <th className="py-2.5">Articulação</th>
                        <th className="py-2.5">Posição Coletada</th>
                        <th className="py-2.5">Ângulo Inicial (Antes)</th>
                        <th className="py-2.5">Ângulo Final (Depois)</th>
                        <th className="py-2.5 text-right">Resultado Analítico</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-[11px]">
                      <tr>
                        <td className="py-3 font-bold text-slate-150">Joelho (Extensão)</td>
                        <td className="py-3 text-slate-400">Pedal para Baixo</td>
                        <td className="py-3 text-red-400 font-bold">{anglesBaixoAntes.kneeAngle}°</td>
                        <td className="py-3 text-emerald-400 font-black">{anglesBaixoDepois.kneeAngle}°</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black ${anglesBaixoDepois.kneeAngle >= 140 && anglesBaixoDepois.kneeAngle <= 145 ? 'bg-emerald-950 text-emerald-400 bg-opacity-70' : 'bg-red-950 text-red-400 bg-opacity-70'}`}>
                            {anglesBaixoDepois.kneeAngle >= 140 && anglesBaixoDepois.kneeAngle <= 145 ? 'CORRIGIDO: IDEAL' : 'REQUER AJUSTE'}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 font-bold text-slate-150">Joelho (Trânsito 3h)</td>
                        <td className="py-3 text-slate-400">Pedal 90° (Eixo)</td>
                        <td className="py-3 text-red-400 font-bold">{anglesHorizontalAntes.kneeAngle}°</td>
                        <td className="py-3 text-emerald-400 font-black">{anglesHorizontalDepois.kneeAngle}°</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black ${anglesHorizontalDepois.kneeAngle >= 110 && anglesHorizontalDepois.kneeAngle <= 118 ? 'bg-emerald-950 text-emerald-400 bg-opacity-70' : 'bg-red-950 text-red-400 bg-opacity-70'}`}>
                            {anglesHorizontalDepois.kneeAngle >= 110 && anglesHorizontalDepois.kneeAngle <= 118 ? 'CORRIGIDO: IDEAL' : 'REQUER AJUSTE'}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 font-bold text-slate-150">Joelho (Flexão Máxima)</td>
                        <td className="py-3 text-slate-400">Pedal para Cima</td>
                        <td className="py-3 text-red-400 font-bold">{anglesCimaAntes.kneeAngle}°</td>
                        <td className="py-3 text-emerald-400 font-black">{anglesCimaDepois.kneeAngle}°</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black ${anglesCimaDepois.kneeAngle >= 70 && anglesCimaDepois.kneeAngle <= 80 ? 'bg-emerald-950 text-emerald-400 bg-opacity-70' : 'bg-red-950 text-red-400'}`}>
                            {anglesCimaDepois.kneeAngle >= 70 && anglesCimaDepois.kneeAngle <= 80 ? 'CORRIGIDO: IDEAL' : 'REQUER AJUSTE'}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="bg-slate-800 p-4 rounded-xl text-[10px] text-slate-400 leading-relaxed font-sans">
                  📢 <span className="font-bold text-slate-100">Comentário Biomecânico do Laudo:</span> A comparação de ângulos "Antes x Depois" comprova a eficácia das alterações aplicadas. O realinhamento do quadril em extensão (140° a 145°) assegura que a força propulsiva seja transmitida de forma linear e sem forças nocivas à patela, elevando em até 12% a eficiência energética global da pedalada.
                </div>
              </div>

              <div className="flex justify-between p-4 bg-white rounded-2xl border border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep2View('static')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-2.5 rounded-xl text-sm transition"
                >
                  Voltar para Estática
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black px-5 py-2.5 rounded-xl text-sm transition"
                >
                  Confirmar e Ir para Recomendações
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3 Content: Biomechanical formulas and recommendation tables */}
      {currentStep === 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Left Panel: Lemond / Hamley Formula Outputs comparisons */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Motores Biomecânicos</h3>
                <p className="text-xs text-slate-400">Resultados analíticos das fórmulas padrões</p>
              </div>

              <div className="space-y-4">
                {/* Lemond Formula detailed card */}
                <div className="p-4 rounded-2xl border border-slate-100 bg-gradient-to-br from-cyan-500/5 to-cyan-500/10 space-y-2 relative overflow-hidden">
                  <div className="absolute right-0 top-0 opacity-10 p-2 font-mono text-[36px] font-extrabold">LM</div>
                  <span className="bg-cyan-100 text-cyan-800 font-bold text-[9px] px-2 py-0.5 rounded-sm uppercase tracking-wider">Fórmula de Lemond</span>
                  <div className="text-xs text-slate-400">Altura sela = Cavalo × 0.883</div>
                  <div className="text-3xl font-black text-slate-900 font-mono">
                    {lemondSaddleHeightMm} <span className="text-sm font-normal">mm</span>
                  </div>
                  <p className="text-[10px] text-slate-500">Estimativa baseada em torque linear máximo em extensão pélvica.</p>
                </div>

                {/* Hamley Formula detailed card */}
                <div className="p-4 rounded-2xl border border-slate-100 bg-gradient-to-br from-amber-500/5 to-amber-500/10 space-y-2 relative overflow-hidden">
                  <div className="absolute right-0 top-0 opacity-10 p-2 font-mono text-[36px] font-extrabold">HM</div>
                  <span className="bg-amber-100 text-amber-800 font-bold text-[9px] px-2 py-0.5 rounded-sm uppercase tracking-wider">Fórmula de Hamley</span>
                  <div className="text-xs text-slate-400">Total Sela = Cavalo × 1.09</div>
                  <div className="text-3xl font-black text-slate-900 font-mono">
                    {hamleySaddleHeightMm} <span className="text-sm font-normal">mm</span>
                  </div>
                  <p className="text-[10px] text-slate-500">Distância reguladora do bico da sela à curvatura do pedal.</p>
                </div>

                {/* Greg Lemond cockpits recommendations */}
                <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 space-y-2">
                  <span className="bg-slate-250 text-slate-700 font-bold text-[9px] px-2 py-0.5 rounded-sm uppercase tracking-wider">Ergonomia Cockpit (Lemond / Holmes)</span>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="bg-white p-2.5 rounded-xl text-center border border-slate-100">
                      <span className="text-[9px] text-slate-400 block">Guidão Ideal</span>
                      <span className="text-sm font-bold text-slate-800 font-mono">{recommendedCockpitWidth} mm</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl text-center border border-slate-100">
                      <span className="text-[9px] text-slate-400 block">Pedivela Ideal</span>
                      <span className="text-sm font-bold text-slate-800 font-mono">{recommendedCrank} mm</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 mt-6">
              <div className="bg-slate-50 p-3 rounded-xl text-xs text-slate-500 flex items-start gap-2">
                <Wand2 className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <span className="font-bold text-slate-700 block">IA Tuning Opcional</span>
                  <span>Consulte o modelo preditivo Gemini da Sportix para afinar as medições de acordo com a queixa clínica.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Comparative spreadsheet showing deltas */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-800 text-normal">Tabela Comparativa de Ajustes Gométricos</h3>
                <p className="text-xs text-slate-400">Verificação de desvios lineares</p>
              </div>
              <button
                type="button"
                disabled={isQueryingAi}
                onClick={handleTriggerAi}
                className="bg-indigo-65 border border-indigo-200 text-indigo-600 hover:bg-indigo-100 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                {isQueryingAi ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processando IA...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5 animate-bounce" />
                    Otimizar com Inteligência Artificial
                  </>
                )}
              </button>
            </div>

            {/* Delta spreadsheet */}
            <div className="overflow-x-auto border border-slate-100 rounded-2xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                    <th className="p-3">Parâmetro Físico</th>
                    <th className="p-3 text-center">Medida Atual (Bike)</th>
                    <th className="p-3 text-center">Recomendado (Sportix)</th>
                    <th className="p-3 text-center">Diferença / Ajuste</th>
                    <th className="p-3 text-right">Direcionamento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {/* Saddle height comparison */}
                  <tr>
                    <td className="p-3 font-bold text-slate-800">Altura do Selim (mm)</td>
                    <td className="p-3 text-center font-mono">{currentSaddleH} mm</td>
                    <td className="p-3 text-center font-mono text-cyan-600 font-bold">{targetSaddleH} mm</td>
                    <td className="p-3 text-center font-mono font-bold">
                      {targetSaddleH - currentSaddleH > 0 ? `+${targetSaddleH - currentSaddleH} mm` : `${targetSaddleH - currentSaddleH} mm`}
                    </td>
                    <td className="p-3 text-right">
                      {targetSaddleH - currentSaddleH === 0 ? (
                        <span className="text-emerald-600 font-bold">Perfeito</span>
                      ) : (
                        <span className={`px-2 py-0.5 rounded-sm font-semibold ${targetSaddleH - currentSaddleH > 0 ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                          {targetSaddleH - currentSaddleH > 0 ? 'Subir Selim' : 'Baixar Selim'}
                        </span>
                      )}
                    </td>
                  </tr>

                  {/* Saddle setback */}
                  <tr>
                    <td className="p-3 font-bold text-slate-800">Recuo de Selim (mm)</td>
                    <td className="p-3 text-center font-mono">
                      <div>{currentSaddleS} mm</div>
                      {currentSaddleS > 150 && (
                        <div className="text-[9px] text-amber-600 font-bold leading-tight max-w-[120px] mx-auto mt-1" title="O recuo padrão do selim costuma ser de 20mm a 100mm. Verifique se não foi inserido em cm ou medindo até o guidão.">
                          ⚠️ Medida incomum (&gt;150mm)
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-center font-mono text-indigo-600 font-bold">{targetSaddleS} mm</td>
                    <td className="p-3 text-center font-mono font-bold">
                      {targetSaddleS - currentSaddleS > 0 ? `+${targetSaddleS - currentSaddleS} mm` : `${targetSaddleS - currentSaddleS} mm`}
                    </td>
                    <td className="p-3 text-right">
                      {currentSaddleS > 150 ? (
                        <span className="px-2 py-0.5 rounded-sm bg-amber-50 text-amber-700 font-semibold text-[10px]" title="O recuo da sella cadastrado excede limites comuns.">
                          Corrigir Bike
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-600">
                          {targetSaddleS - currentSaddleS > 0 ? 'Recuar Selim' : 'Avançar Selim'}
                        </span>
                      )}
                    </td>
                  </tr>

                  {/* Stem length */}
                  <tr>
                    <td className="p-3 font-bold text-slate-800">Mesa / Avanço (mm)</td>
                    <td className="p-3 text-center font-mono">{currentStemL} mm</td>
                    <td className="p-3 text-center font-mono font-bold">{targetStemL} mm</td>
                    <td className="p-3 text-center font-mono font-bold">
                      {targetStemL - currentStemL !== 0 ? `${targetStemL - currentStemL} mm` : '0 mm'}
                    </td>
                    <td className="p-3 text-right">
                      {targetStemL - currentStemL === 0 ? (
                        <span className="text-emerald-500 font-bold">Ok</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-sm bg-violet-50 text-violet-600">
                          {targetStemL - currentStemL > 0 ? 'Mesa Mais Longa' : 'Mesa Mais Curta'}
                        </span>
                      )}
                    </td>
                  </tr>

                  {/* Handlebar width */}
                  <tr>
                    <td className="p-3 font-bold text-slate-800">Largura do Guidão (mm)</td>
                    <td className="p-3 text-center font-mono">{currentBarWidth} mm</td>
                    <td className="p-3 text-center font-mono font-bold">{targetBarWidth} mm</td>
                    <td className="p-3 text-center font-mono font-bold">
                      {targetBarWidth - currentBarWidth !== 0 ? `${targetBarWidth - currentBarWidth} mm` : '0 mm'}
                    </td>
                    <td className="p-3 text-right">
                      {targetBarWidth - currentBarWidth === 0 ? (
                        <span className="text-emerald-500 font-bold">Ok</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-600">Trocar Guidão</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Seção de Observações do Bike Fitter & IA */}
            <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4">
              <div className="flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 text-sm">Observações Adicionais do Bike Fitter</h4>
                  <p className="text-xs text-slate-500">Adicione observações de comportamento dinâmico, queixas de encurtamento ou feedback de conforto para a IA analisar.</p>
                </div>
              </div>
              
              <textarea
                value={fitterObservation}
                onChange={(e) => setFitterObservation(e.target.value)}
                placeholder="Exemplo: Ciclista apresenta joelho valgo leve durante o esforço. Braço esquerdo ligeiramente mais estendido que o direito. Queixa-se de adormecimento nos dedos das mãos após 1 hora de pedal..."
                className="w-full h-28 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl p-3 text-xs text-slate-700 placeholder-slate-400 outline-none transition-all resize-none shadow-inner"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isQueryingAi}
                  onClick={handleTriggerAi}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-indigo-300 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  {isQueryingAi ? (
                    <>
                      <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Analisando Observação com IA...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5" />
                      Avaliar Observação com Inteligência Artificial
                    </>
                  )}
                </button>
              </div>

              {/* Se a IA retornou um overallAssessment, mostramos como sugestão baseada na observação */}
              {fitterComments && fitterComments.includes('[Recomendação Preditiva da IA Biomecânica]') && (
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl space-y-2 animate-fade-in">
                  <div className="flex items-center gap-1.5 text-indigo-700 font-bold text-xs">
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                    <span>Parecer & Sugestão da IA Sportix</span>
                  </div>
                  <p className="text-[11px] text-indigo-950 leading-relaxed">
                    {fitterComments.replace('[Recomendação Preditiva da IA Biomecânica]:', '').trim()}
                  </p>
                </div>
              )}
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4.5 h-4.5" /> Voltar
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm transition flex items-center gap-1 cursor-pointer"
              >
                Ver Recomendações <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4 Content: Editorial list of recommendations and fitter signatures */}
      {currentStep === 4 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Left panel: editable comments and fitter stamp */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Parecer Técnico</h3>
              <p className="text-xs text-slate-400 font-medium">Finalização do laudo</p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase">Anotações do Fitter</label>
                <textarea
                  value={fitterComments}
                  onChange={(e) => setFitterComments(e.target.value)}
                  placeholder="Descreva quaisquer detalhes clínicos suplementares observados durante o fit em andamento..."
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 resize-none font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-500 uppercase">Assinatura Certificadora *</label>
                <input
                  type="text"
                  value={fitterSignature}
                  onChange={(e) => setFitterSignature(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                />
              </div>


            </div>
          </div>

          {/* Right Panel: Recomendações Finais with priorities details */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
            <h3 className="font-bold text-slate-800 text-lg">Laudo de Modificações Biomecânicas</h3>

            <div className="space-y-4">
              {recommendations.length === 0 ? (
                <div className="text-center py-10 text-slate-450 border border-dashed rounded-xl p-4">
                  Nenhuma recomendação biomecânica crítica gerada. As medidas estão em sintonia!
                </div>
              ) : (
                recommendations.map((rec) => {
                  const badgeColors = {
                    'Crítica': 'bg-red-500 text-black font-extrabold',
                    'Recomendável': 'bg-amber-400 text-black font-extrabold',
                    'Otimização': 'bg-cyan-400 text-black font-extrabold'
                  };
                  const badgeClass = badgeColors[rec.priority] || 'bg-slate-200 text-black font-extrabold';

                  return (
                    <div key={rec.id} className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-900">{rec.title}</span>
                          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${badgeClass}`}>
                            {rec.priority}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Impacto: {rec.impactLevel}</span>
                      </div>

                      <div className="bg-slate-50 p-2.5 rounded-lg border-l-2 border-cyan-400 text-xs font-semibold text-slate-800 font-mono">
                        Ação Física: {rec.suggestedAction}
                      </div>

                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        {rec.biomechanicalReason}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Navigation and Save triggers */}
            <div className="flex flex-col sm:flex-row justify-between items-center pt-4 border-t border-slate-100 gap-4">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-1 cursor-pointer w-full sm:w-auto justify-center"
              >
                <ChevronLeft className="w-4.5 h-4.5" /> Voltar
              </button>
              
              <div className="flex flex-col items-end gap-1.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleSaveAndFinish}
                  className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-cyan-500/25 animate-pulse w-full sm:w-auto justify-center"
                >
                  <Save className="w-4.5 h-4.5" />
                  Gravar e Finalizar Laudo
                </button>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 text-right">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0"></span>
                  Sincronização Ativa: As novas medidas serão gravadas no cadastro da bike do atleta.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smartphone Link setup Modal */}
      {showQrModal && createPortal(
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-[99999] p-4 animate-fade-in" id="smartphone-camera-link-overlay">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-100 flex flex-col space-y-6 relative overflow-hidden text-left leading-normal">
            {/* Ambient glow decoration */}
            <div className="absolute top-[-20%] left-[-25%] w-[80%] h-[50%] rounded-full bg-cyan-400/10 blur-[90px] pointer-events-none"></div>

            {/* Close button */}
            <button
              title="Fechar"
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 text-slate-405 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-2 rounded-full cursor-pointer leading-none transition"
            >
              ✕
            </button>

            {/* Header */}
            <div>
              <span className="text-[10px] bg-cyan-50 border border-cyan-100 text-cyan-600 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest font-mono">
                💡 Tecnologia Sem Cabos • Sportix Mobile Link
              </span>
              <h3 className="font-extrabold text-slate-900 text-xl md:text-2xl mt-2 tracking-tight">
                Usar Celular como Câmera
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Ideal para computadores sem câmera embutida ou para obter um ângulo de gravação móvel flexível e ultra-preciso lateralmente ao atleta.
              </p>
            </div>

            {/* Scanning details & QR Code Container */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-150 rounded-2xl relative shadow-inner">
                {/* QR Code image pulling from free external service */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    window.location.origin + '/?mobileSession=' + remoteSessionId
                  )}`}
                  alt="Aponte a câmera do celular para este QR Code"
                  className="w-44 h-44 object-contain shadow-xs bg-white p-2 rounded-xl border border-slate-100"
                  referrerPolicy="no-referrer"
                />
                
                <span className="text-[10px] text-slate-450 font-bold font-mono tracking-wider mt-3">
                  Sessão: {remoteSessionId}
                </span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Como Conectar:</h4>
                  <ul className="text-xs text-slate-500 space-y-2 leading-relaxed">
                    <li className="flex gap-2">
                      <span className="font-extrabold text-cyan-600 font-mono">1.</span>
                      Aponte a fente/traseira do celular para o QR Code ao lado.
                    </li>
                    <li className="flex gap-2">
                      <span className="font-extrabold text-cyan-600 font-mono">2.</span>
                      Abra o link do sistema e autorize a câmera no celular.
                    </li>
                    <li className="flex gap-2">
                      <span className="font-extrabold text-cyan-600 font-mono">3.</span>
                      O fluxo de vídeo lateral aparecerá na tela do computador.
                    </li>
                  </ul>
                </div>

                {/* Live connection status badge */}
                <div className={`p-3 rounded-xl border flex items-center gap-2.5 transition duration-200 ${
                  isMobileConnected 
                    ? 'bg-emerald-50 border-emerald-250 text-emerald-800' 
                    : 'bg-amber-50 border-amber-200 text-amber-800 animate-pulse'
                }`}>
                  <span className={`w-2.5 h-2.5 rounded-full ${isMobileConnected ? 'bg-emerald-500 animate-ping' : 'bg-amber-500 animate-pulse'}`}></span>
                  <div className="text-xs font-bold leading-none">
                    {isMobileConnected ? 'CELULAR AO VIVO • Sincronizado' : 'AGUARDANDO CONEXÃO...'}
                  </div>
                </div>
              </div>
            </div>

            {/* Switch option to turn remote camera on */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <span className="font-extrabold text-slate-800 text-xs block">
                  Transmitir Imagem na Tela
                </span>
                <span className="text-[10.5px] text-slate-450 block leading-normal">
                  Sobrepõe a câmera do celular de forma instantânea sob o esqueleto anatômico.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const targetState = !isRemoteCameraActive;
                  setIsRemoteCameraActive(targetState);
                  if (targetState) {
                    setVirtualCamera(true); // Must have camera mode active
                  }
                  setShowQrModal(false); // Close the QR modal automatically upon activation!
                }}
                className={`px-4 py-2 text-xs font-black rounded-xl transition shadow-md cursor-pointer ${
                  isRemoteCameraActive 
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20' 
                    : 'bg-cyan-500 hover:bg-cyan-600 text-slate-950 shadow-cyan-500/25'
                }`}
              >
                {isRemoteCameraActive ? 'ATIVADO' : 'ATIVAR'}
              </button>
            </div>

            {/* Footer details */}
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs transition cursor-pointer"
              >
                Fechar Painel
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
      {showMetatarsalHelp && createPortal(
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-[99999] flex items-center justify-center p-4 animate-fade-in">
          {/* Clickable Backdrop to close */}
          <div className="absolute inset-0 cursor-default" onClick={() => setShowMetatarsalHelp(false)}></div>
          
          <div className="relative w-full max-w-[420px] bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl z-10 text-left">
            {/* Header */}
            <div className="flex justify-between items-center mb-3.5 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-black text-emerald-400 uppercase tracking-widest">COMO MEDIR O 1º METATARSO</span>
              </div>
              <button
                type="button"
                onClick={() => setShowMetatarsalHelp(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/60 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-slate-300 mb-4 leading-relaxed">
              Meça a distância em linha reta da ponta do dedo mais longo até a articulação proeminente (osso saltado na lateral interna do pé, abaixo do dedão).
            </p>

            {customImages?.firstMetatarsal ? (
              <div className="bg-slate-950/90 rounded-xl border border-slate-800/80 p-3 mb-4 flex items-center justify-center overflow-hidden max-h-64 shadow-inner">
                <img 
                  src={customImages.firstMetatarsal} 
                  alt="Como Medir o 1º Metatarso" 
                  className="max-h-60 w-auto object-contain rounded-lg select-none" 
                  referrerPolicy="no-referrer"
                />
              </div>
            ) : (
              <svg viewBox="0 0 200 110" className="w-full bg-slate-950/90 rounded-xl border border-slate-800/80 p-2 mb-4">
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
                    <text x="43" y="28" className="text-[6.5px] font-mono font-bold fill-red-400" textAnchor="start">Medida</text>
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
                    <text x="17.5" y="15" className="text-[6.5px] font-mono font-bold fill-red-400" textAnchor="middle">Distância</text>
                  </g>
                </g>
              </svg>
            )}

            {/* Tips and reminders */}
            <div className="space-y-1.5 border-t border-slate-800/80 pt-2.5">
              <div className="flex gap-1.5 items-start text-[10px] text-slate-400">
                <span className="text-emerald-400 font-bold shrink-0">👣</span>
                <span>Fique de pé com o peso igualmente distribuído em ambos os pés.</span>
              </div>
              <div className="flex gap-1.5 items-start text-[10px] text-slate-400">
                <span className="text-emerald-400 font-bold shrink-0">📏</span>
                <span>Posicione o calcanhar na parede e use uma régua ou fita métrica rígida.</span>
              </div>
              <div className="flex gap-1.5 items-start text-[10px] text-slate-400">
                <span className="text-emerald-400 font-bold shrink-0">💡</span>
                <span>Não curve a régua. Meça sempre em linha reta (projeção linear).</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowMetatarsalHelp(false)}
                className="py-1.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
