/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle, 
  HelpCircle, 
  Bike, 
  Users, 
  Ruler, 
  Activity, 
  FileText, 
  Sparkles, 
  ChevronRight, 
  ChevronDown, 
  Camera, 
  Wrench, 
  AlertCircle, 
  Gauge,
  TrendingUp,
  Award,
  Check,
  Search,
  Play,
  Pause,
  Square,
  RotateCcw,
  Sliders,
  CheckSquare,
  ShieldCheck,
  Info,
  Volume2,
  VolumeX,
  Download
} from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export default function UserManual() {
  const [activeTab, setActiveTab] = useState<'flow' | 'simulator' | 'beforeafter' | 'angles' | 'faq' | 'download'>('simulator');
  const [expandedStep, setExpandedStep] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<string>('todos');

  // SIMULATOR STATE
  const [simStep, setSimStep] = useState<number>(0);
  const [simKneeAngle, setSimKneeAngle] = useState<number>(128); // step 3-4 initial
  const [simSaddleHeight, setSimSaddleHeight] = useState<number>(71); // step 3-4 initial
  const [simHasAppliedChanges, setSimHasAppliedChanges] = useState<boolean>(false);
  const [simAnatomyInseam, setSimAnatomyInseam] = useState<number>(83);
  const [simPainPoints, setSimPainPoints] = useState<string[]>(['Dor lombar cronica', 'Dor no joelho direito']);
  const [newPainPoint, setNewPainPoint] = useState<string>('');

  // VOICE NARRATION STATE & ENGINE
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [isPlayingVoice, setIsPlayingVoice] = useState<boolean>(false);
  const [isVoicePaused, setIsVoicePaused] = useState<boolean>(false);

  const narrations = [
    "Olá! Bem-vindo ao simulador Sportix. Na primeira etapa, nós cadastramos o atleta Tiago Silva e registramos suas queixas de dor lombar e desconforto no joelho direito durante a pedalada.",
    "Na segunda etapa, realizamos a antropometria, medindo a altura total do ciclista e principalmente a altura do cavalo, que é de oitenta e três centímetros. Esses dados são fundamentais para os cálculos da nossa inteligência artificial.",
    "Na terceira etapa, registramos as medidas originais de partida da bicicleta. Aqui vemos que o selim chegou ajustado em apenas setenta e um centímetros, o que é muito baixo e causa sobrecarga mecânica excessiva.",
    "Na quarta etapa, realizamos a captura lateral em movimento. Note como a goniometria detecta um ângulo de joelho muito fechado, de apenas cento e vinte e oito graus. Você pode arrastar o controle à esquerda para ver os graus mudando.",
    "Na quinta etapa, a inteligência artificial processa todos os dados coletados e sugere as correções exatas, como elevar o selim em trinta e dois milímetros e reduzir o avanço da mesa para noventa milímetros.",
    "E finalmente, na sexta etapa, aplicamos os ajustes físicos. Com o selim regulado na altura ótima de setenta e quatro vírgula dois centímetros, o ângulo do joelho chega a perfeitos cento e quarenta e dois graus e a inclinação do tronco a quarenta e cinco graus. O ciclista agora pedala sem dor, com conforto e máxima eficiência!"
  ];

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

  // Stop speech when step/tab changes (no auto-start)
  useEffect(() => {
    stopSpeech();
  }, [simStep, activeTab]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Handle auto-progress animations for the goniometry/simulation step
  useEffect(() => {
    if (simStep === 5 && !simHasAppliedChanges) {
      // Auto-increase saddle height and open knee angle with delay to simulate mechanical adjustment
      const timer = setTimeout(() => {
        setSimSaddleHeight(74.2);
        setSimKneeAngle(142);
        setSimHasAppliedChanges(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [simStep, simHasAppliedChanges]);

  const handleResetSimulator = () => {
    setSimStep(0);
    setSimKneeAngle(128);
    setSimSaddleHeight(71);
    setSimHasAppliedChanges(false);
    setSimPainPoints(['Dor lombar cronica', 'Dor no joelho direito']);
  };

  const handleAddPainPoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPainPoint.trim() && !simPainPoints.includes(newPainPoint.trim())) {
      setSimPainPoints([...simPainPoints, newPainPoint.trim()]);
      setNewPainPoint('');
    }
  };

  // STEP BY STEP FLOW DATA
  const steps = [
    {
      title: "1. Cadastro do Ciclista e Anamnese",
      subtitle: "Conhecer o perfil, objetivos e queixas do atleta",
      icon: Users,
      color: "text-blue-400 bg-blue-500/10 border-blue-550/20",
      description: "Tudo começa entendendo quem é o ciclista. Registre o histórico de dores, modalidade (speed, MTB, urbano), quilometragem semanal e metas. Isso direcionará toda a análise biomecânica.",
      tips: [
        "Identifique lesões prévias (joelhos, lombar, cervical).",
        "Pergunte sobre dores ou formigamento durante pedais longos.",
        "Meça a distância dos ísquios para a escolha correta do selim (no Banco de Clientes)."
      ],
      linkTo: "clients",
      beforeLabel: "Ciclista sente dores desconhecidas e não sabe a causa de seu desconforto."
    },
    {
      title: "2. Medidas Antropométricas",
      subtitle: "Tirar as dimensões corporais do ciclista",
      icon: Ruler,
      color: "text-amber-400 bg-amber-500/10 border-amber-550/20",
      description: "Meça as dimensões corporais fundamentais usando uma fita métrica ou trena biomecânica. Estes dados são usados pelos algoritmos para calcular a geometria básica ideal.",
      tips: [
        "Altura total, Altura do Cavalo (Inseam) - a medida mais crítica de todas!",
        "Comprimento do tronco (Torso) e comprimento do braço (Arm).",
        "Largura dos ombros (ombro a ombro) para determinar a largura do guidão ideal."
      ],
      linkTo: "fit-session",
      beforeLabel: "Bicicleta ajustada de forma puramente intuitiva ou estética."
    },
    {
      title: "3. Registro do Estado Inicial (O 'ANTES')",
      subtitle: "Salvar a configuração de partida da bicicleta",
      icon: Camera,
      color: "text-red-400 bg-red-500/10 border-red-550/20",
      description: "Antes de mexer em qualquer parafuso, registre as medidas exatas de como a bicicleta chegou ao laboratório. Isso é fundamental para a comparação de 'Antes e Depois'.",
      tips: [
        "Meça a altura atual do selim (do centro do movimento central ao topo do selim).",
        "Meça o recuo do selim em relação ao movimento central.",
        "Registre o comprimento da mesa (avanço) e altura do guidão em relação ao selim."
      ],
      linkTo: "fit-session",
      beforeLabel: "A bike está desajustada, com grande risco de lesão e baixa transferência de potência."
    },
    {
      title: "4. Análise de Goniometria e Captura Lateral",
      subtitle: "Medir os ângulos biomecânicos em movimento",
      icon: Activity,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-550/20",
      description: "Coloque a bicicleta em um rolo de treino estável. Peça para o ciclista pedalar em ritmo moderado. Use o assistente visual ou uma câmera de smartphone para capturar a imagem lateral perfeita no ponto morto inferior (PMI) da pedalada.",
      tips: [
        "Capture a foto lateral quando o pedal estiver a 6 horas (ponto mais baixo).",
        "Marque com precisão as articulações chave: Cabeça, Ombro, Cotovelo, Quadril, Joelho, Tornozelo e Pé.",
        "Monitore o ângulo de extensão do joelho (Ideal: 140° a 145°) e inclinação do tronco (40° a 50°)."
      ],
      linkTo: "fit-session",
      beforeLabel: "Dificuldade de avaliar visualmente se os ângulos de flexão muscular estão adequados."
    },
    {
      title: "5. Diagnóstico de IA e Ajustes Físicos",
      subtitle: "Aplicar as modificações mecânicas sugeridas",
      icon: Sparkles,
      color: "text-violet-400 bg-violet-500/10 border-violet-550/20",
      description: "Use o 'IA Diagnóstico' para processar os ângulos capturados e as medidas do ciclista. O sistema cruzará os dados e listará as correções recomendadas (como subir/baixar selim, trocar mesa, afastar trilhos).",
      tips: [
        "Siga a prioridade das recomendações (modifique o selim antes de ajustar o cockpit).",
        "Utilize ferramentas de precisão (torquímetro) para apertar os componentes de carbono.",
        "Faça ajustes graduais (não mude mais do que 10-15mm de uma única vez para evitar choque muscular)."
      ],
      linkTo: "ai-advisor",
      beforeLabel: "Incerteza sobre qual componente ajustar ou se o ajuste causará novas dores."
    },
    {
      title: "6. Registro do Estado Ajustado (O 'DEPOIS')",
      subtitle: "Validar e documentar a evolução biomecânica",
      icon: Wrench,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-550/20",
      description: "Após aplicar as alterações na bicicleta, faça uma nova seção de teste. Peça para o ciclista rodar alguns minutos para se acostumar. Registre o novo estado físico da bike (targetBikeState) e confira os novos ângulos.",
      tips: [
        "Confirme se as dores ou tensões imediatas diminuíram.",
        "Assegure-se de que o joelho está trabalhando no alinhamento planar correto (goniometria verde).",
        "Salve a sessão para registrar formalmente o estado 'Depois' no banco de dados."
      ],
      linkTo: "fit-session",
      beforeLabel: "Bike totalmente otimizada para a anatomia do ciclista, gerando conforto e rendimento máximo!"
    }
  ];

  // ANGLES DETAILED GUIDE
  const anglesGuide = [
    {
      name: "Ângulo de Extensão do Joelho",
      range: "140° a 145°",
      importance: "O ajuste mais importante do Bike Fit!",
      description: "Medido no Ponto Morto Inferior (PMI) com o pedal posicionado exatamente às 6 horas. Um joelho muito estendido (ângulo maior que 148°) sobrecarrega o tendão patelar e a fossa poplítea. Um joelho muito flexionado (ângulo menor que 135°) causa compressão excessiva da patela contra o fêmur, gerando dores severas na parte frontal do joelho.",
      corrections: {
        low: "Se o ângulo estiver abaixo de 138°: Suba o selim gradualmente.",
        high: "Se o ângulo estiver acima de 146°: Baixe o selim imediatamente."
      }
    },
    {
      name: "Ângulo de Flexão do Cotovelo",
      range: "15° a 25°",
      importance: "Amortecimento de vibrações e fadiga nos ombros.",
      description: "Medido quando o ciclista está com as mãos apoiadas nos manetes (trocadores) ou no guidão. Braços totalmente estendidos (bloqueados) transmitem todo o impacto do solo diretamente para a cervical e ombros, além de sobrecarregar os punhos. Cotovelos levemente flexionados agem como suspensões naturais.",
      corrections: {
        low: "Se os braços estão esticados demais: Reduza o comprimento da mesa (avanço) ou mude o recuo do selim.",
        high: "Se estão dobrados demais: Aumente o avanço da mesa ou use um guidão com maior alcance (reach)."
      }
    },
    {
      name: "Inclinação do Tronco (Trunk Incline)",
      range: "40° a 50° (Speed) / 50° a 65° (MTB)",
      importance: "Distribuição de peso e aerodinâmica.",
      description: "Este ângulo determina a agressividade da postura. Um tronco muito baixo (aerodinâmico) exige grande flexibilidade lombar e muscular e pode causar dores no pescoço. Um tronco muito erguido joga todo o peso do ciclista sobre o selim, causando dores nos glúteos e região perineal.",
      corrections: {
        low: "Se o tronco está baixo demais (dor cervical/lombar): Suba a altura do guidão adicionando espaçadores sob a mesa ou use uma mesa com inclinação positiva.",
        high: "Se está alto demais (sem aerodinâmica): Remova espaçadores ou inverta a mesa para ângulo negativo."
      }
    },
    {
      name: "Ângulo do Quadril (Hip Flexion)",
      range: "55° a 65°",
      importance: "Eficiência de recrutamento dos glúteos e respiração desimpedida.",
      description: "Medido no Ponto Morto Superior (PMS), quando o pedal está às 12 horas. Se o ângulo do quadril for muito fechado (menor que 50°), a coxa esmaga o abdômen no topo da pedalada, limitando a capacidade respiratória e forçando a lombar a se curvar para compensar.",
      corrections: {
        low: "Se o quadril fecha muito no topo: Use braços de pedivela mais curtos (crank length) ou suba ligeiramente o guidão.",
        high: "Se está aberto demais: Selim pode estar excessivamente alto ou recuado."
      }
    }
  ];

  // FAQ DATABASE
  const faqs: FAQItem[] = [
    {
      question: "O ciclista reclama de dormência nas mãos. O que ajustar?",
      answer: "A dormência nas mãos geralmente é causada por excesso de peso jogado no guidão ou pressão sobre o nervo ulnar. Experimente subir o guidão (colocando espaçadores), encurtar o avanço da mesa, ou rotacionar levemente o guidão para cima. Verifique também se o selim não está inclinado para baixo, o que faz o corpo deslizar para a frente, forçando as mãos.",
      category: "dores"
    },
    {
      question: "Dores severas na parte frontal do joelho (Patela). Como corrigir?",
      answer: "Geralmente é sintoma de selim muito baixo ou muito avançado. Meça o ângulo do joelho no Ponto Morto Inferior (deve estar entre 140° e 145°). Se estiver abaixo de 138°, suba o selim de 5 em 5 milímetros. Verifique o alinhamento do joelho com o eixo do pedal no ponto morto horizontal (teste do prumo).",
      category: "joelho"
    },
    {
      question: "Dores na panturrilha ou atrás do joelho. O que pode ser?",
      answer: "Dores na parte de trás do joelho (tendão do jarrete) ou queimação excessiva na panturrilha costumam indicar selim excessivamente alto. Quando o selim está muito alto, o ciclista precisa 'apontar o pé' (extensão plantar) para alcançar o pedal no ponto mais baixo, estirando demais a musculatura posterior.",
      category: "joelho"
    },
    {
      question: "Como fazer a comparação exata de Antes e Depois no app?",
      answer: "1. No início da sessão, preencha o formulário 'Original Bike State' na aba de Bike Fit.\n2. Tire uma foto lateral com o ciclista na bike original.\n3. Faça os ajustes recomendados pela IA.\n4. Realize um novo teste físico e preencha as medidas finais em 'Target Bike State'.\n5. Salve a sessão. O laudo PDF exibirá automaticamente a tabela comparativa perfeita de ANTES vs DEPOIS lado a lado, fornecendo prova visual incontestável do seu serviço profissional.",
      category: "sistema"
    },
    {
      question: "O que é o recuo do selim (Saddle Setback) e como medir?",
      answer: "É a distância horizontal entre a ponta do selim e o centro do movimento central da bicicleta. Coloque a bike nivelada e use um prumo descendo da ponta do selim: meça a distância horizontal do fio do prumo até o centro do eixo do pedivela. O recuo afeta a distribuição de peso e a dinâmica de força dos quadríceps.",
      category: "ajustes"
    },
    {
      question: "A IA recomendou encurtar a mesa (stem), mas não tenho outra peça. O que fazer?",
      answer: "Se você não tem uma mesa mais curta disponível imediatamente para teste, você pode: 1. Rotacionar levemente o guidão para trás (trazendo os manetes mais perto); 2. Deslocar o selim ligeiramente para a frente nos trilhos (com cuidado para não desalinhar o joelho do pedal); 3. Inverter a inclinação da mesa atual para cima (ângulo positivo), o que reduz o alcance efetivo (reach) e eleva a frente da bicicleta.",
      category: "ajustes"
    },
    {
      question: "Qual o tamanho de guidão ideal de acordo com a anatomia?",
      answer: "A largura do guidão (handlebar width) deve equivaler exatamente à distância entre os processos acromiais (ossos proeminentes dos ombros) do ciclista. Guidões largos demais causam dores entre as escápulas e dão sensação de lerdo controle. Guidões estreitos demais fecham a caixa torácica, dificultando a respiração profunda.",
      category: "ajustes"
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedFaqCategory === 'todos' || faq.category === selectedFaqCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in" id="user-manual-root">
      {/* Dynamic Jumbotron Header */}
      <div className="p-8 bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-950 rounded-3xl border border-cyan-500/15 relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-64 h-64 bg-violet-600/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-3xl relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold bg-cyan-400/15 text-cyan-400 border border-cyan-400/25 mb-4 uppercase tracking-widest">
            <BookOpen className="w-3.5 h-3.5" /> Central de Conhecimento
          </span>
          <h2 className="text-2.5xl font-black text-white tracking-tight">Manual & Simulador Interativo de Bike Fit</h2>
          <p className="text-xs text-slate-350 mt-2 leading-relaxed font-medium">
            Entenda o funcionamento de ponta a ponta do Sportix. Utilize o <strong>Simulador Biomecânico Interativo</strong> para simular um atendimento completo e entender perfeitamente o fluxo de <strong>Antes e Depois</strong> que resolve dores e otimiza a performance.
          </p>
        </div>

        {/* Action Tabs Menu */}
        <div className="flex flex-wrap gap-2 mt-8 border-t border-slate-800/60 pt-6">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'simulator' ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/10' : 'bg-slate-900 text-slate-300 hover:bg-slate-850'}`}
          >
            <Play className="w-4 h-4 text-slate-950 fill-slate-950" /> Simulador Biomecânico (Animação)
          </button>
          <button
            onClick={() => setActiveTab('flow')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'flow' ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/10' : 'bg-slate-900 text-slate-300 hover:bg-slate-850'}`}
          >
            <Activity className="w-4 h-4" /> Fluxo de Trabalho (Passo a Passo)
          </button>
          <button
            onClick={() => setActiveTab('beforeafter')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'beforeafter' ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/10' : 'bg-slate-900 text-slate-300 hover:bg-slate-850'}`}
          >
            <Gauge className="w-4 h-4" /> Comparativo Antes vs Depois
          </button>
          <button
            onClick={() => setActiveTab('angles')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'angles' ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/10' : 'bg-slate-900 text-slate-300 hover:bg-slate-850'}`}
          >
            <Ruler className="w-4 h-4" /> Ângulos & Ajustes Ideais
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'faq' ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/10' : 'bg-slate-900 text-slate-300 hover:bg-slate-850'}`}
          >
            <HelpCircle className="w-4 h-4" /> Guia de Dores & FAQ
          </button>
          <button
            onClick={() => setActiveTab('download')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${activeTab === 'download' ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/10' : 'bg-slate-900 text-slate-300 hover:bg-slate-850'}`}
          >
            <Download className="w-4 h-4" /> Baixar Código (.ZIP)
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'simulator' && (
        <div className="space-y-6">
          {/* Header Description of simulator */}
          <div className="p-4 bg-slate-900/20 border border-slate-850 rounded-2xl flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                Demonstração de Uso Interativa
              </h3>
              <p className="text-[11px] text-slate-400">
                Acompanhe e interaja com esta simulação de um Bike Fit completo passo a passo. Modifique os valores para ver como o sistema funciona em tempo real!
              </p>
            </div>
            <button
              onClick={handleResetSimulator}
              className="px-3.5 py-2 rounded-xl bg-slate-900 text-slate-300 border border-slate-800 text-xs font-bold hover:bg-slate-850 transition flex items-center gap-2 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reiniciar Simulação
            </button>
          </div>

          {/* SIMULATOR CORE CONTAINER */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left Side: Simulation Device/Form Control */}
            <div className="lg:col-span-4 bg-slate-950/80 border border-slate-850 rounded-2.5xl p-5 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-cyan-400/30">
                <div 
                  className="h-full bg-cyan-400 transition-all duration-300"
                  style={{ width: `${((simStep + 1) / 6) * 100}%` }}
                ></div>
              </div>

              {/* Step info header */}
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between items-center text-[10px] font-mono font-extrabold text-cyan-400">
                  <span>SESSÃO DE SIMULAÇÃO</span>
                  <span>ETAPA {simStep + 1} DE 6</span>
                </div>
                <h3 className="text-base font-black text-white">
                  {simStep === 0 && "1. Perfil & Queixas"}
                  {simStep === 1 && "2. Dados Antropométricos"}
                  {simStep === 2 && "3. Medidas do ANTES"}
                  {simStep === 3 && "4. Captura Lateral de Ângulos"}
                  {simStep === 4 && "5. Processamento IA"}
                  {simStep === 5 && "6. Medidas do DEPOIS (Sucesso)"}
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                  {simStep === 0 && "Inicie cadastrando o ciclista, seus objetivos e quais dores o trouxeram até aqui."}
                  {simStep === 1 && "Com auxílio da trena, insira as dimensões do corpo para que a IA faça as sugestões estruturais básicas."}
                  {simStep === 2 && "Preencha as dimensões originais da bike de partida (Original Bike State) para fins comparativos."}
                  {simStep === 3 && "Em movimento de pedalada, meça os ângulos do ciclista. Mova os marcadores laterais no simulador!"}
                  {simStep === 4 && "Veja a inteligência artificial calcular e recomendar as correções exatas para cada dor relatada."}
                  {simStep === 5 && "Faça os ajustes físicos mecânicos na bike do ciclista e registre o resultado final (Target Bike State) com orgulho!"}
                </p>
              </div>

               {/* Premium Voice Audio Narration Bar */}
              <div className="mt-4 p-3 bg-slate-900/30 border border-slate-850/50 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const nextState = !voiceEnabled;
                      setVoiceEnabled(nextState);
                      if (!nextState) {
                        stopSpeech();
                      }
                    }}
                    className={`p-2 rounded-lg cursor-pointer transition flex items-center justify-center ${voiceEnabled ? 'bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20' : 'bg-slate-900 text-slate-500 hover:bg-slate-850'}`}
                    title={voiceEnabled ? "Desativar áudio explicativo" : "Ativar áudio explicativo"}
                    id="toggle-narration-btn"
                  >
                    {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                  <div className="text-[10px] leading-tight font-medium">
                    <span className="text-slate-200 block font-bold">Narração por Voz (IA)</span>
                    <span className="text-slate-400 block">
                      {isPlayingVoice ? (
                        isVoicePaused ? (
                          <span className="text-amber-400 flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                            Narração Pausada
                          </span>
                        ) : (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            Reproduzindo Etapa {simStep + 1}...
                          </span>
                        )
                      ) : (
                        voiceEnabled ? "Inativo — Clique em Play para ouvir" : "Áudio mutado"
                      )}
                    </span>
                  </div>
                </div>

                {/* Player controls */}
                <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end shrink-0">
                  {voiceEnabled ? (
                    <div className="flex items-center bg-slate-950 border border-slate-800 p-0.5 rounded-lg gap-1 w-full sm:w-auto justify-center">
                      {/* Play / Resume button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (isPlayingVoice && isVoicePaused) {
                            resumeSpeech();
                          } else {
                            speakText(narrations[simStep]);
                          }
                        }}
                        className={`px-2 py-1 text-[9px] font-black rounded cursor-pointer transition flex items-center gap-1 ${(!isPlayingVoice || isVoicePaused) ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-600' : 'bg-slate-900 text-slate-400 hover:bg-slate-850'}`}
                        title={isVoicePaused ? "Retomar" : "Iniciar"}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        {isVoicePaused ? "Retomar" : "Play"}
                      </button>

                      {/* Pause button */}
                      <button
                        type="button"
                        onClick={pauseSpeech}
                        disabled={!isPlayingVoice || isVoicePaused}
                        className={`px-2 py-1 text-[9px] font-black rounded transition flex items-center gap-1 ${isPlayingVoice && !isVoicePaused ? 'bg-slate-800 text-slate-300 hover:bg-slate-750 cursor-pointer' : 'opacity-30 cursor-not-allowed text-slate-500'}`}
                        title="Pausar"
                      >
                        <Pause className="w-3 h-3 fill-current" />
                        Pausar
                      </button>

                      {/* Stop button */}
                      <button
                        type="button"
                        onClick={stopSpeech}
                        disabled={!isPlayingVoice}
                        className={`px-2 py-1 text-[9px] font-black rounded transition flex items-center gap-1 ${isPlayingVoice ? 'bg-slate-900 text-slate-400 hover:text-red-400 hover:bg-red-950/30 cursor-pointer' : 'opacity-30 cursor-not-allowed text-slate-500'}`}
                        title="Parar"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        Parar
                      </button>
                    </div>
                  ) : (
                    <span className="text-[9px] text-slate-500 italic">Ative o áudio para ouvir</span>
                  )}
                </div>
              </div>

              {/* Middle Component - Active Interactive Form mockup */}
              <div className="my-6 p-4 bg-slate-900/50 border border-slate-850/60 rounded-xl space-y-4 animate-fade-in">
                {simStep === 0 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block font-mono">Formulário de Anamnese:</span>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Nome do Atleta</label>
                      <input 
                        type="text" 
                        readOnly 
                        value="Tiago Silva (Simulado)" 
                        className="w-full bg-slate-950 border border-slate-850 text-xs px-2.5 py-1.5 rounded-lg text-slate-300 font-bold focus:outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Dores Relatadas</label>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {simPainPoints.map((pain, idx) => (
                          <span key={idx} className="bg-red-500/10 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-md border border-red-500/20 flex items-center gap-1">
                            {pain}
                            <button 
                              onClick={() => setSimPainPoints(simPainPoints.filter(p => p !== pain))}
                              className="hover:text-white ml-0.5"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                      <form onSubmit={handleAddPainPoint} className="flex gap-1.5">
                        <input 
                          type="text" 
                          placeholder="Ex: Dor no pescoço..."
                          value={newPainPoint}
                          onChange={(e) => setNewPainPoint(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 text-xs px-2 py-1 rounded-md text-slate-300 placeholder-slate-600 focus:outline-none" 
                        />
                        <button type="submit" className="px-2.5 py-1 bg-cyan-400 hover:bg-cyan-500 text-slate-950 text-[10.5px] font-black rounded-md cursor-pointer transition">
                          + Adicionar
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {simStep === 1 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block font-mono">Biometria Corporal (cm):</span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Cavalo (Inseam)</label>
                        <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-lg">
                          <input 
                            type="number" 
                            value={simAnatomyInseam}
                            onChange={(e) => setSimAnatomyInseam(Number(e.target.value))}
                            className="w-full bg-transparent text-xs text-slate-300 font-bold font-mono focus:outline-none" 
                          />
                          <span className="text-[10px] text-slate-500">cm</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block mb-1">TRONCO (TORSO)</label>
                        <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-lg">
                          <input type="text" readOnly value="62" className="w-full bg-transparent text-xs text-slate-300 font-bold font-mono focus:outline-none" />
                          <span className="text-[10px] text-slate-500">cm</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block mb-1">BRAÇO (ARM)</label>
                        <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-lg">
                          <input type="text" readOnly value="68" className="w-full bg-transparent text-xs text-slate-300 font-bold font-mono focus:outline-none" />
                          <span className="text-[10px] text-slate-500">cm</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block mb-1">ALTURA TOTAL</label>
                        <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-lg">
                          <input type="text" readOnly value="178" className="w-full bg-transparent text-xs text-slate-300 font-bold font-mono focus:outline-none" />
                          <span className="text-[10px] text-slate-500">cm</span>
                        </div>
                      </div>
                    </div>
                    <div className="bg-cyan-500/5 p-2 rounded-lg border border-cyan-500/10 text-[10.5px] text-cyan-400">
                      <strong>Dica:</strong> O Cavalo de {simAnatomyInseam}cm será usado para prever a altura ideal do selim de ~{(simAnatomyInseam * 0.883).toFixed(1)}cm pelo método Lemond!
                    </div>
                  </div>
                )}

                {simStep === 2 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block font-mono">Original Bike State (ANTES):</span>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Altura do Selim (Original)</span>
                        <span className="font-bold text-red-400 font-mono">{simSaddleHeight} cm</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Comprimento da Mesa</span>
                        <span className="font-bold text-slate-300 font-mono">110 mm</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Recuo do Selim</span>
                        <span className="font-bold text-slate-300 font-mono">4.5 cm</span>
                      </div>
                    </div>

                    <div className="bg-red-500/5 p-2 rounded-lg border border-red-500/10 text-[10.5px] text-red-400 flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>O selim está ajustado em 71cm. Isso é muito baixo para o cavalo do ciclista!</span>
                    </div>
                  </div>
                )}

                {simStep === 3 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block font-mono">Controle do Goniômetro Virtual:</span>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-300 font-medium">Arrastar Altura do Selim (Simular):</span>
                          <span className="font-bold font-mono text-cyan-400">{simSaddleHeight} cm</span>
                        </div>
                        <input 
                          type="range" 
                          min="68" 
                          max="76" 
                          step="0.5" 
                          value={simSaddleHeight} 
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setSimSaddleHeight(val);
                            // Simula o ângulo abrindo ou fechando proporcionalmente
                            // Se selim sobe de 71 para 74, o joelho abre de 128 para 142
                            const baseAngle = 128 + (val - 71) * 4.3;
                            setSimKneeAngle(Math.round(baseAngle));
                          }}
                          className="w-full accent-cyan-400 cursor-pointer" 
                        />
                      </div>

                      <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl flex justify-between items-center">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block uppercase">Ângulo do Joelho</span>
                          <span className={`text-base font-black font-mono ${simKneeAngle >= 140 && simKneeAngle <= 145 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {simKneeAngle}°
                          </span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase font-mono ${simKneeAngle >= 140 && simKneeAngle <= 145 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                          {simKneeAngle >= 140 && simKneeAngle <= 145 ? 'Ideal (Verde)' : 'Fora da Caixa'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {simStep === 4 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block font-mono">IA Diagnóstico Gerado:</span>
                    
                    <div className="p-3 bg-cyan-950/20 border border-cyan-500/20 rounded-xl space-y-2 text-xs leading-relaxed">
                      <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                        <Sparkles className="w-4 h-4 animate-spin-slow" />
                        <span>Recomendações Clínicas:</span>
                      </div>
                      <ul className="space-y-2 text-[11px] text-slate-300 font-medium">
                        <li className="flex gap-1.5 items-start">
                          <span className="text-cyan-400">✦</span>
                          <span><strong>Subir o Selim:</strong> Eleve em <strong>3.2 cm</strong> (+32mm) para alcançar a extensão de joelho ótima de 142°.</span>
                        </li>
                        <li className="flex gap-1.5 items-start">
                          <span className="text-cyan-400">✦</span>
                          <span><strong>Recuo do Selim:</strong> Desloque os trilhos do selim para trás em <strong>0.5 cm</strong>.</span>
                        </li>
                        <li className="flex gap-1.5 items-start">
                          <span className="text-cyan-400">✦</span>
                          <span><strong>Cockpit:</strong> Encurte o avanço de mesa para <strong>90mm</strong> para aliviar a tensão na cervical/lombar.</span>
                        </li>
                      </ul>
                    </div>

                    {!simHasAppliedChanges ? (
                      <button 
                        onClick={() => {
                          setSimSaddleHeight(74.2);
                          setSimKneeAngle(142);
                          setSimHasAppliedChanges(true);
                        }}
                        className="w-full py-2.5 bg-gradient-to-r from-cyan-400 to-violet-500 hover:from-cyan-500 hover:to-violet-600 text-slate-950 font-black text-xs rounded-xl transition cursor-pointer shadow-lg shadow-cyan-400/10 flex items-center justify-center gap-2"
                      >
                        <Wrench className="w-4 h-4" /> Aplicar Ajustes Mecânicos
                      </button>
                    ) : (
                      <div className="p-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-center text-[10.5px] font-bold flex items-center justify-center gap-1.5">
                        <Check className="w-4 h-4" /> Ajustes aplicados na bike com sucesso!
                      </div>
                    )}
                  </div>
                )}

                {simStep === 5 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block font-mono">Target Bike State (DEPOIS):</span>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                        <span className="text-slate-500 text-[9px] block uppercase font-mono">Altura Selim (Final)</span>
                        <span className="font-extrabold text-emerald-400 font-mono text-sm">74.2 cm</span>
                        <span className="text-[9px] text-slate-450 block font-medium">Antes: 71.0cm (+3.2cm)</span>
                      </div>
                      <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                        <span className="text-slate-500 text-[9px] block uppercase font-mono">Mesa (Final)</span>
                        <span className="font-extrabold text-emerald-400 font-mono text-sm">90 mm</span>
                        <span className="text-[9px] text-slate-450 block font-medium">Antes: 110mm (-20mm)</span>
                      </div>
                    </div>

                    <div className="p-3 bg-emerald-950/20 border border-emerald-500/15 rounded-xl space-y-1">
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" /> Alívio das Dores!
                      </span>
                      <p className="text-[10.5px] text-slate-350 leading-relaxed font-medium">
                        Com os ângulos de Joelho em <strong>142°</strong> e inclinação do tronco corrigida, as dores musculares sumiram e o rendimento aumentou!
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Footer */}
              <div className="flex gap-2.5 border-t border-slate-900 pt-4">
                <button
                  disabled={simStep === 0}
                  onClick={() => setSimStep(Math.max(0, simStep - 1))}
                  className="px-3 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 flex items-center gap-1 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Voltar
                </button>
                
                {simStep < 5 ? (
                  <button
                    onClick={() => setSimStep(simStep + 1)}
                    className="flex-1 py-2 bg-cyan-400 hover:bg-cyan-500 text-slate-950 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    Avançar <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={handleResetSimulator}
                    className="flex-1 py-2 bg-slate-100 hover:bg-white text-slate-950 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reiniciar Tour
                  </button>
                )}
              </div>
            </div>

            {/* Right Side: Visual Graphical Simulation Canvas */}
            <div className="lg:col-span-8 bg-slate-900/40 border border-slate-850 rounded-2.5xl p-6 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-4 right-4 text-[10px] font-bold font-mono text-slate-550 flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1 rounded-md border border-slate-850">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                SIMULADOR ATIVO
              </div>

              {/* Simulation Stage Title */}
              <div>
                <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest font-mono">TELA DO BIOMECÂNICO (FEEDBACK VISUAL)</h4>
                <p className="text-[11px] text-slate-450 mt-1">Exibição conceitual dos marcadores biomecânicos correspondentes a cada etapa:</p>
              </div>

              {/* Central stage area representing rider anatomy / goniometer visually */}
              <div className="my-8 flex justify-center items-center min-h-[280px] relative">
                {/* STEP 0: ANAMNESE VISUAL */}
                {simStep === 0 && (
                  <div className="space-y-4 text-center max-w-sm animate-fade-in">
                    <div className="w-20 h-20 bg-blue-500/15 border border-blue-500/25 rounded-full flex items-center justify-center mx-auto relative">
                      <Users className="w-10 h-10 text-blue-400" />
                      <span className="absolute bottom-0 right-0 w-5 h-5 bg-blue-500 text-slate-950 rounded-full flex items-center justify-center text-[10px] font-black">?</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Ciclista Tiago Silva</h4>
                      <p className="text-xs text-slate-400 mt-1">Modalidade: Road / Ciclismo de Estrada</p>
                      <p className="text-xs text-slate-400">Meta: Completar Audax 200km sem dores</p>
                    </div>
                    <div className="p-3 bg-red-950/10 border border-red-900/15 rounded-xl space-y-1.5 text-left text-[11px]">
                      <span className="text-red-400 font-bold block uppercase tracking-wider text-[9px] font-mono">Zonas de Desconforto Relatadas:</span>
                      <div className="flex gap-2">
                        <span className="text-red-500">⚡</span>
                        <p className="text-slate-300"><strong>Joelho Direito:</strong> Dor aguda na patela ao forçar em subidas.</p>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-red-500">⚡</span>
                        <p className="text-slate-300"><strong>Cervical & Lombar:</strong> Queimação muscular constante após 40 minutos de pedalada.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 1: ANTROPOMETRIA VISUAL */}
                {simStep === 1 && (
                  <div className="flex flex-col md:flex-row gap-6 items-center max-w-md animate-fade-in w-full">
                    {/* Visual Body Outline */}
                    <div className="w-32 h-56 border border-slate-800 bg-slate-950/40 rounded-2xl relative flex items-center justify-center shrink-0">
                      {/* Represent a simplified human shape with lines */}
                      <div className="absolute top-4 w-8 h-8 rounded-full bg-amber-400/20 border border-amber-400/40"></div> {/* Head */}
                      <div className="absolute top-12 w-14 h-24 bg-amber-400/5 border-l border-r border-amber-400/20 rounded-lg"></div> {/* Torso */}
                      <div className="absolute top-36 w-10 h-16 border-l border-r border-amber-400/40"></div> {/* Legs */}
                      
                      {/* Measuring lines */}
                      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-full h-24 border-r border-dashed border-amber-400/40 flex items-center justify-end pr-2">
                        <span className="text-[9px] font-mono font-bold text-amber-400 bg-slate-950 px-1 py-0.5 rounded">Tronco: 62cm</span>
                      </div>
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-8 h-32 border-l border-dashed border-amber-400 flex items-end pl-2">
                        <span className="text-[9px] font-mono font-bold text-amber-400 bg-slate-950 px-1 py-0.5 rounded whitespace-nowrap">Cavalo (Inseam): {simAnatomyInseam}cm</span>
                      </div>
                    </div>

                    <div className="space-y-3 flex-1 text-xs">
                      <h4 className="font-bold text-white flex items-center gap-1.5">
                        <Ruler className="w-4 h-4 text-amber-400" />
                        Cálculos da Estrutura Corporal
                      </h4>
                      <p className="text-slate-450 text-[11px] leading-relaxed">
                        Ao inserir os dados do corpo, o sistema calcula dinamicamente o quadro ideal e componentes apropriados.
                      </p>
                      
                      <div className="space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-900 font-mono">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-500">Quadro Recomendado:</span>
                          <span className="text-amber-400 font-bold">Tamanho 54 (M)</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-500">Largura Guidão:</span>
                          <span className="text-amber-400 font-bold">42 cm (Ombros)</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-500">Pedivela Recomendado:</span>
                          <span className="text-amber-400 font-bold">172.5 mm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: O ANTES (DESAJUSTADO) */}
                {simStep === 2 && (
                  <div className="space-y-4 max-w-sm text-center animate-fade-in">
                    <div className="w-48 h-32 border border-red-500/20 bg-red-950/5 rounded-2xl mx-auto flex items-center justify-center relative">
                      {/* Simplified bike frame using lines */}
                      <div className="absolute inset-4 border-2 border-slate-800 rounded-full w-10 h-10 left-2 bottom-2"></div> {/* Wheel L */}
                      <div className="absolute inset-4 border-2 border-slate-800 rounded-full w-10 h-10 right-2 bottom-2"></div> {/* Wheel R */}
                      <div className="absolute top-6 left-12 w-20 h-0.5 bg-slate-700 -rotate-12"></div> {/* Top tube */}
                      
                      {/* Low Saddle visualization */}
                      <div className="absolute top-3 left-10 w-0.5 h-12 bg-red-400 origin-bottom rotate-12"></div>
                      <div className="absolute top-2 left-6 w-6 h-2 bg-red-400 rounded-full"></div> {/* Saddle */}
                      
                      {/* Long stem visualization */}
                      <div className="absolute top-6 right-10 w-10 h-0.5 bg-red-400 rotate-12"></div> {/* stem */}
                      <div className="absolute top-4 right-6 w-1 h-4 bg-slate-700"></div> {/* handlebar */}

                      <span className="absolute -top-3 left-4 px-2 py-0.5 bg-red-500 text-slate-950 text-[9px] font-black rounded-md">SELIM BAIXO</span>
                      <span className="absolute -bottom-3 right-4 px-2 py-0.5 bg-red-500 text-slate-950 text-[9px] font-black rounded-md">MESA MUITO LONGA</span>
                    </div>

                    <div className="text-xs space-y-1.5 text-slate-350">
                      <p className="font-semibold text-slate-200">Por que as dores ocorrem aqui?</p>
                      <p className="text-[11px] text-slate-450 leading-relaxed">
                        Como o selim está muito baixo ({simSaddleHeight}cm), o joelho trabalha extremamente flexionado no topo da pedalada, esmagando a patela. A mesa muito longa (110mm) obriga o ciclista a se esticar demais, forçando a cervical e a lombar.
                      </p>
                    </div>
                  </div>
                )}

                {/* STEP 3: ANALISE GONIOMETRIA ATIVA */}
                {simStep === 3 && (
                  <div className="flex flex-col items-center gap-4 w-full max-w-md animate-fade-in">
                    {/* Visual goniometer on human body outline */}
                    <div className="w-full h-52 bg-slate-950 rounded-2xl relative border border-slate-850 flex items-center justify-center overflow-hidden">
                      {/* Grid background */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:16px_16px] opacity-10"></div>
                      
                      {/* Simulated cyclist stick figure on bike */}
                      <svg className="w-64 h-48 text-slate-750" viewBox="0 0 200 150">
                        {/* Wheels */}
                        <circle cx="40" cy="110" r="22" fill="none" stroke="#334155" strokeWidth="2" />
                        <circle cx="160" cy="110" r="22" fill="none" stroke="#334155" strokeWidth="2" />
                        {/* Frame lines */}
                        <line x1="40" y1="110" x2="100" y2="110" stroke="#475569" strokeWidth="2" />
                        <line x1="100" y1="110" x2="135" y2="70" stroke="#475569" strokeWidth="2" />
                        <line x1="135" y1="70" x2="80" y2="70" stroke="#475569" strokeWidth="2" />
                        <line x1="80" y1="70" x2="100" y2="110" stroke="#475569" strokeWidth="2" />
                        {/* Saddle post (height determined by state) */}
                        <line 
                          x1="100" y1="110" 
                          x2="75" y2={70 - (simSaddleHeight - 71) * 3} 
                          stroke={simKneeAngle >= 140 && simKneeAngle <= 145 ? "#10b981" : "#f43f5e"} 
                          strokeWidth="3" 
                        />
                        {/* Saddle */}
                        <path 
                          d={`M ${65} ${66 - (simSaddleHeight - 71) * 3} L ${85} ${68 - (simSaddleHeight - 71) * 3}`} 
                          stroke="#94a3b8" 
                          strokeWidth="4" 
                          strokeLinecap="round" 
                        />

                        {/* CYCLIST BODY STICK FIGURE (ANIMATED BY STATE) */}
                        {/* Hip (near saddle top) */}
                        <circle cx="78" cy={72 - (simSaddleHeight - 71) * 3} r="4" fill="#38bdf8" />
                        {/* Knee - moves lower and forward based on saddle height */}
                        {/* If saddle height is low (71), knee is flexed: Knee X=105, Y=102 */}
                        {/* If saddle height is high (74.2), knee is extended: Knee X=96, Y=112 */}
                        <circle 
                          cx={105 - (simSaddleHeight - 71) * 2.8} 
                          cy={102 + (simSaddleHeight - 71) * 3.1} 
                          r="4.5" 
                          fill="#38bdf8" 
                          className="animate-pulse"
                        />
                        {/* Ankle / Foot at bottom morto inferior (6 o clock) */}
                        <circle cx="102" cy="138" r="3.5" fill="#38bdf8" />
                        
                        {/* Thigh line */}
                        <line 
                          x1="78" y1={72 - (simSaddleHeight - 71) * 3} 
                          x2={105 - (simSaddleHeight - 71) * 2.8} 
                          y2={102 + (simSaddleHeight - 71) * 3.1} 
                          stroke="#38bdf8" 
                          strokeWidth="2.5" 
                        />
                        {/* Shin line */}
                        <line 
                          x1={105 - (simSaddleHeight - 71) * 2.8} 
                          y1={102 + (simSaddleHeight - 71) * 3.1} 
                          x2="102" y2="138" 
                          stroke="#38bdf8" 
                          strokeWidth="2.5" 
                        />

                        {/* Goniometer Angle Text overlay */}
                        <text 
                          x={115 - (simSaddleHeight - 71) * 2.8} 
                          y={106 + (simSaddleHeight - 71) * 3.1} 
                          fill={simKneeAngle >= 140 && simKneeAngle <= 145 ? "#34d399" : "#f87171"} 
                          fontSize="10" 
                          fontFamily="monospace" 
                          fontWeight="bold"
                        >
                          {simKneeAngle}°
                        </text>

                        {/* Overlay arc indicating the measured knee angle */}
                        <path 
                          d="M 92 108 A 12 12 0 0 0 102 118" 
                          fill="none" 
                          stroke={simKneeAngle >= 140 && simKneeAngle <= 145 ? "#34d399" : "#f87171"} 
                          strokeWidth="1.5" 
                        />
                      </svg>
                    </div>
                    
                    <p className="text-[10.5px] text-center text-slate-400 font-medium">
                      O goniômetro digital integrado mede com precisão os graus de extensão articular. Use o controle deslizante à esquerda para subir/descer o selim e veja o ângulo mudar!
                    </p>
                  </div>
                )}

                {/* STEP 4: IA PROCESSANDO COGNITIVAMENTE */}
                {simStep === 4 && (
                  <div className="space-y-4 text-center max-w-sm animate-fade-in">
                    <div className="w-16 h-16 bg-violet-500/10 border border-violet-500/20 rounded-2xl flex items-center justify-center mx-auto relative">
                      <Sparkles className="w-8 h-8 text-violet-400 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Cruzando Anamnese + Biometria + Goniometria</h4>
                      <p className="text-xs text-slate-400 mt-1">O algoritmo do Sportix analisa o padrão de dor (cervical/lombar/joelho) associado ao ângulo de goniometria atual ({simKneeAngle}°).</p>
                    </div>
                    <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-2 text-left text-[11px] font-mono">
                      <div className="flex justify-between items-center text-[10px] text-slate-550 border-b border-slate-900 pb-1.5">
                        <span>ENTRADA DETECTADA</span>
                        <span>DIAGNOSTICO IA</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-400">Joelho a {simKneeAngle}°:</span>
                        <span className="text-slate-300">Subir Canote +32mm</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-400">Dor Cervical/Mesa 110:</span>
                        <span className="text-slate-300">Mesa Curta (90mm)</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: DEPOIS (AJUSTADO & SEGURO) */}
                {simStep === 5 && (
                  <div className="flex flex-col items-center gap-4 w-full max-w-md animate-fade-in">
                    {/* The bike with perfect green angles */}
                    <div className="w-full h-52 bg-slate-950 rounded-2xl relative border border-emerald-500/15 flex items-center justify-center overflow-hidden">
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#064e3b_1px,transparent_1px),linear-gradient(to_bottom,#064e3b_1px,transparent_1px)] bg-[size:16px_16px] opacity-10"></div>
                      
                      <svg className="w-64 h-48" viewBox="0 0 200 150">
                        {/* Wheels */}
                        <circle cx="40" cy="110" r="22" fill="none" stroke="#1e293b" strokeWidth="2" />
                        <circle cx="160" cy="110" r="22" fill="none" stroke="#1e293b" strokeWidth="2" />
                        {/* Frame lines */}
                        <line x1="40" y1="110" x2="100" y2="110" stroke="#334155" strokeWidth="2" />
                        <line x1="100" y1="110" x2="135" y2="70" stroke="#334155" strokeWidth="2" />
                        <line x1="135" y1="70" x2="80" y2="70" stroke="#334155" strokeWidth="2" />
                        <line x1="80" y1="70" x2="100" y2="110" stroke="#334155" strokeWidth="2" />
                        
                        {/* Saddle post adjusted - Higher */}
                        <line x1="100" y1="110" x2="75" y2="60.5" stroke="#10b981" strokeWidth="3" />
                        {/* Saddle */}
                        <path d="M 65 56.5 L 85 58.5" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />

                        {/* CYCLIST BODY PERFECT POSTURE */}
                        {/* Hip */}
                        <circle cx="78" cy="62.5" r="4" fill="#38bdf8" />
                        {/* Knee - optimal extension at 142° */}
                        <circle cx="96" cy="111.5" r="4.5" fill="#10b981" />
                        {/* Ankle */}
                        <circle cx="102" cy="138" r="3.5" fill="#38bdf8" />
                        
                        {/* Thigh */}
                        <line x1="78" y1="62.5" x2="96" y2="111.5" stroke="#38bdf8" strokeWidth="2.5" />
                        {/* Shin */}
                        <line x1="96" y1="111.5" x2="102" y2="138" stroke="#38bdf8" strokeWidth="2.5" />

                        {/* Elbow flexed to 20° */}
                        <circle cx="128" cy="64" r="3.5" fill="#38bdf8" />
                        <circle cx="148" cy="74" r="3.5" fill="#38bdf8" />
                        
                        {/* Arm lines */}
                        <line x1="105" y1="44" x2="128" y2="64" stroke="#38bdf8" strokeWidth="2" />
                        <line x1="128" y1="64" x2="148" y2="74" stroke="#38bdf8" strokeWidth="2" />

                        {/* Shoulder & head */}
                        <circle cx="105" cy="44" r="4" fill="#38bdf8" />
                        <circle cx="108" cy="32" r="5" fill="#38bdf8" />

                        {/* Body back line */}
                        <line x1="78" y1="62.5" x2="105" y2="44" stroke="#38bdf8" strokeWidth="2.5" />

                        {/* Goniometer Arc & Text Emerald */}
                        <text x="105" y="115" fill="#34d399" fontSize="10" fontFamily="monospace" fontWeight="bold">142°</text>
                        <path d="M 90 114 A 12 12 0 0 0 100 122" fill="none" stroke="#34d399" strokeWidth="1.5" />
                      </svg>

                      <div className="absolute bottom-3 left-3 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md text-[9px] font-bold text-emerald-400 font-mono">
                        JOELHO: 142° (ÓTIMO)
                      </div>
                      <div className="absolute bottom-3 right-3 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md text-[9px] font-bold text-emerald-400 font-mono">
                        TRONCO: 45° (CONFORTÁVEL)
                      </div>
                    </div>

                    <div className="text-center space-y-1">
                      <h4 className="text-xs font-bold text-white flex items-center justify-center gap-1.5">
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                        Laudo de Entrega Gerado com Sucesso!
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                        O ciclista sai satisfeito e sem dores imediatas. No PDF emitido, o cliente vê as medidas iniciais do 'Antes' contrastando com os ângulos ótimos do 'Depois' em verde, certificando sua autoridade no fit!
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Tips visual guidelines */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 flex items-start gap-3 text-xs leading-relaxed text-slate-350">
                <Info className="w-4.5 h-4.5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5 font-medium">
                  <span className="text-white font-bold block">Como aplicar este fluxo no seu laboratório:</span>
                  <p className="text-[11.5px]">
                    {simStep === 0 && "Sempre dedique pelo menos 5 minutos conversando sobre o histórico esportivo e dores prévias. O Banco de Clientes do Sportix permite salvar tudo de forma vitalícia."}
                    {simStep === 1 && "Dica de medição: Peça para o ciclista ficar descalço com as costas encostadas na parede, segurando um livro firme no gancho do cavalo para obter a medida real precisa."}
                    {simStep === 2 && "A precisão do 'Antes' evita que você se perca. Caso o cliente queira restaurar as configurações originais depois, você tem todos os dados guardados em segurança."}
                    {simStep === 3 && "Sempre tire a foto de perfil com a câmera na altura do movimento central da bike e de forma paralela. Evite distorções ópticas ou fotos tiradas de cima para baixo."}
                    {simStep === 4 && "Confie nas recomendações da inteligência artificial para nortear o caminho, mas teste os componentes na prática com o ciclista girando suavemente no rolo de treino."}
                    {simStep === 5 && "O 'Depois' é seu maior vendedor! A satisfação do cliente ao ver o laudo profissional com a comparação visual e angular em PDF é o que traz indicações recorrentes."}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {activeTab === 'flow' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side: Step List */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl">
              <h3 className="text-xs font-extrabold text-slate-350 uppercase tracking-widest mb-1">Caminho Metodológico</h3>
              <p className="text-[11px] text-slate-400">Clique nas etapas abaixo para expandir as melhores práticas de ajuste.</p>
            </div>

            {steps.map((step, idx) => {
              const StepIcon = step.icon;
              const isExpanded = expandedStep === idx;
              return (
                <div 
                  key={idx}
                  className={`border rounded-2xl transition-all duration-200 overflow-hidden ${isExpanded ? 'bg-slate-900/50 border-cyan-500/25 shadow-md' : 'bg-slate-900/10 border-slate-900 hover:border-slate-800'}`}
                >
                  <button
                    onClick={() => setExpandedStep(isExpanded ? -1 : idx)}
                    className="w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${step.color}`}>
                        <StepIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-100">{step.title}</h4>
                        <p className="text-[11px] text-slate-400 font-medium">{step.subtitle}</p>
                      </div>
                    </div>
                    {isExpanded ? <ChevronDown className="w-4.5 h-4.5 text-slate-400" /> : <ChevronRight className="w-4.5 h-4.5 text-slate-400" />}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-5 pt-1 border-t border-slate-850/40 space-y-4 text-xs leading-relaxed text-slate-300 animate-fade-in">
                      <p className="font-medium text-slate-350">{step.description}</p>
                      
                      <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-850/60 space-y-2">
                        <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono block">Dicas de Especialista:</span>
                        <ul className="space-y-1.5">
                          {step.tips.map((tip, tIdx) => (
                            <li key={tIdx} className="flex items-start gap-2 text-[11px] text-slate-300">
                              <span className="text-cyan-400 mt-0.5 font-bold shrink-0">✓</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-1">
                        <span className="text-[10.5px] text-slate-450 italic max-w-[70%]">
                          <strong>Fase do Ciclista:</strong> {step.beforeLabel}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Side: Process Overview Banner */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-slate-900/40 border border-slate-850 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Award className="w-4.5 h-4.5 text-cyan-400 animate-pulse" />
                Regras de Ouro de um Bike Fitter
              </h3>
              
              <div className="space-y-4 text-xs text-slate-350 leading-relaxed font-medium">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-400/10 text-cyan-400 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">1</div>
                  <p>
                    <strong className="text-slate-100 block">Não altere múltiplos componentes ao mesmo tempo</strong>
                    Faça uma mudança (ex: subir selim), reavalie os ângulos corporais e as dores antes de mexer na mesa ou no recuo. Caso contrário, você não saberá qual mudança gerou o alívio ou o problema.
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-400/10 text-cyan-400 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">2</div>
                  <p>
                    <strong className="text-slate-100 block">Sempre use torquímetro</strong>
                    Componentes modernos de alta performance (especialmente guidões e canotes de carbono) quebram ou racham facilmente se apertados demais, ou deslizam se apertados de menos.
                  </p>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-400/10 text-cyan-400 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">3</div>
                  <p>
                    <strong className="text-slate-100 block">Respeite a flexibilidade do ciclista</strong>
                    Os ângulos ótimos teóricos (ex: costas muito baixas) só funcionam se o ciclista tiver alongamento lombar e de posterior de coxa adequado. Ajuste a bicicleta ao ciclista, nunca force o ciclista a se contorcer na bike.
                  </p>
                </div>
              </div>
            </div>

            {/* Quick stats cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900/10 border border-slate-900 rounded-2xl text-center">
                <span className="text-xs text-slate-400 font-medium">Extensão do Joelho</span>
                <p className="text-2xl font-black text-cyan-400 mt-1 font-mono">140°-145°</p>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mt-1">Margem Biomecânica</span>
              </div>
              <div className="p-4 bg-slate-900/10 border border-slate-900 rounded-2xl text-center">
                <span className="text-xs text-slate-400 font-medium">Flexão do Cotovelo</span>
                <p className="text-2xl font-black text-violet-400 mt-1 font-mono">15°-25°</p>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mt-1">Amortecimento ideal</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'beforeafter' && (
        <div className="space-y-6">
          {/* Comparison Concept Jumbotron */}
          <div className="p-6 bg-slate-900/20 border border-slate-850 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Gauge className="w-5 h-5 text-cyan-400" />
              Por que a comparação de 'Antes e Depois' é vital?
            </h3>
            <p className="text-xs text-slate-350 leading-relaxed font-medium">
              A maior dificuldade dos clientes é compreender o real valor do Bike Fit. Mostrar números crus muitas vezes não resolve. Quando você registra o estado inicial (Antes), executa o diagnóstico e documenta o estado final (Depois), o sistema gera um <strong>gráfico e tabelas comparativas automáticas lado a lado</strong> no Laudo PDF. Isso tangibiliza o conforto, a evolução angular e a segurança que o serviço proporciona.
            </p>
          </div>

          {/* Interactive Steps comparison table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* O ANTES CARD */}
            <div className="p-6 bg-red-950/10 border border-red-900/20 rounded-2xl space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 px-3 py-1 bg-red-500/10 text-red-400 border-l border-b border-red-500/20 text-[10px] font-bold uppercase font-mono rounded-bl-xl">
                Etapa do ANTES
              </div>
              <h4 className="text-sm font-extrabold text-red-400 flex items-center gap-1.5 uppercase tracking-wide">
                <span>✕</span> 1. Diagnosticar a Situação Inicial
              </h4>
              
              <ul className="space-y-3.5 text-xs text-slate-350 leading-relaxed font-medium">
                <li className="flex gap-2">
                  <span className="text-red-500 shrink-0">●</span>
                  <div>
                    <strong className="text-slate-100 font-semibold block">Coletar Estado de Partida da Bike (Original Bike State):</strong>
                    Meça a bicicleta atual do ciclista exatamente como ela está e digite no painel da sessão. Não pule este passo! Ele é a base matemática.
                  </div>
                </li>
                <li className="flex gap-2">
                  <span className="text-red-500 shrink-0">●</span>
                  <div>
                    <strong className="text-slate-100 font-semibold block">Registrar Dores de Entrada:</strong>
                    Tire foto lateral do atleta na bike e faça o mapeamento angular inicial. Identifique se os ângulos saem das caixas recomendadas.
                  </div>
                </li>
                <li className="flex gap-2">
                  <span className="text-red-500 shrink-0">●</span>
                  <div>
                    <strong className="text-slate-100 font-semibold block">Detecção de Anormalidades:</strong>
                    Tire fotos no ponto morto superior e inferior para flagrar encurtamentos musculares excessivos ou estiramentos.
                  </div>
                </li>
              </ul>
            </div>

            {/* O DEPOIS CARD */}
            <div className="p-6 bg-emerald-950/10 border border-emerald-900/20 rounded-2xl space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 px-3 py-1 bg-emerald-500/10 text-emerald-400 border-l border-b border-emerald-500/20 text-[10px] font-bold uppercase font-mono rounded-bl-xl">
                Etapa do DEPOIS
              </div>
              <h4 className="text-sm font-extrabold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
                <span>✓</span> 2. Validar o Estado Ajustado
              </h4>
              
              <ul className="space-y-3.5 text-xs text-slate-350 leading-relaxed font-medium">
                <li className="flex gap-2">
                  <span className="text-emerald-400 shrink-0">●</span>
                  <div>
                    <strong className="text-slate-100 font-semibold block">Aplicar Alterações Recomendadas:</strong>
                    Modifique o selim, mesa ou tacos seguindo os conselhos da IA do Sportix.
                  </div>
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400 shrink-0">●</span>
                  <div>
                    <strong className="text-slate-100 font-semibold block">Registrar Estado de Destino (Target Bike State):</strong>
                    Digite as novas medidas físicas da bicicleta após os ajustes mecânicos.
                  </div>
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400 shrink-0">●</span>
                  <div>
                    <strong className="text-slate-100 font-semibold block">Nova Análise de Goniometria:</strong>
                    Faça uma nova medição de ângulos. A barra de ângulos deve ficar idealmente verde ou bem mais próxima do centro recomendado, indicando ajuste perfeito.
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Practical Checklist visualizer */}
          <div className="p-6 bg-slate-900/40 border border-slate-850 rounded-2xl space-y-4">
            <h4 className="text-xs font-extrabold text-cyan-400 uppercase tracking-widest">Checklist de Verificação de Sucesso (Antes x Depois)</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium text-slate-300">
              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl space-y-1">
                <span className="text-cyan-400 font-bold block text-[11px]">Etapa A: Joelho</span>
                <p className="text-[10.5px] text-slate-400">Verifique se o pé do ciclista não está apontando excessivamente para baixo (sinal de selim alto demais) e se o joelho trabalha alinhado na vertical.</p>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl space-y-1">
                <span className="text-cyan-400 font-bold block text-[11px]">Etapa B: Ombros e Cervical</span>
                <p className="text-[10.5px] text-slate-400">O ciclista não deve encostar a orelha nos ombros (pescoço esmagado) ou ter os ombros rígidos. O peso deve estar distribuído de forma equilibrada.</p>
              </div>

              <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl space-y-1">
                <span className="text-cyan-400 font-bold block text-[11px]">Etapa C: Pelve e Ísquios</span>
                <p className="text-[10.5px] text-slate-400">Certifique-se de que a pelve não fique balançando de um lado para o outro ao pedalar em ritmo forte (sinal claro de que o selim está alto).</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'angles' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {anglesGuide.map((guide, idx) => (
            <div key={idx} className="bg-slate-900/30 border border-slate-850 p-6 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white">{guide.name}</h4>
                <span className="px-2.5 py-1 rounded-md text-[10.5px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
                  Ideal: {guide.range}
                </span>
              </div>
              <p className="text-[10px] text-violet-400 font-bold uppercase tracking-wider font-mono">{guide.importance}</p>
              <p className="text-xs text-slate-350 leading-relaxed font-medium">{guide.description}</p>
              
              <div className="pt-3 border-t border-slate-850/50 space-y-2 text-[11px]">
                <div className="p-2 bg-red-950/10 rounded-lg border border-red-900/10 text-slate-300">
                  <span className="text-red-400 font-bold block">Se baixo:</span>
                  {guide.corrections.low}
                </div>
                <div className="p-2 bg-cyan-950/10 rounded-lg border border-cyan-900/10 text-slate-300">
                  <span className="text-cyan-400 font-bold block">Se alto:</span>
                  {guide.corrections.high}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'faq' && (
        <div className="space-y-6">
          {/* FAQ Search Control */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-900/20 border border-slate-850 p-4 rounded-2xl">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Pesquisar dúvidas ou dores..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-1.5 pl-9 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 placeholder-slate-500 text-slate-100"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {['todos', 'dores', 'joelho', 'ajustes', 'sistema'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedFaqCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[10.5px] font-bold capitalize cursor-pointer transition ${selectedFaqCategory === cat ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' : 'bg-slate-900 text-slate-400 hover:text-slate-200'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Render list */}
          <div className="space-y-3.5">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, idx) => (
                <div key={idx} className="bg-slate-900/10 border border-slate-900 p-5 rounded-2xl space-y-2.5">
                  <h4 className="text-sm font-bold text-slate-100 flex items-start gap-2.5">
                    <HelpCircle className="w-4.5 h-4.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{faq.question}</span>
                  </h4>
                  <div className="pl-7 text-xs text-slate-350 leading-relaxed font-medium">
                    <p className="whitespace-pre-line">{faq.answer}</p>
                  </div>
                  <div className="pl-7 pt-1">
                    <span className="text-[9px] font-bold font-mono uppercase bg-slate-800 text-slate-400 px-2.5 py-0.5 rounded-sm">
                      Categoria: {faq.category}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-slate-500">
                <AlertCircle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-bold">Nenhum resultado encontrado para sua busca.</p>
                <p className="text-[10px] mt-1 text-slate-550">Tente buscar por termos genéricos como "joelho", "selim", "dormência" ou "mesa".</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'download' && (
        <div className="space-y-6 animate-fade-in" id="download-tab-container">
          <div className="p-6 bg-slate-900/40 border border-slate-850 rounded-2.5xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Download className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Download Direto do Código Fonte Atualizado</h3>
                <p className="text-xs text-slate-400">Baixe todo o ecossistema do Sportix de forma instantânea sem utilizar ferramentas externas.</p>
              </div>
            </div>
            
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              Abaixo, você pode baixar o código-fonte empacotado diretamente do servidor container ativo. Todos os arquivos e modificações recentes que fizemos (incluindo o manual e narração de voz) estão incluídos no pacote.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* OPTION 1: FULL CODE ZIP */}
            <div className="p-5 bg-slate-950/80 border border-slate-850 rounded-2xl flex flex-col justify-between space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 px-2.5 py-0.5 bg-cyan-400/10 text-cyan-400 text-[9px] font-black tracking-widest uppercase rounded-bl-lg border-l border-b border-cyan-400/20">
                Recomendado
              </div>
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[10px] font-bold uppercase rounded font-mono">
                  PROJETO COMPLETO
                </span>
                <h4 className="text-sm font-bold text-white">sportix-completo.zip</h4>
                <p className="text-[11px] text-slate-450 leading-relaxed">
                  Contém todo o código-fonte da aplicação (React + Vite + Express + Node), arquivos de configuração, TypeScript e scripts de compilação automáticos.
                </p>
              </div>
              <a 
                href="/api/download/all" 
                download="sportix-completo.zip"
                className="w-full py-2.5 bg-gradient-to-r from-cyan-400 to-violet-500 hover:from-cyan-500 hover:to-violet-600 text-slate-950 font-black text-xs rounded-xl transition shadow-lg shadow-cyan-400/15 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Baixar Código Completo (.ZIP)
              </a>
            </div>

            {/* OPTION 2: COMPILATION ZIP */}
            <div className="p-5 bg-slate-950/80 border border-slate-850 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-1 bg-slate-900 text-slate-400 border border-slate-800 text-[10px] font-bold uppercase rounded font-mono">
                  ESTÁTICOS COMPILADOS
                </span>
                <h4 className="text-sm font-bold text-white">dist.zip (Pronto para cPanel)</h4>
                <p className="text-[11px] text-slate-450 leading-relaxed">
                  Contém exclusivamente a pasta <code className="bg-slate-900 px-1 py-0.5 rounded text-cyan-400 text-[10px] font-mono">dist/</code> otimizada de produção. Ideal para fazer upload rápido em servidores de hospedagem estática ou cPanel simples.
                </p>
              </div>
              <a 
                href="/api/download/dist" 
                download="dist.zip"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Baixar Apenas Build (.ZIP)
              </a>
            </div>

            {/* OPTION 3: SQL BACKUP */}
            <div className="p-5 bg-slate-950/80 border border-slate-850 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-1 bg-slate-900 text-slate-400 border border-slate-800 text-[10px] font-bold uppercase rounded font-mono">
                  BANCO DE DADOS
                </span>
                <h4 className="text-sm font-bold text-white">Estrutura SQL (MySQL)</h4>
                <p className="text-[11px] text-slate-450 leading-relaxed">
                  Arquivo contendo o esquema de banco de dados SQL ideal para importar no phpMyAdmin ou servidor de banco de dados compatível do seu provedor.
                </p>
              </div>
              <a 
                href="/api/download/sql" 
                download="schema.sql"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Baixar Script SQL (.SQL)
              </a>
            </div>
          </div>

          {/* Guide steps to run local / deploy */}
          <div className="p-5 bg-slate-900/20 border border-slate-850 rounded-2.5xl space-y-3">
            <h4 className="text-xs font-extrabold text-cyan-400 uppercase tracking-widest font-mono">Como executar o projeto baixado em sua máquina:</h4>
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="flex gap-2">
                <span className="text-cyan-400 font-bold font-mono">1.</span>
                <p>Extraia o arquivo <strong className="text-slate-100">sportix-completo.zip</strong> em uma pasta de sua escolha.</p>
              </div>
              <div className="flex gap-2">
                <span className="text-cyan-400 font-bold font-mono">2.</span>
                <p>Certifique-se de ter o <strong className="text-slate-100">Node.js</strong> instalado. Abra o terminal na pasta extraída e execute o comando: <code className="bg-slate-950 px-2 py-1 rounded text-cyan-400 font-mono text-[10.5px]">npm install</code> para instalar todas as dependências automaticamente.</p>
              </div>
              <div className="flex gap-2">
                <span className="text-cyan-400 font-bold font-mono">3.</span>
                <p>Para iniciar o servidor em ambiente de desenvolvimento, execute: <code className="bg-slate-950 px-2 py-1 rounded text-cyan-400 font-mono text-[10.5px]">npm run dev</code>. Acesse <code className="text-violet-400 font-mono font-bold">http://localhost:3000</code> no seu navegador de internet para testar o sistema completo!</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
