import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Radio, Sparkles, Check, AlertCircle } from 'lucide-react';

interface MobileCameraBroadcasterProps {
  sessionId: string;
}

export default function MobileCameraBroadcaster({ sessionId }: MobileCameraBroadcasterProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [fps, setFps] = useState(12); // Frames per second
  const [status, setStatus] = useState<'idle' | 'linking' | 'streaming' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [frameCounter, setFrameCounter] = useState(0);

  // Initialize camera
  const initCamera = async () => {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
    }
    
    setStatus('linking');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 15 }
        },
        audio: false
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch(e => console.warn("Erro ao iniciar auto-play:", e));
      }
      setStatus('streaming');
      setIsCapturing(true);
      setErrorMsg('');
    } catch (err: any) {
      console.error("Erro ao acessar câmera do celular: ", err);
      setStatus('error');
      setErrorMsg(err.message || 'Câmera inacessível. Certifique-se de dar permissão ao navegador.');
    }
  };

  useEffect(() => {
    initCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [facingMode]);

  // Force re-binding stream to video element when stream is available or status changes
  useEffect(() => {
    if (stream && videoRef.current) {
      if (videoRef.current.srcObject !== stream) {
        videoRef.current.srcObject = stream;
      }
      videoRef.current.play().catch(e => console.warn("Auto-play reforçado falhou:", e));
    }
  }, [stream, status]);

  // Handle the frame capture loop
  useEffect(() => {
    if (!isCapturing || status !== 'streaming') return;

    let intervalId: any;
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (canvas && video) {
      const ctx = canvas.getContext('2d');
      
      intervalId = setInterval(async () => {
        // Relax checks to enable rendering on all mobile webviews/safari configurations
        const hasVideoData = video.readyState >= 2 || video.videoWidth > 0;
        if (hasVideoData && ctx) {
          // Draw video frame to hidden canvas
          canvas.width = 400;
          canvas.height = 300;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          // Get low-quality JPEG to prevent high network usage
          const frameBase64 = canvas.toDataURL('image/jpeg', 0.55);
          
          try {
            await fetch('/api/mobile-camera/push', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sessionId, frameBase64 })
            });
            setFrameCounter(prev => prev + 1);
          } catch (e) {
            console.warn("Falha no transporte de frame:", e);
          }
        }
      }, 1000 / fps);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isCapturing, status, sessionId, fps]);

  // Toggle front/back camera
  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden p-5">
      {/* Decors */}
      <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[50%] rounded-full bg-cyan-500/10 blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[50%] rounded-full bg-indigo-500/10 blur-[130px] pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between border-b border-slate-900 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-cyan-400 text-slate-950 font-black flex items-center justify-center text-xs font-mono">
            S
          </div>
          <div>
            <h1 className="font-mono text-sm tracking-wider font-extrabold text-white">SPORTIX MOBILE LINK</h1>
            <p className="text-[9px] uppercase tracking-widest text-slate-450 font-semibold">Câmera de Transmissão Biomecânica</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-900/85 px-2.5 py-1 rounded-full border border-slate-800 text-[10px]">
          <span className={`w-1.5 h-1.5 rounded-full ${status === 'streaming' ? 'bg-red-500 animate-pulse' : 'bg-amber-400'}`}></span>
          <span className="font-mono font-bold text-[9px] text-slate-300 uppercase">{status}</span>
        </div>
      </header>

      {/* Feedback & Viewport */}
      <main className="relative z-10 my-auto flex flex-col items-center justify-center space-y-6">
        
        {/* Cam Frame Viewport */}
        <div className="relative aspect-[4/3] w-full max-w-md rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl flex items-center justify-center">
          
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline
            muted
            className={`w-full h-full object-cover scale-x-[-1] ${status === 'streaming' ? 'block' : 'hidden'}`} 
            style={facingMode === 'environment' ? { transform: 'scaleX(1)' } : undefined}
          />
          
          {status === 'streaming' && (
            <>
              <div className="absolute top-3 left-3 bg-red-600 px-2.5 py-0.5 rounded text-[9px] font-bold tracking-widest text-white animate-pulse flex items-center gap-1 font-mono">
                <Radio className="w-3 h-3" />
                AO VIVO
              </div>

              <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-md px-3 py-2 rounded-xl text-[10px] text-slate-350 border border-slate-800/80 flex items-center justify-between">
                <span>Quadros Enviados: <strong className="font-mono text-cyan-400">{frameCounter}</strong></span>
                <span>Qualidade: <strong className="text-emerald-400">Excelente</strong></span>
              </div>
            </>
          )}

          {status === 'linking' && (
            <div className="text-center p-6 space-y-3 absolute inset-0 flex flex-col justify-center bg-slate-950/90 z-20">
              <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs font-bold text-slate-300">Inicializando câmera do celular...</p>
              <p className="text-[10px] text-slate-500">Solicitando permissão de gravação</p>
            </div>
          )}

          {status === 'error' && (
            <div className="p-6 text-center space-y-3 absolute inset-0 flex flex-col justify-center bg-slate-950/95 z-20">
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-full w-12 h-12 flex items-center justify-center mx-auto text-red-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-200">Não foi possível conectar</p>
              <p className="text-[10px] text-red-350 leading-relaxed max-w-xs mx-auto">
                {errorMsg}
              </p>
              <button 
                type="button"
                onClick={initCamera}
                className="bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg border border-slate-700 mt-2 self-center cursor-pointer"
              >
                Tentar Novamente
              </button>
            </div>
          )}

          {status === 'idle' && (
            <div className="p-6 text-center space-y-3 absolute inset-0 flex flex-col justify-center bg-slate-950/90 z-20">
              <Camera className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">Câmera inativa no momento.</p>
            </div>
          )}

          {/* Hidden stream capture element */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Instructions */}
        <div className="text-center space-y-2 max-w-sm px-4">
          <h2 className="text-xs font-bold text-slate-300 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Transmissão de Feedback Biomecânico
          </h2>
          <p className="text-[10.5px] text-slate-450 leading-relaxed">
            Mantenha esta página aberta e posicione o celular lateralmente para filmar a pedalada do atleta. O sistema detectará automaticamente no painel principal!
          </p>
        </div>
      </main>

      {/* Footer controls */}
      <footer className="relative z-10 border-t border-slate-900 pt-4 flex flex-col items-center gap-4">
        {status === 'streaming' && (
          <div className="flex gap-3 w-full max-w-md">
            <button
              onClick={toggleCamera}
              className="flex-1 bg-slate-900 hover:bg-slate-850 text-slate-100 border border-slate-800 font-bold py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 active:scale-98 transition duration-150 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-slate-400" />
              Inverter Câmera
            </button>
            <button
              onClick={() => {
                if (stream) {
                  stream.getTracks().forEach(t => t.stop());
                }
                setIsCapturing(false);
                setStatus('idle');
              }}
              className="bg-amber-950/60 hover:bg-amber-900 border border-amber-800/40 text-amber-300 font-bold py-3.5 px-6 rounded-xl text-xs transition active:scale-98 cursor-pointer"
            >
              Pausar
            </button>
          </div>
        )}

        <div className="text-[9px] text-slate-500 font-mono">
          ID da Conexão: <span className="text-slate-400">{sessionId}</span>
        </div>
      </footer>
    </div>
  );
}
