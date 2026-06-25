/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Client, Bicycle } from '../types';
import { 
  Wrench, 
  Settings2, 
  Sliders, 
  HelpCircle, 
  Bike, 
  Wind, 
  Gauge, 
  CheckCircle, 
  ChevronRight, 
  AlertTriangle, 
  Info,
  Compass,
  CornerDownRight,
  TrendingUp,
  Zap,
  X
} from 'lucide-react';

interface ExtraFeaturesProps {
  clients?: Client[];
  bicycles?: Bicycle[];
}

// Cleat Symptom Diagnoses
const CLEAT_SYMPTOMS = [
  {
    id: 'ext-knee',
    symptom: 'Dor na parte lateral externa do joelho (Banda Iliotibial)',
    cause: 'Sua sapatilha pode estar excessivamente apontada para dentro (pés "fechados"), ou a largura de postura (stance width) está muito estreita.',
    solution: 'Rotacione ligeiramente o taco para que o calcanhar se afaste do quadro (pés mais apontados para fora) ou desloque o taco para a parte interna da sapatilha para afastar os pés lateralmente.',
    severity: 'Alta'
  },
  {
    id: 'int-knee',
    symptom: 'Dor na parte interna do joelho (Pata de Ganso)',
    cause: 'Sapatilha excessivamente apontada para fora (pés de "pato"), forçando os joelhos para dentro durante a fase de potência.',
    solution: 'Rotacione o taco ligeiramente para trazer o calcanhar mais perto do quadro (alinhando os pés mais retos), ou aproxime os pés centralmente deslocando os tacos para fora.',
    severity: 'Alta'
  },
  {
    id: 'achilles',
    symptom: 'Dor no tendão de Aquiles ou panturrilha carregada',
    cause: 'Tacos posicionados muito à frente (na ponta do pé), exigindo trabalho excessivo da articulação do tornozelo, ou selim ligeiramente alto.',
    solution: 'Recue o taco (desloque-o em direção ao arco do pé/calcanhar) em 2 a 4 mm para estabilizar o tornozelo e transferir o esforço para os quadríceps.',
    severity: 'Média'
  },
  {
    id: 'numb-toes',
    symptom: 'Dormência ou queimação nos dedos do pé (Metatarsalgia)',
    cause: 'Compressão nervosa causada por taco muito à frente, sola flexível demais ou sapatilha excessivamente apertada.',
    solution: 'Recue o taco ligeiramente para trás do eixo do metatarso e certifique-se de afrouxar os fechos da ponta do pé. Considere palmilhas com botão metatarsal.',
    severity: 'Média'
  },
  {
    id: 'ant-knee',
    symptom: 'Dor frontal na patela / tendão patelar',
    cause: 'Geralmente relacionada a selim muito baixo, mas tacos muito recuados sem o devido ajuste da altura do selim podem acentuar a compressão da patela.',
    solution: 'Suba o selim em pequenas etapas (2mm) e verifique se o taco está alinhado entre o primeiro e o quinto metatarso (osso do dedão e dedinho).',
    severity: 'Alta'
  }
];

// Helper to display tire widths nicely
const getTireWidthDisplay = (width: number, cat: string) => {
  if (cat !== 'mtb') return `${width} mm`;
  switch (width) {
    case 51: return '2.00" (51 mm)';
    case 53: return '2.10" (53 mm)';
    case 56: return '2.20" (56 mm)';
    case 57: return '2.25" (57 mm)';
    case 58: return '2.30" (58 mm)';
    case 60: return '2.35" (60 mm)';
    case 61: return '2.40" (61 mm)';
    case 64: return '2.50" (64 mm)';
    case 66: return '2.60" (66 mm)';
    default: return `${(width / 25.4).toFixed(2)}" (${width} mm)`;
  }
};

// Help explanations for biomechanical features
const HELP_CONTENTS = {
  geometry: {
    title: 'Simulador Gráfico de Cockpit (Stack & Reach Dinâmico)',
    icon: Sliders,
    color: 'text-amber-400',
    whatItDoes: 'Permite projetar e testar virtualmente as alterações de componentes do guidão de forma ultraprecisa.',
    howItWorks: 'Ajustando os controles deslizantes de Stack do quadro, Reach do quadro, espaçadores sob a mesa, comprimento da mesa e ângulo da mesa, o simulador calcula matematicamente as coordenadas finais reais em milímetros do centro do guidão (Cockpit X e Y) em relação ao movimento central (BB).',
    appearance: 'Apresenta um esquema vetorial SVG interativo em tempo real do triângulo dianteiro da bicicleta (quadro, caixa de direção, espaçadores e mesa) que se move e redimensiona dinamicamente conforme você altera as variáveis!'
  },
  pressure: {
    title: 'Pressão de Pneus (Silca Optimizer)',
    icon: Gauge,
    color: 'text-cyan-400',
    whatItDoes: 'Calcula com precisão científica a calibragem ideal para os pneus dianteiro e traseiro da bicicleta, balanceando resistência ao rolamento, absorção de impactos e aderência.',
    howItWorks: 'Cruza dados de peso total do sistema (ciclista + bicicleta), tipo de pneu/modalidade, largura interna do aro, largura medida real do pneu, tipo de superfície e tecnologia do pneu (tubeless ou câmara). O algoritmo aplica correções físicas de perdas por histerese e deformação do pneu.',
    appearance: 'Fornece cartões dinâmicos com a recomendação em PSI e BAR para o pneu dianteiro e traseiro, acompanhados de uma lista de métricas importantes consideradas na calibragem recomendada.'
  },
  cleats: {
    title: 'Diagnóstico de Taco (Cleat Placement & Symptoms)',
    icon: Wrench,
    color: 'text-emerald-400',
    whatItDoes: 'Ajuda a prevenir e solucionar dores comuns nos pés, joelhos e tornozelos decorrentes do mau posicionamento dos tacos na sapatilha, além de calcular o recuo ideal dos tacos.',
    howItWorks: 'Usa a metodologia Ergon/Radon de alinhamento com base na distância entre o primeiro e quinto metatarso (ossos de articulação do dedão e dedinho) para calcular o posicionamento longitudinal perfeito. O sistema também oferece um assistente de diagnóstico de sintomas comuns (ex: dor na banda iliotibial ou dormência) com orientações passo a passo para correção.',
    appearance: 'Um painel interativo dividido entre o cálculo milimétrico do posicionamento e um seletor de sintomas biomecânicos com causas e soluções ilustradas de forma prática.'
  },
  aero: {
    title: 'Aerodinâmica & Potência (Simulador de Drag e Watts)',
    icon: Wind,
    color: 'text-violet-400',
    whatItDoes: 'Calcula os Watts necessários nas pedaladas para vencer a gravidade, a resistência ao rolamento e o arrasto aerodinâmico em diferentes velocidades e inclinações.',
    howItWorks: 'Utiliza as equações da física de ciclismo clássica para projetar a potência necessária baseada no CdA (Coeficiente de Arrasto Frontal) correspondente a cada postura do ciclista (Hoods, Drops, Clip Aero), densidade do ar, coeficiente de rolamento (Crr) e inclinação da via (gradient). Estima ainda a economia teórica de energia (Watts) e de tempo (minutos salvos em 40 km).',
    appearance: 'Um gráfico interativo e responsivo que divide proporcionalmente as forças de resistência atuantes, além de cartões de desempenho rápido com a potência necessária estimada e tempos salvos.'
  },
  frameSize: {
    title: 'Calculadora de Tamanho de Quadro (Bike Fit Rápido)',
    icon: Bike,
    color: 'text-orange-400',
    whatItDoes: 'Determina instantaneamente o tamanho de quadro ideal para Speed (Estrada) e Mountain Bike com base nas medidas antropométricas fundamentais.',
    howItWorks: 'Utiliza as fórmulas clássicas de fit biomecânico a partir da altura, cavalo (altura interna da perna) e comprimento do antebraço. Calcula a altura correta do selim, o top tube efetivo e o tamanho do seat tube para as duas principais modalidades.',
    appearance: 'Apresenta um painel de inserção de medidas com ilustrações dinâmicas e desenhos esquemáticos interativos de quadros Speed e Mountain Bike, destacando as dimensões calculadas em tempo real.'
  }
};

export default function ExtraFeatures({ clients = [], bicycles = [] }: ExtraFeaturesProps) {
  const [activeTab, setActiveTab] = useState<'cleats' | 'pressure' | 'geometry' | 'aero' | 'frameSize'>('geometry');
  const [openHelpModal, setOpenHelpModal] = useState<'geometry' | 'pressure' | 'cleats' | 'aero' | 'frameSize' | null>(null);

  // --- 5. Frame Size Calculator States ---
  const [userHeight, setUserHeight] = useState<number>(170); // cm
  const [userInseam, setUserInseam] = useState<number>(75); // cm
  const [userForearm, setUserForearm] = useState<number>(33); // cm
  const [hoveredMeasurement, setHoveredMeasurement] = useState<'height' | 'inseam' | 'forearm' | null>(null);


  // --- 1. Cleat Positioning States ---
  const [selectedSymptom, setSelectedSymptom] = useState<string>('');
  const [shoeSizeBr, setShoeSizeBr] = useState<number>(40);
  const [cleatType, setCleatType] = useState<'road' | 'mtb'>('road');
  const [firstMetatarsal, setFirstMetatarsal] = useState<number>(75); // mm de distância da ponta do dedão
  const [showMetatarsalHelp, setShowMetatarsalHelp] = useState<boolean>(false);

  const shoeSizeMapping: { [key: number]: { eu: number; mm: number } } = {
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
  };

  const footLength = shoeSizeMapping[shoeSizeBr]?.mm || 265;

  const handleShoeSizeChange = (size: number) => {
    setShoeSizeBr(size);
    const spec = shoeSizeMapping[size] || { eu: 42, mm: 265 };
    const suggestedMetatarsal = Math.round(spec.mm * 0.283);
    setFirstMetatarsal(suggestedMetatarsal);
  };

  // Cleat placement formula: Ergon/Radon approach
  const calculatedCleatOffset = Math.round((firstMetatarsal + (firstMetatarsal + 8)) / 2) - 4;

  // --- 2. Tire Pressure Optimizer States ---
  const [riderWeight, setRiderWeight] = useState<number>(75); // kg
  const [bikeWeight, setBikeWeight] = useState<number>(9); // kg
  const [tireCategory, setTireCategory] = useState<'road' | 'gravel' | 'mtb'>('road');
  const [measuredWidth, setMeasuredWidth] = useState<number>(28); // mm
  const [innerRimWidth, setInnerRimWidth] = useState<number>(21); // mm
  const [isTubeless, setIsTubeless] = useState<boolean>(true);
  const [surfaceType, setSurfaceType] = useState<'perfect' | 'coarse' | 'cobbles' | 'gravel' | 'mud'>('coarse');

  // Tire pressure calculation algorithm
  const calculatePressure = () => {
    const totalWeight = riderWeight + bikeWeight;
    let baseFront = 0;
    let baseRear = 0;

    if (tireCategory === 'road') {
      // Base calculation for Road 28mm on standard rider
      // Adjust according to actual measured width
      const widthFactor = 28 / measuredWidth;
      baseFront = 80 * widthFactor;
      baseRear = 85 * widthFactor;

      // Weight adjustment
      const weightDiff = totalWeight - 84; // default base weight is 75 + 9
      baseFront += weightDiff * 0.55;
      baseRear += weightDiff * 0.60;

      // Surface factors
      if (surfaceType === 'perfect') {
        baseFront *= 1.05;
        baseRear *= 1.05;
      } else if (surfaceType === 'cobbles') {
        baseFront *= 0.85;
        baseRear *= 0.85;
      } else if (surfaceType === 'gravel') {
        baseFront *= 0.78;
        baseRear *= 0.78;
      }
    } else if (tireCategory === 'gravel') {
      const widthFactor = 40 / measuredWidth;
      baseFront = 38 * widthFactor;
      baseRear = 40 * widthFactor;

      const weightDiff = totalWeight - 87; // default 75 + 12
      baseFront += weightDiff * 0.22;
      baseRear += weightDiff * 0.25;

      if (surfaceType === 'perfect') {
        baseFront *= 1.15;
        baseRear *= 1.15;
      } else if (surfaceType === 'mud') {
        baseFront *= 0.88;
        baseRear *= 0.88;
      }
    } else { // MTB
      const widthFactor = 57 / measuredWidth; // ~2.25 inches as standard reference
      baseFront = 24 * widthFactor;
      baseRear = 27 * widthFactor;

      const weightDiff = totalWeight - 87; // reference system weight of 87kg (75kg rider + 12kg bike)
      const weightFactor = isTubeless ? 0.15 : 0.22; // heavier riders on tubes need more pressure to avoid pinch-flats
      baseFront += weightDiff * weightFactor;
      baseRear += weightDiff * (weightFactor + 0.02);

      // Surface factors for MTB
      if (surfaceType === 'perfect') {
        baseFront *= 1.25; // Smooth asphalt / velodrome
        baseRear *= 1.25;
      } else if (surfaceType === 'coarse') {
        baseFront *= 1.15; // Rough asphalt / mixed-use / road
        baseRear *= 1.15;
      } else if (surfaceType === 'cobbles') {
        baseFront *= 1.00; // Uneven surface / cobblestones
        baseRear *= 1.00;
      } else if (surfaceType === 'gravel') {
        baseFront *= 0.92; // Hardpack dirt / standard trail
        baseRear *= 0.92;
      } else if (surfaceType === 'mud') {
        baseFront *= 0.85; // Loose dirt / mud / technical wet trail
        baseRear *= 0.85;
      }
    }

    // Inner rim width correction
    let rimCorrection = 0;
    if (tireCategory === 'road') {
      rimCorrection = (innerRimWidth - 19) * 0.4;
    } else if (tireCategory === 'gravel') {
      rimCorrection = (innerRimWidth - 21) * 0.3;
    } else { // MTB
      rimCorrection = (innerRimWidth - 25) * 0.2; // 25mm is standard for MTB. Wider rims allow slightly lower pressure.
    }
    baseFront -= rimCorrection;
    baseRear -= rimCorrection;

    // Tubeless vs Inner Tube pressure adjustments
    if (isTubeless) {
      baseFront *= 0.91;
      baseRear *= 0.91;
    } else {
      // Add a safety margin for standard inner tubes (prevents "snakebite" pinch flats under impact)
      baseFront += 3.5;
      baseRear += 3.5;
    }

    // Guard rails
    const minP = tireCategory === 'road' ? 45 : tireCategory === 'gravel' ? 22 : 12;
    const maxP = tireCategory === 'road' ? 120 : tireCategory === 'gravel' ? 65 : 48;

    const finalFront = Math.round(Math.max(minP, Math.min(maxP, baseFront)));
    const finalRear = Math.round(Math.max(minP, Math.min(maxP, baseRear)));

    return {
      frontPsi: finalFront,
      rearPsi: finalRear,
      frontBar: (finalFront * 0.0689476).toFixed(2),
      rearBar: (finalRear * 0.0689476).toFixed(2)
    };
  };

  const pressureResults = calculatePressure();

  // --- 3. Cockpit Simulator States ---
  const [frameStack, setFrameStack] = useState<number>(550); // mm
  const [frameReach, setFrameReach] = useState<number>(385); // mm
  const [spacerStack, setSpacerStack] = useState<number>(20); // mm (spacers under stem)
  const [stemLength, setStemLength] = useState<number>(100); // mm
  const [stemAngle, setStemAngle] = useState<number>(-6); // degrees (downwards)
  const [headtubeAngle, setHeadtubeAngle] = useState<number>(73); // degrees (from horizontal)
  const [simulatorBikeType, setSimulatorBikeType] = useState<'road' | 'mtb'>('road');
  const [activeCockpitHelp, setActiveCockpitHelp] = useState<'stack' | 'reach' | 'spacers' | 'stemLength' | 'stemAngle' | 'headtube' | null>(null);

  // --- Client & Bike Auto-Load Integrations ---
  const [selectedClientId, setSelectedClientId] = useState<string>('');

  const handleLoadClientBike = (clientId: string) => {
    setSelectedClientId(clientId);
    if (!clientId) return;
    const clientBikes = bicycles.filter(b => b.clientId === clientId);
    if (clientBikes.length === 1) {
      const bike = clientBikes[0];
      if (bike.stack) setFrameStack(bike.stack);
      if (bike.reach) setFrameReach(bike.reach);
      if (bike.stemLength) setStemLength(bike.stemLength);
      
      // Auto-detect type
      if (bike.category === 'MTB') {
        setSimulatorBikeType('mtb');
        setHeadtubeAngle(70);
      } else {
        setSimulatorBikeType('road');
        setHeadtubeAngle(73);
      }
    }
  };

  const handleApplyBikeSpecs = (bikeId: string) => {
    if (!bikeId) return;
    const bike = bicycles.find(b => b.id === bikeId);
    if (bike) {
      if (bike.stack) setFrameStack(bike.stack);
      if (bike.reach) setFrameReach(bike.reach);
      if (bike.stemLength) setStemLength(bike.stemLength);
      
      // Auto-detect type
      if (bike.category === 'MTB') {
        setSimulatorBikeType('mtb');
        setHeadtubeAngle(70);
      } else {
        setSimulatorBikeType('road');
        setHeadtubeAngle(73);
      }
    }
  };

  const handleLoadClientCleat = (clientId: string) => {
    setSelectedClientId(clientId);
    if (!clientId) return;
    const client = clients.find(c => c.id === clientId);
    if (client && client.shoeSize) {
      handleShoeSizeChange(client.shoeSize);
    }
  };

  // Trigonometric calculation of handlebar center (X, Y) relative to Bottom Bracket (0, 0)
  // X = frameReach + (spacerStack + stemLength * cos(stemAngle)) etc.
  const calculateGeometry = () => {
    const headtubeRad = (headtubeAngle * Math.PI) / 180;
    // Axis of fork steerer points backwards from headtube angle
    const steererAngleRad = Math.PI - headtubeRad; 

    // Handlebar X/Y relative to frame Stack/Reach (top of headtube)
    // 1. Spacers raise handlebar along the fork steerer direction
    const spacerDeltaX = spacerStack * Math.cos(steererAngleRad);
    const spacerDeltaY = spacerStack * Math.sin(steererAngleRad);

    // 2. Stem clamp adds height. Typically stem clamp height is ~40mm, center is at 20mm.
    const stemClampCenterHeight = 20;
    const clampDeltaX = stemClampCenterHeight * Math.cos(steererAngleRad);
    const clampDeltaY = stemClampCenterHeight * Math.sin(steererAngleRad);

    // 3. Stem projects forward at an angle relative to the fork steerer
    // Note: Stem angle of 0 degrees means perpendicular to fork steerer.
    // So the actual angle of the stem relative to horizontal is: (headtubeAngle - 90) + stemAngle
    const stemHorizontalAngle = (headtubeAngle - 90) + stemAngle;
    const stemHorizontalAngleRad = (stemHorizontalAngle * Math.PI) / 180;

    const stemDeltaX = stemLength * Math.cos(stemHorizontalAngleRad);
    const stemDeltaY = stemLength * Math.sin(stemHorizontalAngleRad);

    // Final coordinates from BB (0,0)
    const totalX = Math.round(frameReach + spacerDeltaX + clampDeltaX + stemDeltaX);
    const totalY = Math.round(frameStack + spacerDeltaY + clampDeltaY + stemDeltaY);

    // Handlebar Reach (HX) and Handlebar Stack (HY)
    return {
      hx: totalX,
      hy: totalY,
      stemHorizontalAngle: stemHorizontalAngle.toFixed(1)
    };
  };

  const geoResults = calculateGeometry();

  // --- 4. Aerodynamic states ---
  const [targetSpeed, setTargetSpeed] = useState<number>(35); // km/h
  const [totalSystemWeight, setTotalSystemWeight] = useState<number>(85); // kg (cyclist + bike + kit)
  const [aeroPosition, setAeroPosition] = useState<'hoods' | 'drops' | 'aero'>('hoods');
  const [climbingGradient, setClimbingGradient] = useState<number>(0); // % incline

  const calculateAeroPower = () => {
    // Air density (kg/m3) at sea level, standard temp
    const rho = 1.225;
    
    // CdA (Coefficient of drag * frontal area) based on position
    let CdA = 0.38; // Hoods
    let positionName = 'Hoods (Pegada de Passeio)';
    if (aeroPosition === 'drops') {
      CdA = 0.30;
      positionName = 'Drops (Pegada Baixa/Racing)';
    } else if (aeroPosition === 'aero') {
      CdA = 0.23;
      positionName = 'Clip Aero (Triathlon/Crono)';
    }

    // Crr (Rolling resistance coefficient)
    const Crr = 0.0045; // average road tire

    // Convert speed to m/s
    const v = targetSpeed / 3.6;

    // Forces
    // 1. Gravity force: F_grav = m * g * sin(theta) ~ m * g * gradient%
    const g = 9.81;
    const gradeDecimal = climbingGradient / 100;
    const F_grav = totalSystemWeight * g * gradeDecimal;

    // 2. Rolling resistance: F_roll = m * g * cos(theta) * Crr
    const F_roll = totalSystemWeight * g * Math.cos(Math.atan(gradeDecimal)) * Crr;

    // 3. Aerodynamic drag: F_aero = 0.5 * CdA * rho * v^2
    const F_aero = 0.5 * CdA * rho * Math.pow(v, 2);

    const F_total = F_grav + F_roll + F_aero;

    // Power (Watts) required on the pedals (assuming 95% drivetrain efficiency)
    const drivetrainEfficiency = 0.95;
    const powerRequired = Math.round((F_total * v) / drivetrainEfficiency);

    // Calculate savings compared to default "hoods" (at same speed)
    // Baseline hoods CdA = 0.38
    const F_aero_base = 0.5 * 0.38 * rho * Math.pow(v, 2);
    const F_total_base = F_grav + F_roll + F_aero_base;
    const powerRequiredBase = Math.round((F_total_base * v) / drivetrainEfficiency);

    const wattSavings = Math.max(0, powerRequiredBase - powerRequired);

    // Theoretical time saved over 40 km (assuming constant power of "powerRequiredBase")
    // How fast would the rider go in the selected position with the base power?
    // Let's do a simple estimation of speed with that same power.
    // Over 40km at target speed:
    const baseTimeSec = (40000 / v);
    
    // Quick estimation of speed gain
    // For CdA reduction, dV/V is roughly proportional to -1/3 * dCdA/CdA for high speed
    // Let's solve exactly or approximate:
    const powerBase = powerRequiredBase * drivetrainEfficiency;
    // P = (F_grav + F_roll)*v + 0.5*CdA*rho*v^3. 
    // We can solve this cubic equation numerically for v_new.
    let v_new = v;
    for (let i = 0; i < 5; i++) {
      const f_v = (F_grav + F_roll) * v_new + 0.5 * CdA * rho * Math.pow(v_new, 3) - powerBase;
      const df_v = (F_grav + F_roll) + 1.5 * CdA * rho * Math.pow(v_new, 2);
      v_new = v_new - f_v / df_v;
    }
    
    const newTimeSec = (40000 / v_new);
    const timeSavedMin = Math.max(0, (baseTimeSec - newTimeSec) / 60);

    return {
      power: powerRequired,
      aeroFraction: Math.round((F_aero / F_total) * 100),
      gravityFraction: Math.round((F_grav / F_total) * 100),
      rollFraction: Math.round((F_roll / F_total) * 100),
      savings: wattSavings,
      timeSaved: timeSavedMin.toFixed(1),
      estimatedSpeedKmh: (v_new * 3.6).toFixed(1),
      positionName
    };
  };

  const aeroResults = calculateAeroPower();

  return (
    <div className="space-y-6 animate-fade-in text-slate-100" id="advanced-features-module">
      {/* Title Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/40 pb-5">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs tracking-wider uppercase mb-1">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span>Módulo de Engenharia Biomecânica</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white font-display">Funções Avançadas</h2>
          <p className="text-xs text-slate-400 mt-1">Ferramentas de precisão física, simuladores cockpit, aerodinâmica e otimizadores para ciclistas exigentes.</p>
        </div>
      </div>

      {/* Tabs Menu Selection */}
      <div className="flex flex-wrap gap-2 border-b border-slate-900 pb-3">
        {[
          { id: 'geometry', name: 'Simulador de Cockpit', icon: Sliders, color: 'text-amber-400' },
          { id: 'pressure', name: 'Pressão de Pneus (Silca)', icon: Gauge, color: 'text-cyan-400' },
          { id: 'cleats', name: 'Diagnóstico de Taco', icon: Wrench, color: 'text-emerald-400' },
          { id: 'aero', name: 'Aerodinâmica & Potência', icon: Wind, color: 'text-violet-400' },
          { id: 'frameSize', name: 'Tamanho de Quadro', icon: Bike, color: 'text-orange-400' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${isActive ? 'bg-cyan-50/15 border border-cyan-400/30 text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-slate-900/40 border border-transparent'}`}
              id={`tab-btn-${tab.id}`}
            >
              <Icon className={`w-4 h-4 ${tab.color}`} />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ==================== 1. COCKPIT GEOMETRY SIMULATOR ==================== */}
        {activeTab === 'geometry' && (
          <>
            {/* Left Inputs Panel */}
            <div className="lg:col-span-4 bg-slate-900/30 backdrop-blur-md rounded-3xl border border-slate-800 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-white">
                  <Sliders className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-sm tracking-wide uppercase font-display">Ajustes do Cockpit</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenHelpModal('geometry')}
                  className="w-6 h-6 rounded-full bg-slate-800/60 hover:bg-amber-500/20 text-slate-400 hover:text-amber-400 flex items-center justify-center transition cursor-pointer"
                  title="Como funciona esta função"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Seleção de Cliente e Busca de Medidas */}
              <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4.5 space-y-3">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Vincular Cliente & Bike
                </label>
                <div className="space-y-2">
                  <select
                    value={selectedClientId}
                    onChange={(e) => handleLoadClientBike(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium cursor-pointer"
                  >
                    <option value="">-- Selecionar Cliente --</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>

                  {selectedClientId && (() => {
                    const clientBikes = bicycles.filter(b => b.clientId === selectedClientId);
                    if (clientBikes.length === 0) {
                      return (
                        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10.5px] rounded-xl p-2.5 flex items-start gap-1.5 leading-relaxed">
                          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>Este cliente não possui nenhuma bicicleta cadastrada no sistema.</span>
                        </div>
                      );
                    }
                    if (clientBikes.length === 1) {
                      const bike = clientBikes[0];
                      return (
                        <div className="bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-[10.5px] rounded-xl p-2.5 flex items-start gap-1.5 leading-relaxed">
                          <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold">Bike Única Carregada!</p>
                            <p className="opacity-90">{bike.brand} {bike.model} ({bike.category})</p>
                            <p className="opacity-80 text-[9px] mt-0.5">Stack: {bike.stack || '--'}mm | Reach: {bike.reach || '--'}mm | Mesa: {bike.stemLength || '--'}mm</p>
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-1.5">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Multi-Bikes Detectadas</span>
                        <select
                          onChange={(e) => handleApplyBikeSpecs(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium cursor-pointer"
                          defaultValue=""
                        >
                          <option value="">-- Selecionar qual Bicicleta usar --</option>
                          {clientBikes.map(bike => (
                            <option key={bike.id} value={bike.id}>
                              {bike.brand} {bike.model} ({bike.category || 'Geral'})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Stack Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">Stack do Quadro (Reach/Stack)</span>
                    <button
                      type="button"
                      onClick={() => setActiveCockpitHelp('stack')}
                      className="text-slate-500 hover:text-amber-400 p-0.5 rounded transition-all focus:outline-none cursor-pointer flex items-center justify-center"
                      title="Como medir o Stack"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-amber-400 font-mono font-bold">{frameStack} mm</span>
                </div>
                <input 
                  type="range" 
                  min="480" 
                  max="650" 
                  value={frameStack} 
                  onChange={(e) => setFrameStack(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                  id="range-frame-stack"
                />
              </div>

              {/* Reach Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">Reach do Quadro</span>
                    <button
                      type="button"
                      onClick={() => setActiveCockpitHelp('reach')}
                      className="text-slate-500 hover:text-amber-400 p-0.5 rounded transition-all focus:outline-none cursor-pointer flex items-center justify-center"
                      title="Como medir o Reach"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-amber-400 font-mono font-bold">{frameReach} mm</span>
                </div>
                <input 
                  type="range" 
                  min="340" 
                  max="440" 
                  value={frameReach} 
                  onChange={(e) => setFrameReach(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                  id="range-frame-reach"
                />
              </div>

              {/* Spacer Stack Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">Espaçadores Sob a Mesa</span>
                    <button
                      type="button"
                      onClick={() => setActiveCockpitHelp('spacers')}
                      className="text-slate-500 hover:text-amber-400 p-0.5 rounded transition-all focus:outline-none cursor-pointer flex items-center justify-center"
                      title="Como medir os Espaçadores"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-amber-400 font-mono font-bold">{spacerStack} mm</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="50" 
                  step="5"
                  value={spacerStack} 
                  onChange={(e) => setSpacerStack(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                  id="range-spacer-stack"
                />
              </div>

              {/* Stem Length Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">Comprimento da Mesa (Stem)</span>
                    <button
                      type="button"
                      onClick={() => setActiveCockpitHelp('stemLength')}
                      className="text-slate-500 hover:text-amber-400 p-0.5 rounded transition-all focus:outline-none cursor-pointer flex items-center justify-center"
                      title="Como medir a Mesa"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-amber-400 font-mono font-bold">{stemLength} mm</span>
                </div>
                <input 
                  type="range" 
                  min="60" 
                  max="140" 
                  step="10"
                  value={stemLength} 
                  onChange={(e) => setStemLength(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                  id="range-stem-length"
                />
              </div>

              {/* Stem Angle Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">Ângulo da Mesa (Graus)</span>
                    <button
                      type="button"
                      onClick={() => setActiveCockpitHelp('stemAngle')}
                      className="text-slate-500 hover:text-amber-400 p-0.5 rounded transition-all focus:outline-none cursor-pointer flex items-center justify-center"
                      title="Como entender o Ângulo da Mesa"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-amber-400 font-mono font-bold">{stemAngle}°</span>
                </div>
                <input 
                  type="range" 
                  min="-25" 
                  max="25" 
                  step="1"
                  value={stemAngle} 
                  onChange={(e) => setStemAngle(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                  id="range-stem-angle"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>Negativo (-6° / -17°)</span>
                  <span>Neutro (0°)</span>
                  <span>Positivo (+6°)</span>
                </div>
              </div>

              {/* Simulator Bike Visual Type Toggle */}
              <div className="space-y-1.5 pb-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Modalidade da Bike / Guidão</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSimulatorBikeType('road');
                      if (headtubeAngle === 70) setHeadtubeAngle(73);
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-xl text-[10.5px] font-bold transition border cursor-pointer ${
                      simulatorBikeType === 'road'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Guidão Drop (Road/Speed)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimulatorBikeType('mtb');
                      if (headtubeAngle !== 70) setHeadtubeAngle(70);
                    }}
                    className={`flex-1 py-1.5 px-3 rounded-xl text-[10.5px] font-bold transition border cursor-pointer ${
                      simulatorBikeType === 'mtb'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Guidão Reto (MTB)
                  </button>
                </div>
              </div>

              {/* Headtube Angle Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ângulo do Headtube (Caixa de Direção)</label>
                  <button
                    type="button"
                    onClick={() => setActiveCockpitHelp('headtube')}
                    className="text-slate-500 hover:text-amber-400 p-0.5 rounded transition-all focus:outline-none cursor-pointer flex items-center justify-center mb-0.5"
                    title="Como entender o Ângulo do Headtube"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
                <select 
                  value={headtubeAngle} 
                  onChange={(e) => {
                    const angle = Number(e.target.value);
                    setHeadtubeAngle(angle);
                    if (angle <= 70) {
                      setSimulatorBikeType('mtb');
                    } else {
                      setSimulatorBikeType('road');
                    }
                  }}
                  className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 py-2.5 px-3 rounded-xl focus:outline-none"
                  id="select-headtube-angle"
                >
                  <option value="70">70° (Estilo MTB / Estabilidade)</option>
                  <option value="72">72° (Gravel / Conforto)</option>
                  <option value="73">73° (Speed / Estrada Padrão)</option>
                  <option value="74">74° (Criterium / Ciclismo de Pista)</option>
                </select>
              </div>
            </div>

            {/* Right Interactive SVG Panel */}
            <div className="lg:col-span-8 bg-slate-900/20 backdrop-blur-xs rounded-3xl border border-slate-800/80 p-6 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-white font-display uppercase tracking-wide">Simulador Gráfico Digital</h4>
                    <button
                      type="button"
                      onClick={() => setOpenHelpModal('geometry')}
                      className="w-5 h-5 rounded-full bg-slate-800/50 hover:bg-amber-500/25 text-slate-400 hover:text-amber-400 flex items-center justify-center transition cursor-pointer"
                      title="Explicação Detalhada"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">Veja em tempo real como o Stack, Reach e Espaçadores modificam os eixos X e Y do guidão.</p>
                </div>

                <div className="flex gap-4 font-mono">
                  <div className="bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-xl text-center">
                    <span className="text-[9px] text-slate-400 uppercase block font-semibold">Cockpit X (Reach)</span>
                    <strong className="text-sm text-amber-400 font-bold">{geoResults.hx} mm</strong>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-xl text-center">
                    <span className="text-[9px] text-slate-400 uppercase block font-semibold">Cockpit Y (Stack)</span>
                    <strong className="text-sm text-amber-400 font-bold">{geoResults.hy} mm</strong>
                  </div>
                </div>
              </div>

              {/* Interactive Vector Canvas */}
              <div className="flex-1 bg-slate-950/65 border border-slate-800/50 rounded-2xl flex items-center justify-center p-4 min-h-[300px] relative overflow-hidden">
                {/* Visual axis overlay */}
                <div className="absolute left-6 bottom-6 flex items-center gap-1.5 font-mono text-[9px] text-slate-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  <span>Origem Movimento Central (BB)</span>
                </div>

                {/* SVG Drawing */}
                <svg viewBox="0 0 450 350" className="w-full max-w-[420px] h-auto text-slate-500">
                  {/* Grid Lines */}
                  {Array.from({ length: 9 }).map((_, i) => (
                    <line key={`grid-h-${i}`} x1="10" y1={30 + i * 35} x2="440" y2={30 + i * 35} stroke="rgba(255,255,255,0.02)" strokeWidth="0.8" />
                  ))}
                  {Array.from({ length: 12 }).map((_, i) => (
                    <line key={`grid-v-${i}`} x1={20 + i * 35} y1="10" x2={20 + i * 35} y2="330" stroke="rgba(255,255,255,0.02)" strokeWidth="0.8" />
                  ))}

                  {/* Ground Line */}
                  <line x1="10" y1={245 - 70 * 0.22 + 345 * 0.22} x2="440" y2={245 - 70 * 0.22 + 345 * 0.22} stroke="rgba(71, 85, 105, 0.4)" strokeWidth="1" strokeDasharray="3 3" />

                  {/* BB Pivot center mapped to bbX, bbY */}
                  <circle cx="165" cy="245" r="14" fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
                  <circle cx="165" cy="245" r="8" fill="rgba(6, 182, 212, 0.1)" stroke="rgba(6, 182, 212, 0.3)" strokeWidth="1" />
                  <circle cx="165" cy="245" r="2.5" className="fill-cyan-400" />
                  <text x="165" y="266" className="text-[7.5px] font-mono fill-cyan-400/70" textAnchor="middle">BB (0, 0)</text>

                  {/* Frame geometry projections */}
                  {(() => {
                    const bbX = 165;
                    const bbY = 245;
                    const scaleFactor = 0.22;

                    const hx_svg = bbX + frameReach * scaleFactor;
                    const hy_svg = bbY - frameStack * scaleFactor;

                    // Headtube angle
                    const htRad = (headtubeAngle * Math.PI) / 180;
                    const htLength = 120 * scaleFactor; 
                    const htBottomX = hx_svg - htLength * Math.cos(htRad);
                    const htBottomY = hy_svg + htLength * Math.sin(htRad);

                    // Spacers raise along same axis backwards
                    const sp_svg_h = spacerStack * scaleFactor;
                    const spacerTopX = hx_svg - sp_svg_h * Math.cos(htRad);
                    const spacerTopY = hy_svg - sp_svg_h * Math.sin(htRad);

                    // Stem length projection
                    const stemHorizontalAngle = (headtubeAngle - 90) + stemAngle;
                    const stemRad = (stemHorizontalAngle * Math.PI) / 180;
                    const stemLen_svg = stemLength * scaleFactor;
                    const hBarX = spacerTopX + stemLen_svg * Math.cos(stemRad);
                    const hBarY = spacerTopY - stemLen_svg * Math.sin(stemRad);

                    // Rear wheel and dropout
                    const chainstayLen_svg = 415 * scaleFactor;
                    const bbDrop_svg = 70 * scaleFactor;
                    const rearDropoutX = bbX - chainstayLen_svg;
                    const rearDropoutY = bbY - bbDrop_svg;

                    // Front fork dropouts following steering axis down to ground line axle
                    const frontDropoutX = htBottomX + (rearDropoutY - htBottomY) / Math.tan(htRad) + 43 * scaleFactor;
                    const frontDropoutY = rearDropoutY;

                    // Wheel radius (700c wheel with 28-30mm tire is approx 345mm radius)
                    const wheelRadius = 345 * scaleFactor;

                    // Seat Tube Top (Saddle height calculations)
                    const seatTubeAngleRad = (73.5 * Math.PI) / 180;
                    const seatTubeLen = 510 * scaleFactor;
                    const seatTubeTopX = bbX - seatTubeLen * Math.cos(seatTubeAngleRad);
                    const seatTubeTopY = bbY - seatTubeLen * Math.sin(seatTubeAngleRad);

                    // Seat post and saddle
                    const seatPostTopX = seatTubeTopX - 160 * scaleFactor * Math.cos(seatTubeAngleRad);
                    const seatPostTopY = seatTubeTopY - 160 * scaleFactor * Math.sin(seatTubeAngleRad);

                    return (
                      <>
                        {/* 1. Wheels Representation (for context) */}
                        {/* Rear wheel */}
                        <circle cx={rearDropoutX} cy={rearDropoutY} r={wheelRadius} fill="none" stroke="rgba(71, 85, 105, 0.18)" strokeWidth="1.2" />
                        <circle cx={rearDropoutX} cy={rearDropoutY} r={wheelRadius - 5} fill="none" stroke="rgba(71, 85, 105, 0.14)" strokeWidth="2" strokeDasharray="2 6" />
                        <circle cx={rearDropoutX} cy={rearDropoutY} r="2.5" fill="rgba(71, 85, 105, 0.7)" />

                        {/* Front wheel */}
                        <circle cx={frontDropoutX} cy={frontDropoutY} r={wheelRadius} fill="none" stroke="rgba(71, 85, 105, 0.18)" strokeWidth="1.2" />
                        <circle cx={frontDropoutX} cy={frontDropoutY} r={wheelRadius - 5} fill="none" stroke="rgba(71, 85, 105, 0.14)" strokeWidth="2" strokeDasharray="2 6" />
                        <circle cx={frontDropoutX} cy={frontDropoutY} r="2.5" fill="rgba(71, 85, 105, 0.7)" />

                        {/* 2. Bike Frame Structure */}
                        {/* Rear triangle (Chainstay & Seatstay) */}
                        <line x1={rearDropoutX} y1={rearDropoutY} x2={bbX} y2={bbY} stroke="rgba(71, 85, 105, 0.4)" strokeWidth="2" />
                        <line x1={rearDropoutX} y1={rearDropoutY} x2={seatTubeTopX} y2={seatTubeTopY} stroke="rgba(71, 85, 105, 0.35)" strokeWidth="1.5" />

                        {/* Main Triangle filled translucent polygon */}
                        <polygon 
                          points={`${bbX},${bbY} ${seatTubeTopX},${seatTubeTopY} ${hx_svg},${hy_svg} ${htBottomX},${htBottomY}`} 
                          fill="rgba(245, 158, 11, 0.02)" 
                          stroke="none"
                        />

                        {/* Seat Tube */}
                        <line x1={bbX} y1={bbY} x2={seatTubeTopX} y2={seatTubeTopY} stroke="rgba(226, 232, 240, 0.25)" strokeWidth="3.5" strokeLinecap="round" />
                        
                        {/* Seat post */}
                        <line x1={seatTubeTopX} y1={seatTubeTopY} x2={seatPostTopX} y2={seatPostTopY} stroke="rgba(148, 163, 184, 0.45)" strokeWidth="2.5" />
                        
                        {/* Saddle shape path */}
                        <path 
                          d={`M ${seatPostTopX - 10} ${seatPostTopY - 2} h 18 l 4 3 l -8 2 l -14 -1 z`} 
                          fill="#334155" 
                          stroke="#1e293b" 
                          strokeWidth="1" 
                        />

                        {/* Down Tube */}
                        <line x1={bbX} y1={bbY} x2={htBottomX} y2={htBottomY} stroke="rgba(226, 232, 240, 0.25)" strokeWidth="4.5" strokeLinecap="round" />

                        {/* Top Tube */}
                        <line x1={seatTubeTopX} y1={seatTubeTopY} x2={hx_svg} y2={hy_svg} stroke="rgba(226, 232, 240, 0.25)" strokeWidth="3" strokeLinecap="round" />

                        {/* Front Fork (Crown to Dropouts) */}
                        <line x1={htBottomX} y1={htBottomY} x2={frontDropoutX} y2={frontDropoutY} stroke="rgba(148, 163, 184, 0.5)" strokeWidth="2.5" strokeLinecap="round" />

                        {/* 3. Headtube (Caixa de Direção) - Thick bold cylindrical visual */}
                        <g>
                          {/* Main tube body */}
                          <line x1={htBottomX} y1={htBottomY} x2={hx_svg} y2={hy_svg} stroke="#64748b" strokeWidth="6.5" strokeLinecap="round" />
                          <line x1={htBottomX} y1={htBottomY} x2={hx_svg} y2={hy_svg} stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" className="opacity-80" />
                          {/* Top & Bottom caps */}
                          <circle cx={hx_svg} cy={hy_svg} r="4.5" fill="#334155" />
                          <circle cx={htBottomX} cy={htBottomY} r="4.5" fill="#334155" />
                          <text x={hx_svg + 12} y={hy_svg + 15} className="text-[7px] font-mono fill-slate-400 font-bold uppercase tracking-wider">Topo Caixa (Stack/Reach)</text>
                        </g>

                        {/* 4. Spacer Stack Block (Cylindrical rings) */}
                        {spacerStack > 0 && (
                          <g>
                            <line x1={hx_svg} y1={hy_svg} x2={spacerTopX} y2={spacerTopY} stroke="#f59e0b" strokeWidth="6.5" />
                            {/* Segments to look like actual rings */}
                            {spacerStack >= 10 && (
                              <line x1={hx_svg} y1={hy_svg} x2={spacerTopX} y2={spacerTopY} stroke="#1e293b" strokeWidth="6.5" strokeDasharray="1 3" />
                            )}
                          </g>
                        )}

                        {/* 5. Stem (Mesa) - 3D-shaded mechanical component holding handlebar */}
                        <g>
                          {/* Stem body */}
                          <line x1={spacerTopX} y1={spacerTopY} x2={hBarX} y2={hBarY} stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" />
                          <line x1={spacerTopX} y1={spacerTopY} x2={hBarX} y2={hBarY} stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" className="opacity-70" />
                          {/* Stem clamp at steerer */}
                          <circle cx={spacerTopX} cy={spacerTopY} r="4.5" fill="#334155" stroke="#f59e0b" strokeWidth="1" />
                        </g>

                        {/* 6. Handlebar & Controls profile */}
                        {/* Handlebar faceplate bolt circle */}
                        <circle cx={hBarX} cy={hBarY} r="5.5" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
                        
                        {/* Dynamic curly Dropbars for Speed/Road or Flatbars for MTB */}
                        {simulatorBikeType === 'road' ? (
                          <g>
                            {/* Dropbar bend outline */}
                            <path 
                              d={`M ${hBarX} ${hBarY} 
                                 c 8 -4, 15 -1, 17 6 
                                 c 2 7, -2 14, -8 16 
                                 c -5 1, -12 -3, -8 -8`} 
                              fill="none" 
                              stroke="#cbd5e1" 
                              strokeWidth="3.2" 
                              strokeLinecap="round" 
                              className="opacity-90"
                            />
                            {/* Brake hood lever body */}
                            <path 
                              d={`M ${hBarX + 16} ${hBarY + 5} l 4 -6 l -1 -5`} 
                              fill="none" 
                              stroke="#ef4444" 
                              strokeWidth="1.5" 
                              strokeLinecap="round"
                            />
                            <text x={hBarX + 24} y={hBarY - 2} className="text-[7.5px] font-sans font-bold fill-amber-400">Pegada (Hoods)</text>
                          </g>
                        ) : (
                          <g>
                            {/* Flatbar silhouette */}
                            <line x1={hBarX - 10} y1={hBarY - 2} x2={hBarX + 6} y2={hBarY + 4} stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
                            {/* Grip wrap */}
                            <line x1={hBarX - 8} y1={hBarY - 1} x2={hBarX + 2} y2={hBarY + 2} stroke="#334155" strokeWidth="4.2" />
                            {/* Brake lever */}
                            <path d={`M ${hBarX + 5} ${hBarY + 3} l 5 6`} fill="none" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round" />
                            <text x={hBarX + 12} y={hBarY + 12} className="text-[7.5px] font-sans font-bold fill-amber-400">Manopla MTB</text>
                          </g>
                        )}

                        {/* Target Crosshair on Handlebar Center */}
                        <circle cx={hBarX} cy={hBarY} r="8.5" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="2 1.5" className="animate-pulse" />
                        <circle cx={hBarX} cy={hBarY} r="2.5" className="fill-white" />

                        {/* 7. Dimensional Projections & Measure Indicators */}
                        {/* Stack (Vertical projection) */}
                        <line x1={bbX} y1={hy_svg} x2={hx_svg} y2={hy_svg} stroke="rgba(251, 191, 36, 0.15)" strokeWidth="1.2" strokeDasharray="2 2" />
                        <line x1={hx_svg} y1={hy_svg} x2={hx_svg} y2={bbY} stroke="rgba(251, 191, 36, 0.15)" strokeWidth="1.2" strokeDasharray="2 2" />
                        
                        {/* Dynamic measurements guide lines */}
                        <line x1={hBarX} y1={hBarY} x2={hBarX} y2={bbY} stroke="rgba(245, 158, 11, 0.25)" strokeWidth="1" strokeDasharray="3 3" />
                        <line x1={bbX} y1={hBarY} x2={hBarX} y2={hBarY} stroke="rgba(245, 158, 11, 0.25)" strokeWidth="1" strokeDasharray="3 3" />

                        {/* Dimension annotations on chart */}
                        <text x={hBarX + 10} y="225" className="text-[8.5px] font-mono font-bold fill-amber-400">X={geoResults.hx}mm</text>
                        <text x={bbX + 10} y={hBarY - 4} className="text-[8.5px] font-mono font-bold fill-amber-400">Y={geoResults.hy}mm</text>

                        {/* Handlebar Label */}
                        <text x={hBarX} y={hBarY - 14} className="text-[8px] font-sans font-black fill-amber-400 text-center uppercase tracking-wider" textAnchor="middle">Centro Guidão</text>
                        
                        {/* Angle Text */}
                        <text x={spacerTopX - 10} y={spacerTopY - 10} className="text-[7.5px] font-mono fill-slate-400" textAnchor="end">Mesa: {stemAngle}°</text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* Informational guide footer */}
              <div className="mt-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 text-xs flex gap-3 text-amber-200/80 leading-relaxed">
                <Info className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Dica de Fitting de Cockpit:</strong> Mudar de uma mesa de <strong>100mm -6°</strong> para uma de <strong>90mm -17°</strong> reduz o alcance efetivo (X) em aproximadamente 10 mm e reduz a altura (Y) em cerca de 16 mm. Use este simulador para projetar trocas de componentes sem precisar desmontar a bicicleta física do cliente de antemão.
                </p>
              </div>
            </div>
          </>
        )}

        {/* ==================== 2. TIRE PRESSURE OPTIMIZER ==================== */}
        {activeTab === 'pressure' && (
          <>
            {/* Input form */}
            <div className="lg:col-span-5 bg-slate-900/30 backdrop-blur-md rounded-3xl border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-white">
                  <Gauge className="w-5 h-5 text-cyan-400" />
                  <h3 className="font-bold text-sm tracking-wide uppercase font-display">Calculadora de Pressão</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenHelpModal('pressure')}
                  className="w-6 h-6 rounded-full bg-slate-800/60 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-400 flex items-center justify-center transition cursor-pointer"
                  title="Como funciona esta função"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Weight Rider */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Peso do Ciclista (kg)</label>
                  <input 
                    type="number" 
                    value={riderWeight}
                    onChange={(e) => setRiderWeight(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-850 py-2 px-3 text-xs"
                    id="input-rider-weight"
                  />
                </div>
                {/* Weight Bike */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Peso da Bicicleta (kg)</label>
                  <input 
                    type="number" 
                    value={bikeWeight}
                    onChange={(e) => setBikeWeight(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-850 py-2 px-3 text-xs"
                    id="input-bike-weight"
                  />
                </div>
              </div>

              {/* Bike Modality Selection */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Categoria de Bicicleta</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'road', label: 'Speed/Road', desc: 'Asfalto / Fino' },
                    { id: 'gravel', label: 'Gravel', desc: 'Misto / Médio' },
                    { id: 'mtb', label: 'Mountain Bike', desc: 'Trilhas / Largo' }
                  ].map((cat) => {
                    const isSel = tireCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setTireCategory(cat.id as any);
                          // Assign sensible width defaults
                          if (cat.id === 'road') setMeasuredWidth(28);
                          else if (cat.id === 'gravel') setMeasuredWidth(40);
                          else setMeasuredWidth(58); // ~2.3 in
                        }}
                        className={`py-2 px-1 text-center rounded-xl border transition-all cursor-pointer ${isSel ? 'border-cyan-400 bg-cyan-950/30 text-white' : 'border-slate-850 bg-slate-900/10 text-slate-400 hover:text-white'}`}
                        id={`btn-tire-cat-${cat.id}`}
                      >
                        <span className="text-[10px] font-bold block">{cat.label}</span>
                        <span className="text-[8.5px] opacity-70 block">{cat.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Measured Tire Width */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-450">
                    {tireCategory === 'mtb' ? 'Largura Real do Pneu (Polegadas)' : 'Largura Real do Pneu (Medida)'}
                  </span>
                  <span className="text-cyan-400 font-mono font-bold">
                    {getTireWidthDisplay(measuredWidth, tireCategory)}
                  </span>
                </div>
                {tireCategory === 'mtb' ? (
                  <select
                    value={measuredWidth}
                    onChange={(e) => setMeasuredWidth(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-850 text-xs text-slate-200 py-2.5 px-3 rounded-xl focus:outline-none"
                    id="select-mtb-width"
                  >
                    <option value="51">2.00" (51 mm) - MTB XCO Estreito</option>
                    <option value="53">2.10" (53 mm) - MTB XCO Rápido</option>
                    <option value="56">2.20" (56 mm) - MTB XCO / Trail Padrão</option>
                    <option value="57">2.25" (57 mm) - MTB Trail Intermediário</option>
                    <option value="58">2.30" (58 mm) - MTB Trail Moderno</option>
                    <option value="60">2.35" (60 mm) - MTB Downcountry / Trail</option>
                    <option value="61">2.40" (61 mm) - MTB Enduro Largo</option>
                    <option value="64">2.50" (64 mm) - MTB Enduro / DH</option>
                    <option value="66">2.60" (66 mm) - MTB Plus / Downhill</option>
                  </select>
                ) : (
                  <input 
                    type="range" 
                    min={tireCategory === 'road' ? 23 : 32} 
                    max={tireCategory === 'road' ? 35 : 50} 
                    value={measuredWidth} 
                    onChange={(e) => setMeasuredWidth(Number(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                    id="range-measured-width"
                  />
                )}
              </div>

              {/* Inner Rim Width */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-450">Largura Interna do Aro</span>
                  <span className="text-cyan-400 font-mono font-bold">{innerRimWidth} mm</span>
                </div>
                <input 
                  type="range" 
                  min="15" 
                  max="35" 
                  value={innerRimWidth} 
                  onChange={(e) => setInnerRimWidth(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                  id="range-inner-rim-width"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>15 mm (Speed estreito)</span>
                  <span>25 mm (MTB/Gravel Padrão)</span>
                  <span>35 mm (MTB Plus/Largo)</span>
                </div>
              </div>

              {/* Surface condition */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Condição de Superfície Predominante</label>
                <select 
                  value={surfaceType} 
                  onChange={(e) => setSurfaceType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-850 text-xs text-slate-200 py-2.5 px-3 rounded-xl focus:outline-none"
                  id="select-surface-type"
                >
                  <option value="perfect">Asfalto Perfeito / Velódromo (Liso)</option>
                  <option value="coarse">Asfalto Áspero / Rugoso (Comum)</option>
                  <option value="cobbles">Paralelepípedos / Pavimento irregular</option>
                  <option value="gravel">Estrada de Terra batida / Gravel fino</option>
                  <option value="mud">Terra Solta / Lama / Trilha úmida</option>
                </select>
              </div>

              {/* Tubeless Switch */}
              <div className="flex items-center justify-between p-3.5 bg-slate-950/40 rounded-2xl border border-slate-850/60">
                <div>
                  <span className="text-xs font-bold text-white block">Tecnologia Tubeless / Câmara?</span>
                  <span className="text-[10px] text-slate-450 block">Pneus sem câmara rodam com menor pressão.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTubeless(!isTubeless)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isTubeless ? 'bg-cyan-500' : 'bg-slate-800'}`}
                  id="btn-tubeless-toggle"
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${isTubeless ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>

            {/* Results pane */}
            <div className="lg:col-span-7 bg-slate-900/20 backdrop-blur-xs rounded-3xl border border-slate-800/80 p-6 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-sm text-white font-display uppercase tracking-wide border-b border-slate-800 pb-2.5 mb-5">Pressões Recomendadas</h4>

                <div className="grid grid-cols-2 gap-6 mb-6">
                  {/* Front Tire */}
                  <div className="bg-slate-950/60 border border-cyan-500/10 p-5 rounded-2xl text-center relative overflow-hidden group">
                    <div className="absolute top-0 left-0 bg-cyan-500/20 text-cyan-400 font-mono text-[9px] font-bold px-3 py-1 rounded-br-xl uppercase">Pneu Dianteiro</div>
                    <div className="py-4">
                      <strong className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white block">{pressureResults.frontPsi} <span className="text-xs text-slate-400">PSI</span></strong>
                      <span className="text-xs font-semibold text-cyan-400 font-mono mt-1 block">{pressureResults.frontBar} bar</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">Menor pressão na frente melhora a aderência e atenua impactos no guidão.</p>
                  </div>

                  {/* Rear Tire */}
                  <div className="bg-slate-950/60 border border-cyan-500/10 p-5 rounded-2xl text-center relative overflow-hidden group">
                    <div className="absolute top-0 left-0 bg-cyan-500/20 text-cyan-400 font-mono text-[9px] font-bold px-3 py-1 rounded-br-xl uppercase">Pneu Traseiro</div>
                    <div className="py-4">
                      <strong className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white block">{pressureResults.rearPsi} <span className="text-xs text-slate-400">PSI</span></strong>
                      <span className="text-xs font-semibold text-cyan-400 font-mono mt-1 block">{pressureResults.rearBar} bar</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">Maior pressão atrás suporta ~60% do peso corporal e evita furos de impacto.</p>
                  </div>
                </div>

                {/* dynamic tips list */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono block mb-1">Métricas Importantes Consideradas</span>
                  
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <p><strong>Carga Útil do Sistema:</strong> Peso do ciclista ({riderWeight}kg) + bicicleta ({bikeWeight}kg) totalizam <strong>{riderWeight + bikeWeight}kg</strong> distribuídos em proporção de 40% na dianteira e 60% na traseira.</p>
                  </div>

                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <p><strong>Largura Interna do Aro ({innerRimWidth}mm):</strong> Aros modernos e mais largos aumentam o volume de ar efetivo do pneu, permitindo uma redução segura de pressão para maximizar o conforto.</p>
                  </div>

                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <p><strong>Aderência em Curvas:</strong> {isTubeless ? 'O uso de Tubeless permite que você encare trechos acidentados sem risco de "mordida de câmara" (snakebites), operando na faixa ideal de flexão lateral.' : 'Com câmaras de ar convencionais, evite quedas extremas de pressão para anular o risco de furos por esmagamento em quinas.'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl p-4 text-xs text-cyan-300 leading-relaxed flex gap-2">
                <Info className="w-4.5 h-4.5 text-cyan-400 shrink-0 mt-0.5" />
                <p><strong>Biomecânica da Pressão:</strong> Pressão alta demais não é sinônimo de velocidade. Pneus sobreinflados em superfícies ásperas geram vibração excessiva (perdas de histerese), fazendo com que o ciclista gaste mais Watts sustentando o corpo contra as microvibrações do solo.</p>
              </div>
            </div>
          </>
        )}

        {/* ==================== 3. CLEAT TROUBLESHOOTER & CALC ==================== */}
        {activeTab === 'cleats' && (
          <>
            {/* Left selector */}
            <div className="lg:col-span-5 bg-slate-900/30 backdrop-blur-md rounded-3xl border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-white">
                  <Wrench className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-sm tracking-wide uppercase font-display">Ajuste de Sapatilha & Taco</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenHelpModal('cleats')}
                  className="w-6 h-6 rounded-full bg-slate-800/60 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400 flex items-center justify-center transition cursor-pointer"
                  title="Como funciona esta função"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Seleção de Cliente e Sapatilha */}
              <div className="bg-slate-950/40 border border-slate-850 rounded-2xl p-4.5 space-y-3">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Vincular Cliente & Sapatilha
                </label>
                <div className="space-y-2">
                  <select
                    value={selectedClientId}
                    onChange={(e) => handleLoadClientCleat(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium cursor-pointer"
                  >
                    <option value="">-- Selecionar Cliente --</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name} {client.shoeSize ? `(Sapatilha: ${client.shoeSize} BR)` : '(Sem sapatilha no cadastro)'}
                      </option>
                    ))}
                  </select>

                  {selectedClientId && (() => {
                    const client = clients.find(c => c.id === selectedClientId);
                    if (!client) return null;
                    if (!client.shoeSize) {
                      return (
                        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10.5px] rounded-xl p-2.5 flex items-start gap-1.5 leading-relaxed">
                          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>Este cliente não possui o número da sapatilha registrado no cadastro de clientes.</span>
                        </div>
                      );
                    }
                    return (
                      <div className="bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-[10.5px] rounded-xl p-2.5 flex items-start gap-1.5 leading-relaxed">
                        <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Sapatilha Carregada!</p>
                          <p className="opacity-95">Tamanho: {client.shoeSize} BR ({client.shoeSize + 2} EU)</p>
                          <p className="opacity-80 text-[9px] mt-0.5">Recuo do taco calculado automaticamente com base no tamanho do calçado.</p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Cleat offset calculator */}
              <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-850/60 space-y-4">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                  <Sliders className="w-4 h-4" />
                  <span>Posicionamento Biomecânico</span>
                </div>
                <p className="text-[10.5px] text-slate-400 leading-normal">Escolha o tipo de sapatilha e ajuste os tamanhos para calcular o posicionamento ideal do taco.</p>
                
                {/* 1. Sapatilha Type Selector */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tipo de Sapatilha</label>
                  <div className="flex gap-2 p-1 bg-slate-900/60 rounded-xl border border-slate-800/60">
                    <button
                      type="button"
                      onClick={() => setCleatType('road')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${cleatType === 'road' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
                      id="btn-cleat-type-road"
                    >
                      <span>Speed / Road</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCleatType('mtb')}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${cleatType === 'mtb' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
                      id="btn-cleat-type-mtb"
                    >
                      <span>MTB (Off-road)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  {/* 2. Tamanho da Sapatilha (BR/EU) */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-400">Tamanho da Sapatilha</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        {shoeSizeBr} BR <span className="text-slate-500 text-[10px] font-normal mx-0.5">/</span> {shoeSizeBr + 2} EU
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="34" 
                      max="46" 
                      step="1"
                      value={shoeSizeBr} 
                      onChange={(e) => handleShoeSizeChange(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                      id="range-shoe-size"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                      <span>34 BR (36 EU)</span>
                      <span>Pé aprox: {footLength} mm</span>
                      <span>46 BR (48 EU)</span>
                    </div>
                  </div>

                   {/* 3. Distância do Metatarso */}
                  <div className="space-y-1 relative">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">Distância da Ponta ao Dedão (1º Metatarso)</span>
                        <button
                          type="button"
                          onClick={() => setShowMetatarsalHelp(true)}
                          className="text-slate-500 hover:text-emerald-400 p-0.5 rounded transition-all focus:outline-none cursor-pointer flex items-center justify-center"
                          title="Instruções de como medir"
                          id="btn-metatarsal-help-toggle"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-white font-mono">{firstMetatarsal} mm</span>
                    </div>
                    <input 
                      type="range" 
                      min={60}
                      max={Math.round(footLength * 0.35)} 
                      value={firstMetatarsal} 
                      onChange={(e) => setFirstMetatarsal(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                      id="range-first-metatarsal"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                      <span>Mín: {Math.max(60, Math.round(footLength * 0.22))} mm</span>
                      <span>Ajuste Biomecânico</span>
                      <span>Máx: {Math.round(footLength * 0.35)} mm</span>
                    </div>
                  </div>

                  {/* Metatarsal Help Modal Dialog */}
                  {showMetatarsalHelp && (
                    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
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
                            id="btn-close-metatarsal-help"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-[11px] text-slate-300 mb-4 leading-relaxed">
                          Meça a distância em linha reta da ponta do dedo mais longo até a articulação proeminente (osso saltado na lateral interna do pé, abaixo do dedão).
                        </p>

                        {/* Styled SVG Foot Illustration */}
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
                            id="btn-confirm-close"
                          >
                            Entendido
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl text-center">
                  <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-semibold">Recuo do Taco Calculado</span>
                  <strong className="text-lg text-emerald-400 font-black font-mono">{calculatedCleatOffset} mm</strong>
                  <span className="text-[9px] text-slate-400 block mt-0.5">(Distância ideal do taco a partir da ponta da sapatilha)</span>
                </div>
              </div>

              {/* Symptoms selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Selecione uma Dor / Sintoma do Atleta</label>
                <div className="space-y-1.5">
                  {CLEAT_SYMPTOMS.map((sym) => (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => setSelectedSymptom(sym.id)}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs font-semibold transition-all flex justify-between items-center cursor-pointer ${selectedSymptom === sym.id ? 'border-emerald-500 bg-emerald-950/25 text-white' : 'border-slate-850 bg-slate-900/10 text-slate-400 hover:text-white hover:bg-slate-900/30'}`}
                      id={`btn-symptom-${sym.id}`}
                    >
                      <span className="truncate pr-2">{sym.symptom}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Diagnosis results pane with SVG Interactive Shoe visualization */}
            <div className="lg:col-span-7 bg-slate-900/20 backdrop-blur-xs rounded-3xl border border-slate-800/80 p-6 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-sm text-white font-display uppercase tracking-wide border-b border-slate-800 pb-2.5 mb-5">Diagnóstico Biomecânico de Tacos</h4>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Interactive Cleat Visualizer */}
                  <div className="md:col-span-5 bg-slate-950/45 border border-slate-850/60 rounded-2xl p-4 flex flex-col items-center justify-between min-h-[300px]">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 text-center">
                      Sola da Sapatilha ({cleatType === 'road' ? 'Road' : 'MTB'})
                    </span>
                    <div className="w-full flex items-center justify-center p-2 bg-slate-900/15 rounded-xl border border-slate-850/30 max-w-[150px] mx-auto">
                      {cleatType === 'road' ? (
                        /* Road / Speed Shoe Svg representation */
                        <svg viewBox="0 0 100 200" className="w-full h-full max-h-[220px]">
                          {/* Sole of Road shoe */}
                          <path d="M50,15 C25,15 18,35 18,70 C18,105 28,135 32,155 C36,175 42,190 50,190 C58,190 64,175 68,155 C72,135 82,105 82,70 C82,35 75,15 50,15 Z" fill="#0b1329" stroke="#1e293b" strokeWidth="1.5" />
                          
                          {/* Carbon details */}
                          <path d="M26,50 C26,80 32,120 50,120 C68,120 74,80 74,50" fill="none" stroke="#162540" strokeWidth="1" strokeDasharray="3 3" />
                          <circle cx="50" cy="170" r="10" fill="#111827" stroke="#1f2937" strokeWidth="1" />
                          <rect x="46" y="165" width="8" height="10" rx="1.5" fill="#ef4444" opacity="0.8" />

                          {/* Adjustment pocket lines */}
                          <g transform="translate(50, 65)">
                            <line x1="-18" y1="-20" x2="-12" y2="-20" stroke="#475569" strokeWidth="0.8" />
                            <line x1="-16" y1="-15" x2="-12" y2="-15" stroke="#475569" strokeWidth="0.5" />
                            <line x1="-18" y1="-10" x2="-12" y2="-10" stroke="#475569" strokeWidth="0.8" />
                            <line x1="-16" y1="-5" x2="-12" y2="-5" stroke="#475569" strokeWidth="0.5" />
                            <line x1="-20" y1="0" x2="-12" y2="0" stroke="#10b981" strokeWidth="1.2" />
                            <text x="-24" y="2" className="text-[6px] font-mono fill-emerald-400 font-bold" textAnchor="end">0</text>
                            
                            <line x1="-16" y1="5" x2="-12" y2="5" stroke="#475569" strokeWidth="0.5" />
                            <line x1="-18" y1="10" x2="-12" y2="10" stroke="#475569" strokeWidth="0.8" />
                            <line x1="-16" y1="15" x2="-12" y2="15" stroke="#475569" strokeWidth="0.5" />
                            <line x1="-18" y1="20" x2="-12" y2="20" stroke="#475569" strokeWidth="0.8" />

                            <line x1="12" y1="-20" x2="18" y2="-20" stroke="#475569" strokeWidth="0.8" />
                            <line x1="12" y1="-15" x2="16" y2="-15" stroke="#475569" strokeWidth="0.5" />
                            <line x1="12" y1="-10" x2="18" y2="-10" stroke="#475569" strokeWidth="0.8" />
                            <line x1="12" y1="-5" x2="16" y2="-5" stroke="#475569" strokeWidth="0.5" />
                            <line x1="12" y1="0" x2="20" y2="0" stroke="#10b981" strokeWidth="1.2" />
                            <line x1="12" y1="5" x2="16" y2="5" stroke="#475569" strokeWidth="0.5" />
                            <line x1="12" y1="10" x2="18" y2="10" stroke="#475569" strokeWidth="0.8" />
                            <line x1="12" y1="15" x2="16" y2="15" stroke="#475569" strokeWidth="0.5" />
                            <line x1="12" y1="20" x2="18" y2="20" stroke="#475569" strokeWidth="0.8" />
                            
                            {/* Bolt thread holes */}
                            <circle cx="0" cy="-12" r="2.5" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                            <circle cx="-10" cy="12" r="2.5" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                            <circle cx="10" cy="12" r="2.5" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                          </g>

                          {/* Dynamic Road Cleat */}
                          <g transform={`translate(50, ${45 + Math.max(0, Math.min(1, (calculatedCleatOffset - 50) / 60)) * 40})`} className="transition-all duration-300">
                            {/* Cleat body triangular */}
                            <path d="M-14,14 L0,-16 L14,14 C10,18 -10,18 -14,14 Z" fill="#eab308" stroke="#ca8a04" strokeWidth="1.5" />
                            <path d="M-6,8 L0,-6 L6,8 Z" fill="#1e293b" />
                            {/* Color wear pads */}
                            <circle cx="0" cy="-14" r="2.5" fill="#facc15" />
                            <circle cx="-11" cy="11" r="2.5" fill="#facc15" />
                            <circle cx="11" cy="11" r="2.5" fill="#facc15" />
                            <rect x="-2.2" y="-10.2" width="4.4" height="4.4" rx="1" fill="#cbd5e1" />
                            <rect x="-8.2" y="3.8" width="4.4" height="4.4" rx="1" fill="#cbd5e1" />
                            <rect x="3.8" y="3.8" width="4.4" height="4.4" rx="1" fill="#cbd5e1" />
                            
                            {/* Alignment line indicator */}
                            <line x1="-30" y1="0" x2="30" y2="0" stroke="#ef4444" strokeWidth="1" strokeDasharray="2 1" />
                            <rect x="-24" y="-23" width="48" height="9" rx="2" fill="#ef4444/90" />
                            <text x="0" y="-16" className="text-[6px] font-mono fill-white font-bold" textAnchor="middle">{calculatedCleatOffset} mm</text>
                          </g>
                        </svg>
                      ) : (
                        /* MTB Shoe Svg representation */
                        <svg viewBox="0 0 100 200" className="w-full h-full max-h-[220px]">
                          {/* Sole of MTB shoe */}
                          <path d="M50,15 C25,15 18,35 18,70 C18,105 28,135 32,155 C36,175 42,190 50,190 C58,190 64,175 68,155 C72,135 82,105 82,70 C82,35 75,15 50,15 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                          
                          {/* Lugs of rubber */}
                          <path d="M19,30 H24 V45 H19 Z M19,55 H24 V70 H19 Z M19,80 H24 V95 H19 Z" fill="#1e293b" />
                          <path d="M81,30 H76 V45 H81 Z M81,55 H76 V70 H81 Z M81,80 H76 V95 H81 Z" fill="#1e293b" />
                          <path d="M30,160 H38 V175 H30 Z M70,160 H62 V175 H70 Z" fill="#1e293b" />
                          
                          {/* Cleat pocket */}
                          <rect x="38" y="45" width="24" height="40" rx="3.5" fill="#1e293b" stroke="#475569" strokeWidth="1" />
                          <rect x="44" y="52" width="4.5" height="26" rx="1.5" fill="#090d16" />
                          <rect x="51.5" y="52" width="4.5" height="26" rx="1.5" fill="#090d16" />

                          {/* Adjustment scale lines */}
                          <g transform="translate(50, 65)">
                            <line x1="-18" y1="-15" x2="-14" y2="-15" stroke="#94a3b8" strokeWidth="0.8" />
                            <line x1="-18" y1="-10" x2="-14" y2="-10" stroke="#94a3b8" strokeWidth="0.8" />
                            <line x1="-18" y1="-5" x2="-14" y2="-5" stroke="#94a3b8" strokeWidth="0.8" />
                            <line x1="-22" y1="0" x2="-14" y2="0" stroke="#10b981" strokeWidth="1.2" />
                            <text x="-25" y="2" className="text-[6px] font-mono fill-emerald-400 font-bold" textAnchor="end">0</text>
                            
                            <line x1="-18" y1="5" x2="-14" y2="5" stroke="#94a3b8" strokeWidth="0.8" />
                            <line x1="-18" y1="10" x2="-14" y2="10" stroke="#94a3b8" strokeWidth="0.8" />
                            <line x1="-18" y1="15" x2="-14" y2="15" stroke="#94a3b8" strokeWidth="0.8" />
                          </g>

                          {/* Dynamic MTB Cleat */}
                          <g transform={`translate(50, ${45 + Math.max(0, Math.min(1, (calculatedCleatOffset - 50) / 60)) * 40})`} className="transition-all duration-300">
                            {/* SPD Cleat shape */}
                            <path d="M-7,-10 H7 C9,-10 9,-8 9,-5 V5 C9,8 9,10 7,10 H-7 C-9,10 -9,8 -9,5 V-5 C-9,-8 -9,-10 -7,-10 Z" fill="#64748b" stroke="#475569" strokeWidth="1" />
                            <path d="M-5,-10 L0,-13 L5,-10 Z" fill="#475569" />
                            <path d="M-5,10 L0,13 L5,10 Z" fill="#475569" />
                            <rect x="-5.5" y="-5.5" width="11" height="11" rx="2" fill="#0f172a" />
                            <circle cx="-2.5" cy="0" r="1.8" fill="#94a3b8" />
                            <circle cx="2.5" cy="0" r="1.8" fill="#94a3b8" />
                            
                            {/* Alignment line */}
                            <line x1="-30" y1="0" x2="30" y2="0" stroke="#ef4444" strokeWidth="1" strokeDasharray="2 1" />
                            <rect x="-24" y="-23" width="48" height="9" rx="2" fill="#ef4444/90" />
                            <text x="0" y="-16" className="text-[6px] font-mono fill-white font-bold" textAnchor="middle">{calculatedCleatOffset} mm</text>
                          </g>
                        </svg>
                      )}
                    </div>
                    <div className="mt-3 text-center border-t border-slate-900 pt-2.5 w-full">
                      <span className="text-[10px] text-slate-400 block font-bold">Padrão {cleatType === 'road' ? 'Speed/Road 3 Furos' : 'MTB SPD 2 Furos'}</span>
                      <span className="text-[9.5px] text-slate-500 block mt-0.5 leading-normal">
                        O taco se move dinamicamente conforme os ajustes.
                      </span>
                    </div>
                  </div>

                  {/* Diagnostics list details */}
                  <div className="md:col-span-7 flex flex-col justify-between">
                    {selectedSymptom ? (
                      (() => {
                        const matched = CLEAT_SYMPTOMS.find(s => s.id === selectedSymptom);
                        if (!matched) return null;
                        return (
                          <div className="space-y-4 animate-fade-in">
                            {/* Status bar */}
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-red-400 bg-red-950/80 border border-red-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">Severidade {matched.severity}</span>
                              <span className="text-[10px] font-mono text-slate-400">Sintoma: #{matched.id}</span>
                            </div>

                            {/* Title block */}
                            <div className="space-y-1">
                              <h5 className="font-bold text-sm text-white leading-normal">{matched.symptom}</h5>
                              <div className="w-12 h-1 bg-emerald-500 rounded-full"></div>
                            </div>

                            {/* Cause description */}
                            <div className="space-y-1.5 bg-slate-950/60 border border-slate-850/80 p-3.5 rounded-xl">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                                <span>Causa Biomecânica</span>
                              </span>
                              <p className="text-xs text-slate-300 leading-relaxed">{matched.cause}</p>
                            </div>

                            {/* Solution step-by-step */}
                            <div className="space-y-1.5 bg-slate-950/60 border border-emerald-500/10 p-3.5 rounded-xl">
                              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Procedimento de Correção</span>
                              </span>
                              <p className="text-xs text-slate-300 leading-relaxed">{matched.solution}</p>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center py-16 text-slate-500 space-y-3">
                        <HelpCircle className="w-12 h-12 text-slate-700 mx-auto" />
                        <div>
                          <p className="text-xs font-bold">Nenhum sintoma de dor selecionado</p>
                          <p className="text-[11px] mt-0.5 max-w-[280px] mx-auto leading-normal">
                            Selecione uma dor ou queixa biomecânica abaixo do calculador para carregar o protocolo de diagnóstico.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer technical note */}
              <div className="mt-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 text-xs text-emerald-300 leading-relaxed flex gap-2">
                <Info className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                <p><strong>Eixo do Metatarso:</strong> O taco deve ficar centralizado logo abaixo do eixo que conecta o 1º metatarso (osso saliente do dedão) e o 5º metatarso (osso saliente do dedinho). Para ciclistas de longa distância ou que sentem dores, recuar o taco de 4 a 6mm diminui consideravelmente a fadiga muscular periférica na panturrilha.</p>
              </div>
            </div>
          </>
        )}

        {/* ==================== 4. AERODYNAMIC & POWER GAINS ==================== */}
        {activeTab === 'aero' && (
          <>
            {/* Left input */}
            <div className="lg:col-span-5 bg-slate-900/30 backdrop-blur-md rounded-3xl border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-white">
                  <Wind className="w-5 h-5 text-violet-400" />
                  <h3 className="font-bold text-sm tracking-wide uppercase font-display">Aerodinâmica & Potência</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenHelpModal('aero')}
                  className="w-6 h-6 rounded-full bg-slate-800/60 hover:bg-violet-500/20 text-slate-400 hover:text-violet-400 flex items-center justify-center transition cursor-pointer"
                  title="Como funciona esta função"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Target Speed Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Velocidade do Ciclista (Meta)</span>
                  <span className="text-violet-400 font-mono font-bold">{targetSpeed} km/h</span>
                </div>
                <input 
                  type="range" 
                  min="20" 
                  max="55" 
                  step="1"
                  value={targetSpeed} 
                  onChange={(e) => setTargetSpeed(Number(e.target.value))}
                  className="w-full accent-violet-400 cursor-pointer"
                  id="range-target-speed"
                />
              </div>

              {/* Climbing Incline Gradient */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Inclinação de Subida (Gradiente)</span>
                  <span className="text-violet-400 font-mono font-bold">{climbingGradient} %</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="12" 
                  step="1"
                  value={climbingGradient} 
                  onChange={(e) => setClimbingGradient(Number(e.target.value))}
                  className="w-full accent-violet-400 cursor-pointer"
                  id="range-climbing-gradient"
                />
                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                  <span>Plano (0%)</span>
                  <span>Falso Plano (2-3%)</span>
                  <span>Subida Íngreme (6-12%)</span>
                </div>
              </div>

              {/* Position selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Posição Biomecânica do Ciclista</label>
                <div className="space-y-2">
                  {[
                    { id: 'hoods', label: 'Tops / Hoods (Manetes)', desc: 'Posição padrão de cruzeiro', cda: 'CdA ~ 0.38 - 0.40' },
                    { id: 'drops', label: 'Drops (Guidão Baixo)', desc: 'Braços dobrados na curva do guidão', cda: 'CdA ~ 0.30 - 0.32' },
                    { id: 'aero', label: 'Clip Aero (Guidão Triatleta)', desc: 'Cotovelos apoiados e alinhados', cda: 'CdA ~ 0.23 - 0.25' }
                  ].map((pos) => {
                    const isSel = aeroPosition === pos.id;
                    return (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => setAeroPosition(pos.id as any)}
                        className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${isSel ? 'border-violet-500 bg-violet-950/25 text-white' : 'border-slate-850 bg-slate-900/10 text-slate-400 hover:text-white hover:bg-slate-900/30'}`}
                        id={`btn-aero-pos-${pos.id}`}
                      >
                        <div>
                          <span className="text-xs font-bold block">{pos.label}</span>
                          <span className="text-[10px] opacity-70 block text-slate-400">{pos.desc}</span>
                        </div>
                        <span className="font-mono text-[10px] text-violet-400 font-semibold">{pos.cda}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* System total weight */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-400">Peso do Sistema (Atleta + Bike)</span>
                  <span className="text-violet-400 font-mono font-bold">{totalSystemWeight} kg</span>
                </div>
                <input 
                  type="range" 
                  min="55" 
                  max="120" 
                  value={totalSystemWeight} 
                  onChange={(e) => setTotalSystemWeight(Number(e.target.value))}
                  className="w-full accent-violet-400 cursor-pointer"
                  id="range-system-weight"
                />
              </div>
            </div>

            {/* Results pane */}
            <div className="lg:col-span-7 bg-slate-900/20 backdrop-blur-xs rounded-3xl border border-slate-800/80 p-6 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-sm text-white font-display uppercase tracking-wide border-b border-slate-800 pb-2.5 mb-5">Resultados Físicos de Potência</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  {/* Power estimate */}
                  <div className="bg-slate-950/60 border border-violet-500/10 p-5 rounded-2xl text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Potência Necessária Estimada</span>
                    <strong className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white block mt-2">{aeroResults.power} <span className="text-xs text-slate-400">Watts</span></strong>
                    <span className="text-[10.5px] text-slate-400 mt-1 block">Para manter {targetSpeed} km/h</span>
                  </div>

                  {/* Savings stats */}
                  <div className="bg-slate-950/60 border border-violet-500/10 p-5 rounded-2xl text-center flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider block flex items-center justify-center gap-1">
                      <Zap className="w-3.5 h-3.5 fill-violet-400" />
                      <span>Ganhos Estimados</span>
                    </span>
                    <div className="mt-2.5">
                      <strong className="text-2xl font-black text-emerald-400 font-mono">-{aeroResults.savings} W</strong>
                      <span className="text-xs text-slate-400 block mt-0.5">Economizados em relação à pegada alta</span>
                      <strong className="text-sm font-bold text-slate-300 block mt-1">~{aeroResults.timeSaved} minutos mais rápido</strong>
                      <span className="text-[9.5px] text-slate-500 block">em um percurso de 40 km</span>
                    </div>
                  </div>
                </div>

                {/* Force Distribution chart-like stats */}
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono block mb-1">Distribuição da Resistência Física</span>
                  
                  {/* Aero Drag Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-350 flex items-center gap-1">
                        <Wind className="w-3.5 h-3.5 text-violet-400" />
                        <span>Resistência do Ar (Arrasto Aero)</span>
                      </span>
                      <span className="font-mono text-violet-400">{aeroResults.aeroFraction}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                      <div className="bg-violet-500 h-full rounded-full transition-all duration-300" style={{ width: `${aeroResults.aeroFraction}%` }}></div>
                    </div>
                  </div>

                  {/* Gravity Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-350 flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-red-400" />
                        <span>Resistência da Gravidade (Subida)</span>
                      </span>
                      <span className="font-mono text-red-400">{aeroResults.gravityFraction}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full rounded-full transition-all duration-300" style={{ width: `${aeroResults.gravityFraction}%` }}></div>
                    </div>
                  </div>

                  {/* Roll Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-350 flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-amber-400" />
                        <span>Resistência de Rolagem (Atrito Pneu/Solo)</span>
                      </span>
                      <span className="font-mono text-amber-400">{aeroResults.rollFraction}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full transition-all duration-300" style={{ width: `${aeroResults.rollFraction}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 bg-violet-500/5 border border-violet-500/10 rounded-2xl p-4 text-xs text-violet-300 leading-relaxed flex gap-2">
                <Info className="w-4.5 h-4.5 text-violet-400 shrink-0 mt-0.5" />
                <p><strong>A Física do Ciclismo:</strong> No asfalto plano, a partir de **24 km/h**, mais de **80%** de toda a sua energia é gasta exclusivamente para vencer a barreira aerodinâmica do ar. Por isso, pequenas melhorias biomecânicas na inclinação do tronco e no posicionamento dos braços (mantendo os cotovelos flexionados para dentro) trazem muito mais velocidade real do que investir em peças de carbono ultraleves.</p>
              </div>
            </div>
          </>
        )}

        {/* ==================== 5. FRAME SIZE CALCULATOR ==================== */}
        {activeTab === 'frameSize' && (() => {
          const trunk = Math.max(20, userHeight - userInseam);
          const saddleHeight = Math.round((userInseam * 0.883) * 10) / 10;
          const roadSeatTube = Math.max(30, Math.round((userInseam - 19) * 10) / 10);
          const roadTopTube = Math.max(35, Math.round(((trunk + userForearm) / 2 - 20.04) * 100) / 100);
          const mtbSeatTube = Math.max(12, Math.round(((userInseam - 31.4) / 2.54) * 10) / 10);
          const mtbTopTube = Math.max(38, Math.round((roadTopTube + 2.0) * 100) / 100);

          const getRoadSizeLabel = (st: number) => {
            if (st < 49) return 'XP (46-48) / XS';
            if (st <= 51.5) return 'P (49-51) / S';
            if (st <= 54.5) return 'M (52-54) / M';
            if (st <= 57.5) return 'G (55-57) / L';
            if (st <= 60.5) return 'GG (58-60) / XL';
            return 'GGG (61+) / XXL';
          };

          const getMtbSizeLabel = (st: number) => {
            if (st < 15) return 'PP (13-14") / XS';
            if (st <= 16.5) return 'P (15-16") / S';
            if (st <= 18.5) return 'M (17-18") / M';
            if (st <= 20.5) return 'G (19-20") / L';
            return 'GG (21"+) / XL';
          };

          return (
            <>
              {/* Left Column: Input measurements & Human Illustration */}
              <div className="lg:col-span-5 bg-slate-900/30 backdrop-blur-md rounded-3xl border border-slate-800 p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 text-white">
                    <Bike className="w-5 h-5 text-orange-400" />
                    <h3 className="font-bold text-sm tracking-wide uppercase font-display">Medidas de Entrada</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenHelpModal('frameSize')}
                    className="w-6 h-6 rounded-full bg-slate-800/60 hover:bg-orange-500/20 text-slate-400 hover:text-orange-400 flex items-center justify-center transition cursor-pointer"
                    title="Como funciona esta função"
                  >
                    <HelpCircle className="w-4 h-4" />
                  </button>
                </div>

                {/* Presets Row */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Exemplos Rápidos</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Compacto', h: 162, i: 70, f: 31 },
                      { label: 'Exemplo (Sportix)', h: 170, i: 70.5, f: 32 },
                      { label: 'Atleta Alto', h: 185, i: 84, f: 37 }
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setUserHeight(preset.h);
                          setUserInseam(preset.i);
                          setUserForearm(preset.f);
                        }}
                        className="bg-slate-800/40 hover:bg-orange-500/10 hover:text-orange-400 text-slate-300 border border-slate-800 hover:border-orange-500/30 text-[10px] font-bold py-1.5 px-2 rounded-xl transition cursor-pointer text-center"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Altura Input */}
                <div 
                  className="space-y-1.5"
                  onMouseEnter={() => setHoveredMeasurement('height')}
                  onMouseLeave={() => setHoveredMeasurement(null)}
                >
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded bg-slate-800 text-[10px] text-orange-400 flex items-center justify-center font-bold font-mono">1</span>
                      <span>Altura do Ciclista</span>
                    </span>
                    <span className="text-orange-400 font-mono font-bold">{userHeight} cm</span>
                  </div>
                  <div className="flex gap-3">
                    <input 
                      type="range" 
                      min="140" 
                      max="210" 
                      step="1"
                      value={userHeight} 
                      onChange={(e) => setUserHeight(Number(e.target.value))}
                      className="w-full accent-orange-400 cursor-pointer"
                      id="range-user-height"
                    />
                  </div>
                </div>

                {/* Cavalo Input */}
                <div 
                  className="space-y-1.5"
                  onMouseEnter={() => setHoveredMeasurement('inseam')}
                  onMouseLeave={() => setHoveredMeasurement(null)}
                >
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded bg-slate-800 text-[10px] text-orange-400 flex items-center justify-center font-bold font-mono">2</span>
                      <span>Altura do Cavalo (Crotch)</span>
                    </span>
                    <span className="text-orange-400 font-mono font-bold">{userInseam} cm</span>
                  </div>
                  <div className="flex gap-3">
                    <input 
                      type="range" 
                      min="60" 
                      max="105" 
                      step="0.5"
                      value={userInseam} 
                      onChange={(e) => setUserInseam(Number(e.target.value))}
                      className="w-full accent-orange-400 cursor-pointer"
                      id="range-user-inseam"
                    />
                  </div>
                </div>

                {/* Antebraço Input */}
                <div 
                  className="space-y-1.5"
                  onMouseEnter={() => setHoveredMeasurement('forearm')}
                  onMouseLeave={() => setHoveredMeasurement(null)}
                >
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <span className="w-4 h-4 rounded bg-slate-800 text-[10px] text-orange-400 flex items-center justify-center font-bold font-mono">3</span>
                      <span>Comprimento do Antebraço</span>
                    </span>
                    <span className="text-orange-400 font-mono font-bold">{userForearm} cm</span>
                  </div>
                  <div className="flex gap-3">
                    <input 
                      type="range" 
                      min="25" 
                      max="48" 
                      step="0.5"
                      value={userForearm} 
                      onChange={(e) => setUserForearm(Number(e.target.value))}
                      className="w-full accent-orange-400 cursor-pointer"
                      id="range-user-forearm"
                    />
                  </div>
                </div>

                {/* High Tech Human Measurement Guides (Pure SVG Vector) */}
                <div className="bg-slate-950/40 rounded-2xl p-4 border border-slate-850 flex flex-col items-center">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-3">Diagrama de Medição Corporal</span>
                  <div className="w-full max-w-[200px] aspect-[3/4] relative flex items-center justify-center overflow-hidden rounded-2xl bg-slate-900/10 p-2">
                    <svg viewBox="0 0 100 120" className="w-full h-full text-slate-700">
                      {/* Human Body Silhouette representation */}
                      {/* Head */}
                      <circle cx="50" cy="18" r="8" className="fill-slate-900/40 stroke-slate-700" strokeWidth="1.2" />
                      {/* Neck */}
                      <rect x="48" y="26" width="4" height="4" className="fill-slate-900/40 stroke-slate-700" strokeWidth="1.2" />
                      {/* Torso */}
                      <path d="M38 32 H62 L59 70 H41 Z" className="fill-slate-900/30 stroke-slate-700" strokeWidth="1.2" />
                      {/* Left Arm (folded slightly) */}
                      <path d="M38 32 L26 50 L20 46" fill="none" className="stroke-slate-700" strokeWidth="1.5" />
                      {/* Right Arm (bent at 90 deg representing measurement) */}
                      <path d="M62 32 L74 46 L86 46" fill="none" className="stroke-slate-700" strokeWidth="1.5" />
                      
                      {/* Legs */}
                      <path d="M43 70 L39 110 H44 L47 80 L50 80 L53 80 L56 110 H61 L57 70 Z" className="fill-slate-900/30 stroke-slate-700" strokeWidth="1.2" />

                      {/* Measurement Guides Overlay (Dynamic) */}
                      {/* Guide 1: Altura */}
                      <line 
                        x1="12" y1="10" x2="12" y2="110" 
                        className={`stroke-orange-400 transition-all duration-300 ${hoveredMeasurement === 'height' ? 'stroke-[2] opacity-100' : 'stroke-[1.2] opacity-40'}`} 
                        strokeDasharray="2.5"
                      />
                      <circle cx="12" cy="10" r="2" className={`fill-orange-400 transition-all duration-300 ${hoveredMeasurement === 'height' ? 'r-[2.5]' : ''}`} />
                      <circle cx="12" cy="110" r="2" className={`fill-orange-400 transition-all duration-300 ${hoveredMeasurement === 'height' ? 'r-[2.5]' : ''}`} />
                      <g className="transition-all duration-300">
                        <rect x="7" y="55" width="10" height="10" rx="2.5" className="fill-slate-950/90 stroke-orange-500/50" strokeWidth="1" />
                        <text x="12" y="62.5" className="text-[7px] font-mono font-bold fill-orange-400" textAnchor="middle">1</text>
                      </g>

                      {/* Guide 2: Cavalo */}
                      <line 
                        x1="48" y1="70" x2="48" y2="110" 
                        className={`stroke-orange-400 transition-all duration-300 ${hoveredMeasurement === 'inseam' ? 'stroke-[2] opacity-100' : 'stroke-[1.2] opacity-40'}`} 
                        strokeDasharray="2.5"
                      />
                      <circle cx="48" cy="70" r="2" className={`fill-orange-400 transition-all duration-300 ${hoveredMeasurement === 'inseam' ? 'r-[2.5]' : ''}`} />
                      <circle cx="48" cy="110" r="2" className={`fill-orange-400 transition-all duration-300 ${hoveredMeasurement === 'inseam' ? 'r-[2.5]' : ''}`} />
                      <g className="transition-all duration-300">
                        <rect x="43" y="85" width="10" height="10" rx="2.5" className="fill-slate-950/90 stroke-orange-500/50" strokeWidth="1" />
                        <text x="48" y="92.5" className="text-[7px] font-mono font-bold fill-orange-400" textAnchor="middle">2</text>
                      </g>

                      {/* Guide 3: Antebraço */}
                      <line 
                        x1="74" y1="46" x2="86" y2="46" 
                        className={`stroke-orange-400 transition-all duration-300 ${hoveredMeasurement === 'forearm' ? 'stroke-[2] opacity-100' : 'stroke-[1.2] opacity-40'}`} 
                        strokeDasharray="2.5"
                      />
                      <circle cx="74" cy="46" r="2" className={`fill-orange-400 transition-all duration-300 ${hoveredMeasurement === 'forearm' ? 'r-[2.5]' : ''}`} />
                      <circle cx="86" cy="46" r="2" className={`fill-orange-400 transition-all duration-300 ${hoveredMeasurement === 'forearm' ? 'r-[2.5]' : ''}`} />
                      <g className="transition-all duration-300">
                        <rect x="75" y="31" width="10" height="10" rx="2.5" className="fill-slate-950/90 stroke-orange-500/50" strokeWidth="1" />
                        <text x="80" y="38.5" className="text-[7px] font-mono font-bold fill-orange-400" textAnchor="middle">3</text>
                      </g>
                    </svg>
                  </div>
                  
                  {/* Explanatory description card based on hovered measurement */}
                  <div className="mt-3 bg-slate-900/50 border border-slate-850 p-2.5 rounded-xl w-full text-[10px] text-slate-300 leading-relaxed text-center min-h-[50px] flex items-center justify-center">
                    {hoveredMeasurement === 'height' && (
                      <p><strong>1. Altura:</strong> Em pé, descalço, com calcanhares juntos e costas na parede. Meça do topo da cabeça ao chão.</p>
                    )}
                    {hoveredMeasurement === 'inseam' && (
                      <p><strong>2. Cavalo (Inseam):</strong> Descalço, pernas levemente afastadas. Segure uma régua ou livro firme no gancho e meça até o chão.</p>
                    )}
                    {hoveredMeasurement === 'forearm' && (
                      <p><strong>3. Antebraço:</strong> Com o cotovelo dobrado a 90°, meça da ponta do cotovelo até o centro do punho fechado.</p>
                    )}
                    {!hoveredMeasurement && (
                      <span className="text-slate-400 italic">Passe o mouse sobre as medidas para ver instruções detalhadas de medição.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: Calculated frames sizing & schematic representation */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* 1. Road Bicycle Card */}
                <div className="bg-slate-900/20 backdrop-blur-xs rounded-3xl border border-slate-800/80 p-6 flex flex-col md:flex-row gap-6 items-stretch">
                  <div className="flex-1 space-y-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-bold font-mono tracking-wider uppercase">Estrada / Speed</span>
                        <span className="text-[11px] text-slate-500">Geometria Clássica</span>
                      </div>
                      <h4 className="text-xl font-bold text-white font-display mt-2">Recomendação Road</h4>
                      <p className="text-xs text-slate-450 leading-relaxed mt-1">Quadro otimizado para asfalto, conforto e velocidade em longas distâncias.</p>
                    </div>

                    <div className="bg-slate-950/40 rounded-2xl p-4 border border-slate-850 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Tamanho Recomendado:</span>
                        <strong className="text-sm text-cyan-400 font-bold font-mono">{getRoadSizeLabel(roadSeatTube)}</strong>
                      </div>
                      <div className="border-t border-slate-850/60 my-2 pt-2 space-y-1.5 font-mono text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Altura do Selim (A):</span>
                          <span className="text-white font-bold">{saddleHeight} cm</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Top Tube Efetivo (T):</span>
                          <span className="text-white font-bold">{roadTopTube} cm</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Seat Tube (S):</span>
                          <span className="text-white font-bold">{roadSeatTube} cm</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Road Bike Frame SVG Graphic representation */}
                  <div className="w-full md:w-[220px] shrink-0 bg-slate-950/25 rounded-2xl p-4 border border-slate-850/40 flex flex-col items-center justify-center relative">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Esquema do Quadro</span>
                    <div className="w-full aspect-[4/3] flex items-center justify-center">
                      <svg viewBox="0 0 100 80" className="w-full h-full text-slate-600">
                        {/* Rear wheel */}
                        <circle cx="20" cy="55" r="14" fill="none" className="stroke-slate-800" strokeWidth="1" />
                        {/* Front wheel */}
                        <circle cx="80" cy="55" r="14" fill="none" className="stroke-slate-800" strokeWidth="1" />
                        
                        {/* Frame lines */}
                        {/* Seatstays */}
                        <line x1="20" y1="55" x2="38" y2="28" className="stroke-slate-600 stroke-[1.2]" />
                        {/* Chainstays */}
                        <line x1="20" y1="55" x2="45" y2="55" className="stroke-slate-600 stroke-[1.2]" />
                        {/* Downtube */}
                        <line x1="45" y1="55" x2="68" y2="24" className="stroke-slate-600 stroke-[1.2]" />
                        {/* Headtube */}
                        <line x1="65" y1="28" x2="68" y2="24" className="stroke-slate-600 stroke-[1.2]" />
                        {/* Fork */}
                        <line x1="68" y1="24" x2="80" y2="55" className="stroke-slate-600 stroke-[1.2]" />

                        {/* Highlighted/Measured tubes */}
                        {/* Seat tube (S) */}
                        <line x1="45" y1="55" x2="38" y2="28" className="stroke-cyan-400 stroke-[2]" />
                        {/* Top tube (T) */}
                        <line x1="38" y1="28" x2="65" y2="28" className="stroke-amber-400 stroke-[2]" />
                        {/* Saddle Height Line (A) */}
                        <line x1="45" y1="55" x2="35" y2="17" className="stroke-amber-400 stroke-[1.2]" strokeDasharray="1.5 1.5" />
                        
                        {/* Saddle shape */}
                        <path d="M28 17 H38 L40 19 Z" className="fill-amber-400" />
                        {/* Handlebar & Stem */}
                        <path d="M65 28 L72 26" fill="none" className="stroke-slate-500 stroke-[1.5]" />
                        <path d="M72 26 C75 26, 76 32, 72 34" fill="none" className="stroke-slate-500 stroke-[1.2]" />

                        {/* Bottom bracket dot */}
                        <circle cx="45" cy="55" r="2.5" className="fill-orange-400" />

                        {/* Labels and Lines indicators */}
                        {/* Dimension S */}
                        <text x="32" y="44" className="text-[7.5px] fill-cyan-400 font-mono font-bold" textAnchor="end">S: {roadSeatTube}cm</text>
                        {/* Dimension T */}
                        <text x="51.5" y="23" className="text-[7.5px] fill-amber-400 font-mono font-bold" textAnchor="middle">T: {roadTopTube}cm</text>
                        {/* Dimension A (Saddle Height) */}
                        <text x="25" y="14" className="text-[7.5px] fill-amber-400 font-mono font-bold" textAnchor="start">A: {saddleHeight}cm</text>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 2. Mountain Bike Card */}
                <div className="bg-slate-900/20 backdrop-blur-xs rounded-3xl border border-slate-800/80 p-6 flex flex-col md:flex-row gap-6 items-stretch">
                  <div className="flex-1 space-y-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 text-orange-400 text-[10px] font-bold font-mono tracking-wider uppercase">Mountain Bike / MTB</span>
                        <span className="text-[11px] text-slate-500">Geometria Off-road</span>
                      </div>
                      <h4 className="text-xl font-bold text-white font-display mt-2">Recomendação MTB</h4>
                      <p className="text-xs text-slate-450 leading-relaxed mt-1">Quadro dimensionado em polegadas para maior controle, estabilidade e absorção em trilhas técnicas.</p>
                    </div>

                    <div className="bg-slate-950/40 rounded-2xl p-4 border border-slate-850 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Tamanho Recomendado:</span>
                        <strong className="text-sm text-orange-400 font-bold font-mono">{getMtbSizeLabel(mtbSeatTube)}</strong>
                      </div>
                      <div className="border-t border-slate-850/60 my-2 pt-2 space-y-1.5 font-mono text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Altura do Selim (A):</span>
                          <span className="text-white font-bold">{saddleHeight} cm</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Top Tube Efetivo (T):</span>
                          <span className="text-white font-bold">{mtbTopTube} cm</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Seat Tube (S):</span>
                          <span className="text-white font-bold">{mtbSeatTube} pol (inches)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* MTB Bike Frame SVG Graphic representation */}
                  <div className="w-full md:w-[220px] shrink-0 bg-slate-950/25 rounded-2xl p-4 border border-slate-850/40 flex flex-col items-center justify-center relative">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Esquema do Quadro</span>
                    <div className="w-full aspect-[4/3] flex items-center justify-center">
                      <svg viewBox="0 0 100 80" className="w-full h-full text-slate-600">
                        {/* Rear wheel */}
                        <circle cx="20" cy="55" r="14" fill="none" className="stroke-slate-800" strokeWidth="1" />
                        {/* Front wheel */}
                        <circle cx="80" cy="55" r="14" fill="none" className="stroke-slate-800" strokeWidth="1" />
                        
                        {/* Frame lines */}
                        {/* Seatstays */}
                        <line x1="20" y1="55" x2="36" y2="32" className="stroke-slate-600 stroke-[1.2]" />
                        {/* Chainstays */}
                        <line x1="20" y1="55" x2="45" y2="55" className="stroke-slate-600 stroke-[1.2]" />
                        {/* Downtube */}
                        <line x1="45" y1="55" x2="68" y2="22" className="stroke-slate-600 stroke-[1.2]" />
                        {/* Headtube */}
                        <line x1="65" y1="24" x2="68" y2="22" className="stroke-slate-600 stroke-[1.2]" />
                        
                        {/* MTB Suspension Fork */}
                        <line x1="68" y1="22" x2="80" y2="55" className="stroke-slate-600 stroke-[1.2]" />
                        <line x1="74" y1="36" x2="80" y2="55" className="stroke-slate-500 stroke-[2]" />
                        <line x1="72" y1="36" x2="76" y2="36" className="stroke-slate-400 stroke-[2]" />

                        {/* Highlighted/Measured tubes */}
                        {/* Seat tube (S) */}
                        <line x1="45" y1="55" x2="36" y2="32" className="stroke-orange-400 stroke-[2]" />
                        {/* Top tube (T) */}
                        <line x1="36" y1="32" x2="65" y2="24" className="stroke-cyan-400 stroke-[2]" />
                        {/* Saddle Height Line (A) */}
                        <line x1="45" y1="55" x2="32" y2="19" className="stroke-amber-400 stroke-[1.2]" strokeDasharray="1.5 1.5" />
                        
                        {/* Saddle shape */}
                        <path d="M25 19 H35 L37 21 Z" className="fill-amber-400" />
                        {/* Handlebar & Stem */}
                        <path d="M65 24 L72 21" fill="none" className="stroke-slate-500 stroke-[1.5]" />
                        <circle cx="72" cy="21" r="1.2" className="fill-slate-400" />

                        {/* Bottom bracket dot */}
                        <circle cx="45" cy="55" r="2.5" className="fill-cyan-400" />

                        {/* Labels and Lines indicators */}
                        {/* Dimension S */}
                        <text x="30" y="48" className="text-[7.5px] fill-orange-400 font-mono font-bold" textAnchor="end">S: {mtbSeatTube}"</text>
                        {/* Dimension T */}
                        <text x="50" y="21" className="text-[7.5px] fill-cyan-400 font-mono font-bold" textAnchor="middle">T: {mtbTopTube}cm</text>
                        {/* Dimension A (Saddle Height) */}
                        <text x="24" y="15" className="text-[7.5px] fill-amber-400 font-mono font-bold" textAnchor="start">A: {saddleHeight}cm</text>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Interpretation tips */}
                <div className="bg-orange-500/5 border border-orange-500/10 rounded-2xl p-4 text-xs text-orange-300 leading-relaxed flex gap-2">
                  <Info className="w-4.5 h-4.5 text-orange-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold mb-1">Como interpretar os resultados:</p>
                    <p><strong>Ajuste Fino:</strong> Se a sua medida calculada de quadro estiver no limite entre dois tamanhos (ex: entre P e M), a regra geral é: escolha o quadro <strong>menor</strong> para obter uma pilotagem mais ágil, agressiva e leve, ou o quadro <strong>maior</strong> se preferir uma postura mais ereta, estável e confortável.</p>
                  </div>
                </div>
              </div>
            </>
          );
        })()}

      </div>

      {/* Help Explanations Modal */}
      {openHelpModal && (() => {
        const modalData = HELP_CONTENTS[openHelpModal];
        const ModalIcon = modalData.icon;
        return (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all animate-fade-in" id="help-explanation-modal">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
              <button
                type="button"
                onClick={() => setOpenHelpModal(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800/55 hover:bg-slate-800 p-2 rounded-xl transition cursor-pointer"
                id="close-help-modal-btn"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-6 border-b border-slate-850 pb-4">
                <div className="p-2 rounded-xl bg-slate-950/50">
                  <ModalIcon className={`w-6 h-6 ${modalData.color}`} />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white font-display">{modalData.title}</h3>
              </div>

              <div className="space-y-5">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">O que faz</span>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{modalData.whatItDoes}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">Como funciona</span>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{modalData.howItWorks}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">Interface &amp; Aparência</span>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{modalData.appearance}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenHelpModal(null)}
                className="w-full mt-6 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs py-3 rounded-xl transition uppercase tracking-wider cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        );
      })()}

      {/* Cockpit Adjustments Measurement Help Modal */}
      {activeCockpitHelp && (() => {
        const helpDataMap = {
          stack: {
            title: "Como medir o Stack do Quadro",
            desc: "O Stack é a distância vertical real medida do centro do movimento central (BB) até a linha horizontal que cruza o topo do headtube (caixa de direção).",
            tip: "Dica: Você pode medir isso encostando a roda traseira da bicicleta em uma parede e tirando a distância do chão até o headtube, subtraindo a altura do movimento central em relação ao chão.",
            svg: (
              <svg viewBox="0 0 160 120" className="w-full h-32 text-slate-500">
                {/* Frame outline */}
                <path d="M 30 90 L 60 90 L 105 35 L 55 45 Z" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                <line x1="60" y1="90" x2="105" y2="35" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                {/* BB point */}
                <circle cx="60" cy="90" r="4" fill="#22d3ee" />
                <text x="60" y="102" className="text-[6px] fill-cyan-400 font-mono" textAnchor="middle">Movimento Central (BB)</text>
                {/* Headtube top */}
                <circle cx="105" cy="35" r="3" fill="#fbbf24" />
                {/* Lines */}
                <line x1="50" y1="90" x2="120" y2="90" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="90" y1="35" x2="120" y2="35" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="2 2" />
                {/* Vertical measure line */}
                <line x1="115" y1="90" x2="115" y2="35" stroke="#fbbf24" strokeWidth="1.5" />
                <polygon points="115,35 113,40 117,40" fill="#fbbf24" />
                <polygon points="115,90 113,85 117,85" fill="#fbbf24" />
                <text x="122" y="65" className="text-[8px] font-bold fill-amber-400 font-mono">Stack (Y)</text>
              </svg>
            )
          },
          reach: {
            title: "Como medir o Reach do Quadro",
            desc: "O Reach é o alcance horizontal do quadro, medido de forma perpendicular do centro do movimento central (BB) até uma linha vertical virtual que cruza o centro do topo do headtube.",
            tip: "Dica: É o indicador mais confiável do tamanho e comprimento de uma bicicleta, pois não é afetado pela altura ou inclinação do selim.",
            svg: (
              <svg viewBox="0 0 160 120" className="w-full h-32 text-slate-500">
                {/* Frame outline */}
                <path d="M 30 90 L 60 90 L 105 35 L 55 45 Z" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                <line x1="60" y1="90" x2="105" y2="35" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                {/* BB point */}
                <circle cx="60" cy="90" r="4" fill="#22d3ee" />
                {/* Lines */}
                <line x1="60" y1="95" x2="60" y2="30" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="105" y1="95" x2="105" y2="30" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="2 2" />
                {/* Horizontal measure line */}
                <line x1="60" y1="35" x2="105" y2="35" stroke="#fbbf24" strokeWidth="1.5" />
                <polygon points="60,35 65,33 65,37" fill="#fbbf24" />
                <polygon points="105,35 100,33 100,37" fill="#fbbf24" />
                <text x="82.5" y="28" className="text-[8px] font-bold fill-amber-400 font-mono" textAnchor="middle">Reach (X)</text>
                <text x="60" y="102" className="text-[6px] fill-cyan-400 font-mono" textAnchor="middle">Alinhamento BB</text>
              </svg>
            )
          },
          spacers: {
            title: "Espaçadores Sob a Mesa",
            desc: "Os espaçadores são anéis redondos (de carbono ou alumínio) instalados na espiga do garfo, entre a caixa de direção e a mesa.",
            tip: "Medição: Use uma régua para medir a altura total combinada de todos os anéis abaixo da mesa. Geralmente varia de 0mm até um limite seguro de 40mm ou 50mm.",
            svg: (
              <svg viewBox="0 0 160 120" className="w-full h-32 text-slate-500">
                {/* Headtube outline */}
                <rect x="55" y="70" width="30" height="40" rx="3" fill="#1e293b" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                {/* Steerer tube inside */}
                <rect x="62" y="25" width="16" height="50" fill="#334155" />
                {/* Spacers */}
                <rect x="58" y="52" width="24" height="18" fill="#fbbf24" rx="1.5" />
                <line x1="58" y1="58" x2="82" y2="58" stroke="#1e293b" strokeWidth="1" />
                <line x1="58" y1="64" x2="82" y2="64" stroke="#1e293b" strokeWidth="1" />
                {/* Stem clamped above spacers */}
                <path d="M 60 28 L 80 28 L 120 40 L 120 52 L 78 46 L 78 52 L 60 52 Z" fill="#475569" />
                {/* Dimension line */}
                <line x1="92" y1="70" x2="92" y2="52" stroke="#fbbf24" strokeWidth="1.5" />
                <polygon points="92,52 90,56 94,56" fill="#fbbf24" />
                <polygon points="92,70 90,66 94,66" fill="#fbbf24" />
                <text x="98" y="64" className="text-[7.5px] font-bold fill-amber-400 font-mono">Altura dos Espaçadores</text>
                <text x="70" y="94" className="text-[6.5px] fill-slate-400 font-bold" textAnchor="middle">Caixa de Direção</text>
              </svg>
            )
          },
          stemLength: {
            title: "Como medir o Comprimento da Mesa (Stem)",
            desc: "O comprimento da mesa deve ser medido de centro a centro, seguindo o eixo principal da peça: desde o centro do parafuso da espiga do garfo até o centro do guidão.",
            tip: "Atenção: Não meça de ponta a ponta. Meça exatamente do ponto médio de um círculo até o ponto médio do outro círculo.",
            svg: (
              <svg viewBox="0 0 160 120" className="w-full h-32 text-slate-500">
                {/* Stem outline */}
                <path d="M 35 45 C 35 30, 55 30, 55 45 L 115 65 C 115 55, 135 55, 135 65 C 135 75, 115 75, 115 65 L 55 55 C 55 60, 35 60, 35 45" fill="#334155" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                {/* Steerer clamp center */}
                <circle cx="45" cy="45" r="2.5" fill="#22d3ee" />
                <circle cx="45" cy="45" r="8" fill="none" stroke="rgba(34, 211, 238, 0.4)" strokeWidth="1" strokeDasharray="2 2" />
                {/* Handlebar clamp center */}
                <circle cx="125" cy="65" r="2.5" fill="#22d3ee" />
                <circle cx="125" cy="65" r="8" fill="none" stroke="rgba(34, 211, 238, 0.4)" strokeWidth="1" strokeDasharray="2 2" />
                {/* Center to Center Dimension line */}
                <line x1="45" y1="45" x2="125" y2="65" stroke="#fbbf24" strokeWidth="2" />
                <polygon points="45,45 51,44 50,48" fill="#fbbf24" />
                <polygon points="125,65 119,62 120,66" fill="#fbbf24" />
                <text x="85" y="46" className="text-[8px] font-bold fill-amber-400 font-mono" textAnchor="middle">Comprimento de Centro a Centro</text>
              </svg>
            )
          },
          stemAngle: {
            title: "Ângulo da Mesa (Mesa Positiva vs. Negativa)",
            desc: "Indica o grau de inclinação da mesa em relação a uma linha perpendicular ao tubo do garfo. Uma mesa de -6° montada de forma descendente aponta ligeiramente para baixo, enquanto virá-la ao contrário a torna +6° positiva, subindo o guidão.",
            tip: "A maioria das mesas vem gravada com seu ângulo de fábrica (ex: ±6°, ±10°, ±17°).",
            svg: (
              <svg viewBox="0 0 160 120" className="w-full h-32 text-slate-500">
                {/* Steerer tube line */}
                <line x1="40" y1="100" x2="40" y2="20" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
                {/* Perpendicular line (0 degrees) */}
                <line x1="40" y1="60" x2="130" y2="60" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="3 3" />
                <text x="135" y="63" className="text-[6.5px] fill-slate-400 font-mono">Referência 0°</text>
                {/* Stem slanted negative (-17) */}
                <line x1="40" y1="60" x2="115" y2="82" stroke="#ef4444" strokeWidth="4.5" strokeLinecap="round" />
                <text x="120" y="85" className="text-[7.5px] font-bold fill-red-400 font-mono">Ângulo Negativo (-17°)</text>
                {/* Stem slanted positive (+17) */}
                <line x1="40" y1="60" x2="115" y2="38" stroke="#10b981" strokeWidth="4.5" strokeLinecap="round" />
                <text x="120" y="41" className="text-[7.5px] font-bold fill-emerald-400 font-mono">Ângulo Positivo (+17°)</text>
                {/* Steerer Tube Label */}
                <text x="25" y="30" className="text-[6.5px] fill-slate-400 font-mono font-bold" textAnchor="middle">Espiga</text>
              </svg>
            )
          },
          headtube: {
            title: "Como entender o Ângulo do Headtube",
            desc: "É o ângulo que o tubo da caixa de direção da bicicleta faz em relação ao chão horizontal plano.",
            tip: "Variação: Um ângulo maior (ex: 73.5°) deixa a bike extremamente ágil e responsiva na estrada (speed). Um ângulo menor (ex: 68° ou 70°) aumenta o entre-eixos e traz grande estabilidade em terrenos acidentados ou descidas de Mountain Bike.",
            svg: (
              <svg viewBox="0 0 160 120" className="w-full h-32 text-slate-500">
                {/* Ground */}
                <line x1="20" y1="100" x2="140" y2="100" stroke="#64748b" strokeWidth="1.5" />
                {/* Headtube axis */}
                <line x1="110" y1="20" x2="60" y2="100" stroke="#fbbf24" strokeWidth="3" />
                {/* Extended steering line */}
                <line x1="120" y1="4" x2="110" y2="20" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2 2" />
                {/* Arc for Angle */}
                <path d="M 85 100 A 25 25 0 0 0 76 75" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
                <text x="94" y="88" className="text-[10px] font-bold fill-amber-400 font-mono">73°</text>
                {/* Headtube cylinder indicator */}
                <rect x="73" y="40" width="14" height="40" rx="2" fill="#334155" stroke="rgba(255,255,255,0.3)" strokeWidth="1" transform="rotate(12.3 80 60)" />
                <text x="110" y="55" className="text-[8px] font-bold fill-slate-300">Headtube</text>
                <text x="80" y="112" className="text-[7px] font-mono fill-slate-400 font-bold" textAnchor="middle">Chão Horizontal</text>
              </svg>
            )
          }
        };

        const helpObj = helpDataMap[activeCockpitHelp];
        return (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all animate-fade-in" id="cockpit-help-modal">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
              <button
                type="button"
                onClick={() => setActiveCockpitHelp(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800/55 hover:bg-slate-800 p-2 rounded-xl transition cursor-pointer"
                id="close-cockpit-help-btn"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-4 border-b border-slate-850 pb-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-md font-bold text-white font-display">{helpObj.title}</h3>
              </div>

              {/* Styled Interactive SVG Illustration */}
              <div className="bg-slate-950/50 border border-slate-850 rounded-2xl p-4 mb-4 flex items-center justify-center">
                {helpObj.svg}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">{helpObj.desc}</p>
              
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-3.5 text-xs text-amber-300/95 leading-relaxed flex gap-2">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p>{helpObj.tip}</p>
              </div>

              <button
                type="button"
                onClick={() => setActiveCockpitHelp(null)}
                className="w-full mt-6 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-3 rounded-xl transition uppercase tracking-wider cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
