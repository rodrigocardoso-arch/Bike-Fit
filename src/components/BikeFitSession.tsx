/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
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
  Video,
  Smartphone,
  QrCode
} from 'lucide-react';
import { Client, Bicycle, JointLandmarks, AngleCalculations, FitRecommendation, FitSession } from '../types';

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

interface BiometryHelperProps {
  title: string;
  desc: string;
  imageUrl?: string;
  align?: 'left' | 'right' | 'center';
}

function BiometryHelper({ title, desc, imageUrl, align = 'center' }: BiometryHelperProps) {
  return (
    <span className="group relative inline-block select-none ml-1">
      <HelpCircle className="w-3.5 h-3.5 text-cyan-500 hover:text-cyan-400 cursor-pointer inline-block align-middle transform transition-all duration-150 hover:scale-115" />
      <span className={`pointer-events-none absolute bottom-full mb-2 w-72 bg-slate-900 border border-cyan-500/30 p-3.5 rounded-2xl shadow-2xl text-slate-100 text-xs font-normal transition-all duration-200 opacity-0 transform translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto z-50 flex flex-col gap-2 ${
        align === 'left' ? 'right-0' :
        align === 'right' ? 'left-0' :
        'left-1/2 -translate-x-1/2'
      }`}>
        <span className="font-bold text-cyan-400 border-b border-cyan-500/15 pb-1 flex items-center gap-1.5 font-sans whitespace-nowrap normal-case text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          Como medir: {title}
        </span>
        <span className="text-slate-300 font-sans text-[11px] leading-relaxed normal-case">
          {desc}
        </span>
        {imageUrl && (
          <img 
            src={imageUrl} 
            alt={title} 
            className="w-full h-auto max-h-36 object-contain bg-white rounded-xl border border-cyan-500/20 p-1 select-none" 
            referrerPolicy="no-referrer" 
          />
        )}
      </span>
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
  onUpdateClient
}: BikeFitSessionProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  const [step2View, setStep2View] = useState<'static' | 'dynamic' | 'comparison'>('static');

  // Interactive 3D Simulator & Video Overlay hooks
  const [pedalingAngle, setPedalingAngle] = useState(0);
  const [isSimulating, setIsSimulating] = useState(true);
  const [simulationCadence, setSimulationCadence] = useState(70); // RPM
  const [simSaddleHeight, setSimSaddleHeight] = useState(74); // cm
  const [simSaddleSetback, setSimSaddleSetback] = useState(6); // cm
  const [simCrankLength, setSimCrankLength] = useState(172.5); // mm
  const [virtualCamera, setVirtualCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const remoteImgRef = useRef<HTMLImageElement>(null);
  const [cameraError, setCameraError] = useState('');

  // Selection state
  const [selectedClientId, setSelectedClientId] = useState(activeClientId || '');
  const [selectedBikeId, setSelectedBikeId] = useState('');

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

  // Video Recording & Attachment states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<any>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<any>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoUploadSuccess, setVideoUploadSuccess] = useState(false);
  const [uploadErrorMsg, setUploadErrorMsg] = useState('');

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
          const hipX = 230 - simSaddleSetback * 1.5;
          const hipY = 240 - simSaddleHeight * 1.6;

          const bbX = 200;
          const bbY = 220;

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

          const headX = isMtb ? 198 : 195;
          const headY = isMtb ? 65 : 70;
          const shX = isMtb ? 186 : 185;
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

          // Static Bike Frame lines
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.beginPath();
          // Rear stay to hub
          ctx.moveTo(270, 220);
          ctx.lineTo(200, 220); // BB
          ctx.lineTo(250, 160); // seat junction
          ctx.lineTo(270, 220);
          ctx.stroke();

          // Main triangle
          ctx.beginPath();
          ctx.moveTo(200, 220); // BB
          ctx.lineTo(hipX, hipY + 12); // Seatpost collar
          ctx.lineTo(135, 135); // Headtube top
          ctx.lineTo(200, 220); // BB
          ctx.stroke();

          // Front Fork
          ctx.beginPath();
          ctx.moveTo(135, 135);
          ctx.lineTo(115, 220); // front hub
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

  const activeClient = useMemo(() => {
    return clients.find(c => c.id === selectedClientId);
  }, [clients, selectedClientId]);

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

  // Step 2: Image Analysis (Camera/Coordinates) - Multi-position and Before/After tracking
  const [currentPedalPos, setCurrentPedalPos] = useState<'baixo' | 'horizontal' | 'cima'>('baixo');
  const [analysisPhase, setAnalysisPhase] = useState<'antes' | 'depois'>('antes');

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

  // Interactive landmark canvas dragging
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingPoint, setDraggingPoint] = useState<LandmarkKey | null>(null);

  const handlePointerDown = (key: LandmarkKey) => {
    setDraggingPoint(key);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingPoint || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

    // Map to coordinate space (relative percentage or absolute 400x320)
    const relativeX = Math.round((x / rect.width) * 400);
    const relativeY = Math.round((y / rect.height) * 320);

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
  const [fitterSignature, setFitterSignature] = useState('Carlos de Souza - Biomecânico Sênior ID 10982');

  useEffect(() => {
    if (loggedUser?.name) {
      setFitterSignature(loggedUser.name);
    }
  }, [loggedUser]);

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
          currentAngles: angles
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
      fitterSignature
    });

    onNavigate('dashboard');
  };

  return (
    <div className="space-y-6">
      {/* Session Progress Header */}
      <div className="bg-white p-6 border border-slate-100 rounded-2xl">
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
                        <span>✨ Selim Recomendado:</span>
                        <span className="bg-cyan-450 text-slate-950 font-mono px-2 py-0.5 rounded-md text-[11px] font-black shadow-sm shadow-cyan-450/20">
                          {recommendedSaddleWidth} mm
                        </span>
                      </div>
                      <p className="text-slate-300 text-[10px]">
                        Calculado para a modalidade <strong className="text-white font-bold">{modality}</strong>. A pelve precisa apoiar os ísquios e preservar a circulação nas partes moles.
                      </p>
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
                    imageUrl={authHeightImg}
                    align="right"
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
                    imageUrl={authInseamImg}
                    align="right"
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
                    imageUrl={authTorsoImg}
                    align="left"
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
                    imageUrl={authArmImg}
                    align="right"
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
                    desc="Meça do osso saliente do cotovelo (olécranon) até a prega articular do punho com o punho encostado reto." 
                    imageUrl={authForearmImg}
                    align="right"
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
                    imageUrl={authShoulderImg}
                    align="left"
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

              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-center border border-slate-100">
                <div className="text-center space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Modelo Sela Recomendado</span>
                  <p className="text-sm font-extrabold text-slate-800 font-mono">
                    {inseam > 82 ? '143mm - Perfil Fluted' : '155mm - Perfil Short-Nose'}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={!selectedClientId || !selectedBikeId}
                onClick={() => {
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

            {step2View === 'static' && (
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
                      className="absolute inset-0 w-full h-full object-cover opacity-60 pointer-events-none"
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
                    <h3 className="font-bold text-slate-800 text-normal">Simulador Biomecânico Dinâmico</h3>
                    <p className="text-xs text-slate-400">Modelagem dinâmica do esqueleto em movimento de pedalada contínua.</p>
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

                {/* Animated Canvas / Camera Frame */}
                <div className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner">
                  {isRecording && (
                    <div className="absolute top-2 right-2 bg-red-600 border border-red-500 text-white text-[9px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1 z-25 shadow-md uppercase tracking-wider animate-pulse font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                      GRAVANDO 00:{recordingSeconds < 10 ? '0' : ''}{recordingSeconds}
                    </div>
                  )}

                  {virtualCamera && !isRemoteCameraActive && (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="absolute inset-0 w-full h-full object-cover opacity-50 z-0"
                      style={{ transform: riderDirection === 'left' ? 'scaleX(-1)' : 'scaleX(1)' }} // Mirror view dynamically to match rider direction
                    />
                  )}

                  {isRemoteCameraActive && remoteFrame && (
                    <img
                      src={remoteFrame}
                      ref={remoteImgRef}
                      alt="Celular Conectado Link de Câmera Remota"
                      className="absolute inset-0 w-full h-full object-cover opacity-50 z-0"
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

                  {/* Animated Biomechanical Skeleton using computed angles */}
                  <svg viewBox="0 0 400 320" className="absolute inset-0 w-full h-full pointer-events-none z-10">
                    <g className="opacity-10">
                      <line x1="100" y1="0" x2="100" y2="320" className="stroke-slate-500 stroke-[0.5px]" />
                      <line x1="200" y1="0" x2="200" y2="320" className="stroke-slate-500 stroke-[0.5px]" />
                      <line x1="300" y1="0" x2="300" y2="320" className="stroke-slate-500 stroke-[0.5px]" />
                      <line x1="0" y1="100" x2="400" y2="100" className="stroke-slate-500 stroke-[0.5px]" />
                      <line x1="0" y1="200" x2="400" y2="200" className="stroke-slate-500 stroke-[0.5px]" />
                    </g>

                    {/* Math model coordinates */}
                    {(() => {
                      const rad = pedalingAngle * Math.PI / 180;
                      // Hip location influenced by seat height & setback
                      const hipX = 230 - simSaddleSetback * 1.5;
                      const hipY = 240 - simSaddleHeight * 1.6;

                      // Spindle is fixed at BB center
                      const bbX = 200;
                      const bbY = 220;

                      const isMtb = modality === 'MTB';

                      // Foot center trails in a perfect crank circle
                      // Exaggerate/expand the pixel variation slightly to make it highly reactive and visual for the user
                      const crankRadius = 35 + (simCrankLength - 170) * 1.5;
                      const footX = bbX + crankRadius * Math.cos(rad);
                      const footY = bbY + crankRadius * Math.sin(rad);

                      // Ankle offset slightly back/above the pedal axle
                      const ankleX = footX - 10 * Math.cos(rad + 0.3);
                      const ankleY = footY - 10 * Math.sin(rad + 0.3);

                      // Human Knee joints solved structurally
                      const kneeX = (hipX + ankleX) / 2 - 28 * Math.sin(rad - 0.1);
                      const kneeY = (hipY + ankleY) / 2 - 10;

                      // Stable upper body handlebars matching MTB (upright, higher, shorter stem) vs Road (down, forward)
                      const headX = isMtb ? 198 : 195;
                      const headY = isMtb ? 65 : 70;
                      const shX = isMtb ? 186 : 185;
                      const shY = isMtb ? 85 : 90;

                      // MTB handlebar grip is at approximately x=124, y=128 (based on the CAD's MTB handlebar)
                      // Road drop center grip is at approximately x=140, y=155
                      const wrX = isMtb ? 124 : 140;
                      const wrY = isMtb ? 128 : 155;

                      // Dynamic elbow flexion between shoulder and wrist
                      const elX = isMtb ? 154 : 165;
                      const elY = isMtb ? 114 : 125;

                      // Live compute dynamic math
                      const liveKneeAngle = getAngle3Points({ x: hipX, y: hipY }, { x: kneeX, y: kneeY }, { x: ankleX, y: ankleY });
                      const standardKnee = liveKneeAngle < 90 ? 180 - liveKneeAngle : liveKneeAngle;

                      return (
                        <g transform={riderDirection === 'left' ? '' : 'translate(400, 0) scale(-1, 1)'}>
                          {/* BIKE CAD SKELETON - COMPLETE & DETAILED */}
                          {(() => {
                            const isMtb = modality === 'MTB';

                            const seatPostTopX = hipX;
                            const seatPostTopY = hipY + 12;
                            // Seat collar is located ~70% of the way from BB to the saddle clamp for road, and ~60% for MTB (sloping)
                            const seatCollarMultiplier = isMtb ? 0.60 : 0.70;
                            const seatCollarX = 200 + (seatPostTopX - 200) * seatCollarMultiplier;
                            const seatCollarY = 220 + (seatPostTopY - 220) * seatCollarMultiplier;

                            // Headtube parameters
                            const headTubeTopX = 135;
                            const headTubeTopY = 135;
                            const headTubeBottomX = 130;
                            const headTubeBottomY = 155;

                            return (
                              <g id="bike-full-skeleton">
                                {/* Rear Wheel (Roda Traseira) */}
                                {isMtb ? (
                                  <g>
                                    {/* Thick MTB Wheel & Knobby Tire */}
                                    <circle cx="300" cy="220" r="56" className="stroke-slate-900/60 stroke-[6px] fill-none" />
                                    <circle cx="300" cy="220" r="59" className="stroke-slate-900/10 stroke-[2px] stroke-dashed fill-none" style={{ strokeDasharray: '3, 5' }} />
                                    <circle cx="300" cy="220" r="52" className="stroke-slate-700/35 stroke-[2px] fill-none" />
                                  </g>
                                ) : (
                                  <g>
                                    {/* Thin Road/Speed Tire */}
                                    <circle cx="300" cy="220" r="56" className="stroke-slate-900/40 stroke-[3px] fill-none" />
                                    <circle cx="300" cy="220" r="53" className="stroke-slate-700/30 stroke-[1.5px] fill-none" />
                                  </g>
                                )}
                                <circle cx="300" cy="220" r="48" className="stroke-slate-800/15 stroke-[1px] fill-none" />
                                {/* Spokes Rear */}
                                <line x1="300" y1="164" x2="300" y2="276" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <line x1="244" y1="220" x2="356" y2="220" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <line x1="260" y1="180" x2="340" y2="260" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <line x1="260" y1="260" x2="340" y2="180" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <circle cx="300" cy="220" r="4" className="fill-slate-600 stroke-slate-800/40 stroke-[1px]" />

                                {/* Front Wheel (Roda Dianteira) */}
                                {isMtb ? (
                                  <g>
                                    {/* Thick MTB Wheel & Knobby Tire */}
                                    <circle cx="100" cy="220" r="56" className="stroke-slate-900/60 stroke-[6px] fill-none" />
                                    <circle cx="100" cy="220" r="59" className="stroke-slate-900/10 stroke-[2px] stroke-dashed fill-none" style={{ strokeDasharray: '3, 5' }} />
                                    <circle cx="100" cy="220" r="52" className="stroke-slate-700/35 stroke-[2px] fill-none" />
                                  </g>
                                ) : (
                                  <g>
                                    {/* Thin Road/Speed Tire */}
                                    <circle cx="100" cy="220" r="56" className="stroke-slate-900/40 stroke-[3px] fill-none" />
                                    <circle cx="100" cy="220" r="53" className="stroke-slate-700/30 stroke-[1.5px] fill-none" />
                                  </g>
                                )}
                                <circle cx="100" cy="220" r="48" className="stroke-slate-800/15 stroke-[1px] fill-none" />
                                {/* Spokes Front */}
                                <line x1="100" y1="164" x2="100" y2="276" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <line x1="44" y1="220" x2="156" y2="220" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <line x1="60" y1="180" x2="140" y2="260" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <line x1="60" y1="260" x2="140" y2="180" className="stroke-slate-800/15 stroke-[0.5px]" />
                                <circle cx="100" cy="220" r="4" className="fill-slate-600 stroke-slate-800/40 stroke-[1px]" />

                                {/* Drive Train (Transmissão) */}
                                <circle cx="200" cy="220" r="16" className="stroke-slate-600/35 stroke-[1.5px] fill-none" />
                                <circle cx="300" cy="220" r="10" className="stroke-slate-600/40 stroke-[1.5px] fill-none" />
                                <line x1="200" y1="204" x2="300" y2="210" className="stroke-slate-600/20 stroke-[1.2px]" />
                                <line x1="200" y1="236" x2="300" y2="230" className="stroke-slate-600/20 stroke-[1.2px]" />

                                {/* Carbon Frame Tubes (Estrutura do Quadro) */}
                                {/* Chainstay */}
                                <line x1="200" y1="220" x2="300" y2="220" className="stroke-slate-500/35 stroke-[3px] stroke-linecap-round" />
                                {/* Seatstay */}
                                <line x1="300" y1="220" x2={seatCollarX} y2={seatCollarY} className="stroke-slate-500/35 stroke-[2px] stroke-linecap-round" />
                                {/* Seattube */}
                                <line x1="200" y1="220" x2={seatCollarX} y2={seatCollarY} className="stroke-slate-500/45 stroke-[4px] stroke-linecap-round" />
                                {/* Downtube */}
                                <line x1="200" y1="220" x2={headTubeBottomX} y2={headTubeBottomY} className="stroke-slate-500/50 stroke-[5px] stroke-linecap-round" />
                                {/* Toptube */}
                                <line x1={seatCollarX} y1={seatCollarY} x2={headTubeTopX} y2={headTubeTopY} className="stroke-slate-500/40 stroke-[3.5px] stroke-linecap-round" />
                                {/* Headtube */}
                                <line x1={headTubeTopX} y1={headTubeTopY} x2={headTubeBottomX} y2={headTubeBottomY} className="stroke-slate-500/55 stroke-[4.5px] stroke-linecap-round" />

                                {/* Fork (Garfo) - Rigid Road vs. Front Suspension MTB */}
                                {isMtb ? (
                                  <g id="mtb-suspension-fork">
                                    {/* Fork Crown */}
                                    <line x1={headTubeBottomX - 3} y1={headTubeBottomY} x2={headTubeBottomX + 3} y2={headTubeBottomY} className="stroke-slate-600 stroke-[5px]" />
                                    {/* Stanchions */}
                                    <line x1={headTubeBottomX} y1={headTubeBottomY} x2={headTubeBottomX * 0.6 + 100 * 0.4} y2={headTubeBottomY * 0.6 + 220 * 0.4} className="stroke-amber-500 stroke-[3px]" />
                                    {/* Lower legs / Sliders */}
                                    <line x1={headTubeBottomX * 0.6 + 100 * 0.4} y1={headTubeBottomY * 0.6 + 220 * 0.4} x2="100" y2="220" className="stroke-slate-700 stroke-[5px] stroke-linecap-round" />
                                    {/* Suspension brace */}
                                    <circle cx={headTubeBottomX * 0.58 + 100 * 0.42} cy={headTubeBottomY * 0.58 + 220 * 0.42} r="3" className="fill-slate-600" />
                                  </g>
                                ) : (
                                  <line x1={headTubeBottomX} y1={headTubeBottomY} x2="100" y2="220" className="stroke-slate-500/45 stroke-[3px] stroke-linecap-round" />
                                )}

                                {/* Seatpost (Canote do Selim) */}
                                <line x1={seatCollarX} y1={seatCollarY} x2={seatPostTopX} y2={seatPostTopY} className="stroke-slate-400/70 stroke-[2.5px] stroke-linecap-round" />

                                {/* Racer Saddle (Selim) */}
                                <path 
                                  d={`M ${seatPostTopX - 11} ${seatPostTopY} Q ${seatPostTopX + 2} ${seatPostTopY - 4} ${seatPostTopX + 15} ${seatPostTopY + 1} Q ${seatPostTopX - 3} ${seatPostTopY + 5} ${seatPostTopX - 11} ${seatPostTopY}`} 
                                  className="fill-slate-800 stroke-slate-500/60 stroke-[1px]" 
                                />

                                {/* Handlebars & Stem (Mesa e Guidão) - Straight MTB vs Drop Road */}
                                {isMtb ? (
                                  <g id="mtb-handlebar">
                                    {/* Shorter MTB Stem */}
                                    <line x1={headTubeTopX} y1={headTubeTopY} x2="124" y2="128" className="stroke-slate-700/80 stroke-[4px]" />
                                    {/* Straight handlebar seen from the side */}
                                    <line x1="116" y1="128" x2="132" y2="128" className="stroke-slate-800 stroke-[4.5px] stroke-linecap-round" />
                                    {/* Grips highlighted */}
                                    <circle cx="124" cy="128" r="3" className="fill-slate-400" />
                                    {/* Brake lever and cables */}
                                    <line x1="120" y1="128" x2="114" y2="138" className="stroke-slate-500 stroke-[1.5px]" />
                                  </g>
                                ) : (
                                  <g id="road-handlebar">
                                    {/* Road Stem */}
                                    <line x1={headTubeTopX} y1={headTubeTopY} x2="128" y2="132" className="stroke-slate-700/70 stroke-[3px]" />
                                    {/* Curved Drop Handlebar */}
                                    <path d="M 128 132 C 114 132 116 153 138 153" className="stroke-slate-600/70 stroke-[2.5px] fill-none" />
                                    {/* STI Levers */}
                                    <path d="M 120 135 L 118 145" className="stroke-slate-500 stroke-[1.8px] fill-none" />
                                  </g>
                                )}
                              </g>
                            );
                          })()}

                          {/* Dynamic crank guide */}
                          <circle cx="200" cy="220" r={crankRadius} className="stroke-slate-700/30 stroke-1 stroke-dashed fill-none" />
                          {/* Animated crank arm */}
                          <line x1="200" y1="220" x2={footX} y2={footY} className="stroke-amber-400 stroke-2.5 animate-pulse" />
                          <circle cx={footX} cy={footY} r="3" className="fill-amber-400" />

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
                          <circle cx={headX} cy={headY} r="8" className="stroke-cyan-400/40 fill-none stroke-1" />
                          <line x1={headX} y1={headY} x2={shX} y2={shY} className="stroke-cyan-400/30 stroke-1" />

                          {/* Node joints */}
                          <circle cx={shX} cy={shY} r="4" className="fill-cyan-400" />
                          <circle cx={hipX} cy={hipY} r="5" className="fill-cyan-400" />
                          <circle cx={kneeX} cy={kneeY} r="5" className="fill-emerald-400 animate-pulse" />
                          <circle cx={ankleX} cy={ankleY} r="4" className="fill-emerald-400" />

                          {/* Live overlay labels */}
                          <g transform={`translate(${kneeX + 15}, ${kneeY}) ${riderDirection === 'left' ? '' : 'scale(-1, 1)'}`}>
                            <rect x="-15" y="-10" width="30" height="13" rx="2" className="fill-slate-900/90" />
                            <text x="0" y="3" textAnchor="middle" className="fill-emerald-400 font-mono text-[8px] font-bold">{standardKnee}°</text>
                          </g>

                          <g transform={`translate(${hipX + 15}, ${hipY - 15}) ${riderDirection === 'left' ? '' : 'scale(-1, 1)'}`}>
                            <rect x="-15" y="-10" width="30" height="13" rx="2" className="fill-slate-900/90" />
                            <text x="0" y="3" textAnchor="middle" className="fill-cyan-400 font-mono text-[8px] font-bold">
                              {getAngle3Points({ x: shX, y: shY }, { x: hipX, y: hipY }, { x: kneeX, y: kneeY })}°
                            </text>
                          </g>
                        </g>
                      );
                    })()}
                  </svg>

                  {/* Playback Controls bottom bar overlay */}
                  <div className="absolute bottom-3 left-3 right-3 bg-slate-900/80 backdrop-blur-xs p-2 rounded-xl flex items-center justify-between z-10 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsSimulating(!isSimulating)}
                      className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 px-3 py-1 text-[10px] font-extrabold rounded-lg cursor-pointer flex items-center gap-1.5"
                    >
                      {isSimulating ? '⏸️ Pausar' : '▶️ Ativar'}
                    </button>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Ângulo do Pedal: <span className="font-bold text-slate-100">{Math.round(pedalingAngle)}°</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold animate-pulse">
                      ● CAPTURA DE VÍDEO ATIVA
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Interaction Sliders */}
              <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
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
                  <div className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                    {comparisonPhotoAntes ? (
                      <img
                        src={comparisonPhotoAntes}
                        alt="Foto inicial"
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-8 text-center bg-slate-900/40 space-y-2">
                        <span className="font-mono text-[10px]">Nenhuma foto de "Antes" submetida para {currentPedalPos === 'baixo' ? 'Posição Baixa' : currentPedalPos === 'horizontal' ? 'Eixo Horizontal (90°)' : 'Posição Alta (Cima)'}.</span>
                        <span className="text-[9px] bg-slate-950 text-slate-400 px-2 py-1 rounded-md">Envie faturas na aba principal para ver o comparador atualizado.</span>
                      </div>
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
                  <div className="relative aspect-[400/320] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
                    {comparisonPhotoDepois ? (
                      <img
                        src={comparisonPhotoDepois}
                        alt="Foto pós ajuste"
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-550 p-8 text-center bg-slate-900/40 space-y-2">
                        <span className="font-mono text-[10px]">Nenhuma foto de "Após" submetida para {currentPedalPos === 'baixo' ? 'Posição Baixa' : currentPedalPos === 'horizontal' ? 'Eixo Horizontal (90°)' : 'Posição Alta (Cima)'}.</span>
                        <span className="text-[9px] bg-slate-950 text-slate-400 px-2 py-1 rounded-md">Envie faturas na aba principal para ver o comparador atualizado.</span>
                      </div>
                    )}
 
                    <svg viewBox="0 0 400 320" className="absolute inset-0 w-full h-full pointer-events-none">
                      {/* Skeletal lines connecting core nodes */}
                      <line x1={comparisonLandmarksDepois.shoulder.x} y1={comparisonLandmarksDepois.shoulder.y} x2={comparisonLandmarksDepois.hip.x} y2={comparisonLandmarksDepois.hip.y} className="stroke-emerald-500 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksDepois.shoulder.x} y1={comparisonLandmarksDepois.shoulder.y} x2={comparisonLandmarksDepois.elbow.x} y2={comparisonLandmarksDepois.elbow.y} className="stroke-emerald-400 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksDepois.elbow.x} y1={comparisonLandmarksDepois.elbow.y} x2={comparisonLandmarksDepois.wrist.x} y2={comparisonLandmarksDepois.wrist.y} className="stroke-emerald-400 stroke-2 opacity-80" />
                      <line x1={comparisonLandmarksDepois.hip.x} y1={comparisonLandmarksDepois.hip.y} x2={comparisonLandmarksDepois.knee.x} y2={comparisonLandmarksDepois.knee.y} className="stroke-emerald-550 stroke-2.5 opacity-80" />
                      <line x1={comparisonLandmarksDepois.knee.x} y1={comparisonLandmarksDepois.knee.y} x2={comparisonLandmarksDepois.ankle.x} y2={comparisonLandmarksDepois.ankle.y} className="stroke-emerald-550 stroke-2.5 opacity-80" />
                      <line x1={comparisonLandmarksDepois.ankle.x} y1={comparisonLandmarksDepois.ankle.y} x2={comparisonLandmarksDepois.foot.x} y2={comparisonLandmarksDepois.foot.y} className="stroke-emerald-400 stroke-2 opacity-80" />

                      {/* Head circle placeholder for alignment vector */}
                      <circle cx={comparisonLandmarksDepois.head.x} cy={comparisonLandmarksDepois.head.y} r="10" className="stroke-emerald-300 stroke-dashed stroke-1 fill-none opacity-40" />
                      <line x1={comparisonLandmarksDepois.head.x} y1={comparisonLandmarksDepois.head.y} x2={comparisonLandmarksDepois.shoulder.x} y2={comparisonLandmarksDepois.shoulder.y} className="stroke-emerald-300 stroke-dashed stroke-1 opacity-50" />

                      {/* Joint circles */}
                      <circle cx={comparisonLandmarksDepois.head.x} cy={comparisonLandmarksDepois.head.y} r="3.5" className="fill-emerald-450" />
                      <circle cx={comparisonLandmarksDepois.shoulder.x} cy={comparisonLandmarksDepois.shoulder.y} r="3.5" className="fill-emerald-450" />
                      <circle cx={comparisonLandmarksDepois.elbow.x} cy={comparisonLandmarksDepois.elbow.y} r="3.5" className="fill-emerald-450" />
                      <circle cx={comparisonLandmarksDepois.wrist.x} cy={comparisonLandmarksDepois.wrist.y} r="3.5" className="fill-emerald-450" />
                      <circle cx={comparisonLandmarksDepois.hip.x} cy={comparisonLandmarksDepois.hip.y} r="3.5" className="fill-emerald-450" />
                      <circle cx={comparisonLandmarksDepois.knee.x} cy={comparisonLandmarksDepois.knee.y} r="5" className="fill-emerald-500 stroke-white stroke-[1.5px]" />
                      <circle cx={comparisonLandmarksDepois.ankle.x} cy={comparisonLandmarksDepois.ankle.y} r="3.5" className="fill-emerald-450" />
                      <circle cx={comparisonLandmarksDepois.foot.x} cy={comparisonLandmarksDepois.foot.y} r="3.5" className="fill-emerald-450" />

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
            <div className="flex justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4.5 h-4.5" /> Voltar
              </button>
              <button
                type="button"
                onClick={handleSaveAndFinish}
                className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-cyan-500/25 animate-pulse"
              >
                <Save className="w-4.5 h-4.5" />
                Gravar e Finalizar Laudo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smartphone Link setup Modal */}
      {showQrModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in" id="smartphone-camera-link-overlay">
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
        </div>
      )}
    </div>
  );
}
