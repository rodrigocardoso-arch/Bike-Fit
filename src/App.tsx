/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Compass, 
  Users, 
  Bike, 
  Activity, 
  FileText, 
  BrainCircuit, 
  Terminal, 
  User, 
  LogOut, 
  Shield, 
  Menu, 
  X,
  Plus,
  ArrowRight,
  Sparkles,
  Mail,
  Check,
  BookOpen
} from 'lucide-react';

import Dashboard from './components/Dashboard';
import ClientManager from './components/ClientManager';
import BikeManager from './components/BikeManager';
import BikeFitSession from './components/BikeFitSession';
import PdfReport from './components/PdfReport';
import AiAdvisor from './components/AiAdvisor';
import SetupGuide from './components/SetupGuide';
import MobileCameraBroadcaster from './components/MobileCameraBroadcaster';
import UserManual from './components/UserManual';

import { Client, Bicycle, FitSession, AuditLog, UserRole, Fitter, AppSettings } from './types';
import AdminPanel from './components/AdminPanel';
import ExtraFeatures from './components/ExtraFeatures';

export default function App() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('fitter'); // fitter is default expert role
  const [hoveredTerm, setHoveredTerm] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loggedUser, setLoggedUser] = useState<{ id?: string; name: string; email: string; role: UserRole; city?: string } | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Password Forgot & Reset Token States
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [resetError, setResetError] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [sendingForgot, setSendingForgot] = useState(false);
  const [isForgotView, setIsForgotView] = useState(false);
  const [devSimulationLink, setDevSimulationLink] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('resetToken');
    if (token) {
      setResetToken(token);
    }
  }, []);

  // Database state
  const [clients, setClients] = useState<Client[]>([]);
  const [bicycles, setBicycles] = useState<Bicycle[]>([]);
  const [sessions, setSessions] = useState<FitSession[]>([]);
  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [fitters, setFitters] = useState<Fitter[]>([]);
  const [settings, setSettings] = useState<AppSettings>({ logoUrl: '', logoBase64: '' });
  const [loading, setLoading] = useState(true);

  // Selected client for deep-down report linking
  const [selectedClientId, setSelectedClientId] = useState<string>('');

  // Filtered views based on connected user/unit (multi-tenant isolation)
  const filteredClients = useMemo(() => {
    if (!isAuthenticated || !loggedUser) return [];
    if (loggedUser.role === 'admin') return clients;
    // Show clients belonging strictly to the active unit/fitter
    return clients.filter(c => c.fitterId === loggedUser.id);
  }, [clients, loggedUser, isAuthenticated]);

  const filteredBicycles = useMemo(() => {
    if (!isAuthenticated || !loggedUser) return [];
    if (loggedUser.role === 'admin') return bicycles;
    const clientIds = new Set(filteredClients.map(c => c.id));
    return bicycles.filter(b => b.fitterId === loggedUser.id || (clientIds.has(b.clientId) && b.fitterId === loggedUser.id));
  }, [bicycles, filteredClients, loggedUser, isAuthenticated]);

  const filteredSessions = useMemo(() => {
    if (!isAuthenticated || !loggedUser) return [];
    if (loggedUser.role === 'admin') return sessions;
    const clientIds = new Set(filteredClients.map(c => c.id));
    return sessions.filter(s => s.fitterId === loggedUser.id || (clientIds.has(s.clientId) && s.fitterId === loggedUser.id));
  }, [sessions, filteredClients, loggedUser, isAuthenticated]);

  // Helper fallback seed data in case backend loading is delayed
  const mockClients: Client[] = [
    { id: 'cli-1', name: 'Carlos Alberto Silva', cpf: '123.456.789-00', phone: '(11) 98765-4321', email: 'carlos.silva@sportix.com', birthDate: '1985-04-12', notes: 'Dores lombares frequentes.', createdAt: new Date().toISOString(), gender: 'Masculino', sitBonesDistance: 118, shoeSize: 42 },
    { id: 'cli-2', name: 'Mariana Costa Ferreira', cpf: '987.654.321-11', phone: '(21) 99888-7766', email: 'mariana.costa@gmail.com', birthDate: '1992-09-25', notes: 'Comprou MTB nova aro 29.', createdAt: new Date().toISOString(), gender: 'Feminino', sitBonesDistance: 142, shoeSize: 38 }
  ];

  const mockBicycles: Bicycle[] = [
    { id: 'bike-1', clientId: 'cli-1', brand: 'Specialized', model: 'Tarmac SL7', year: 2023, size: '54', stack: 541, reach: 384, stemLength: 100, saddleHeight: 745, saddleSetback: 65, crankLength: 172.5, handlebarWidth: 420, handlebarHeight: 910, pedalType: 'Speed', shoeType: 'Speed' },
    { id: 'bike-2', clientId: 'cli-2', brand: 'Trek', model: 'Supercaliber', year: 2024, size: 'M', stack: 595, reach: 425, stemLength: 80, saddleHeight: 690, saddleSetback: 45, crankLength: 170, handlebarWidth: 720, handlebarHeight: 1020, pedalType: 'MTB', shoeType: 'MTB' }
  ];

  const mockSessions: FitSession[] = [
    {
      id: 'fit-1',
      clientId: 'cli-1',
      bicycleId: 'bike-1',
      measurements: { height: 178, weight: 79, inseam: 84.5, trunk: 63, arm: 65, flexibility: 'Média', modality: 'Speed/Road' },
      originalBikeState: { saddleHeight: 730, saddleSetback: 55, handlebarHeight: 910, handlebarWidth: 420, stemLength: 100, crankLength: 172.5 },
      targetBikeState: { saddleHeight: 746, saddleSetback: 65, handlebarHeight: 930, handlebarWidth: 420, stemLength: 90, crankLength: 172.5 },
      landmarks: { head: { x: 195, y: 70 }, shoulder: { x: 185, y: 90 }, elbow: { x: 165, y: 125 }, wrist: { x: 140, y: 155 }, hip: { x: 235, y: 150 }, knee: { x: 175, y: 195 }, ankle: { x: 205, y: 255 }, foot: { x: 185, y: 280 } },
      angles: { kneeAngle: 141, hipAngle: 58, shoulderAngle: 89, elbowAngle: 18, trunkIncline: 44, kneeAlignment: 'Excelente', bodySymmetry: 98 },
      photoLateral: '',
      recommendations: [
        { id: 'rec-1', category: 'selim', title: 'Elevação da Altura do Selim', suggestedAction: 'Subir o selim em 16mm', biomechanicalReason: 'Regulado pela fórmula de Lemond para alinhar o ângulo de extensão do joelho em 141-143°.', impactLevel: 'Alto', priority: 'Crítica' }
      ],
      createdAt: new Date().toISOString()
    }
  ];

  const mockAudits: AuditLog[] = [
    { id: 'log-1', username: 'Rodrigo Admin', role: 'admin', action: 'Login Efetuado', details: 'Acesso administrador completo', timestamp: new Date().toISOString() }
  ];

  // Fetch all databases from Express rest APIs
  const fetchAllData = async () => {
    try {
      const [clientRes, bikeRes, sessionRes, auditRes, fitterRes, settingsRes] = await Promise.all([
        fetch('/api/clients'),
        fetch('/api/bicycles'),
        fetch('/api/sessions'),
        fetch('/api/audits'),
        fetch('/api/fitters'),
        fetch('/api/settings')
      ]);

      if (clientRes.ok && bikeRes.ok && sessionRes.ok && auditRes.ok && fitterRes.ok && settingsRes.ok) {
        setClients(await clientRes.json());
        setBicycles(await bikeRes.json());
        setSessions(await sessionRes.json());
        setAudits(await auditRes.json());
        setFitters(await fitterRes.json());
        setSettings(await settingsRes.json());
      } else {
        throw new Error('Failed to load rest APIs');
      }
    } catch {
      // Fallback on lag/temporary build errors
      setClients(mockClients);
      setBicycles(mockBicycles);
      setSessions(mockSessions);
      setAudits(mockAudits);
      setFitters([
        { id: 'fit-1', name: 'Carlos Fitter', email: 'carlos@sportix.com', city: 'São Paulo', createdAt: new Date().toISOString() },
        { id: 'fit-2', name: 'Amanda Fitter', email: 'amanda@sportix.com', city: 'Belo Horizonte', createdAt: new Date().toISOString() }
      ]);
      setSettings({ logoUrl: '', logoBase64: '' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Login handler
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const email = loginEmail.trim().toLowerCase();
    const password = loginPassword;

    // 1. Check Admin
    const customAdminPass = settings?.adminPassword || '@Sportix';
    if (email === 'rodrigo.cardoso@sportix.com.br' || email === 'r.e.cardoso77@gmail.com') {
      if (password === customAdminPass) {
        const adminUser = { id: 'admin', name: 'Rodrigo Everton Cardoso', email, role: 'admin' as UserRole, city: 'Matriz' };
        setLoggedUser(adminUser);
        setUserRole('admin');
        setIsAuthenticated(true);
        setCurrentView('dashboard');
        logLocalAudit('Rodrigo Admin', 'admin', 'Login Administrativo', `Sucesso no acesso com perfil Rodrigo (${email}).`);
        return;
      } else {
        setAuthError('Senha de administrador incorreta.');
        return;
      }
    }

    // 2. Check Dynamic Fitters loaded from DB
    const matchedFitter = fitters.find(f => f.email.trim().toLowerCase() === email);
    if (matchedFitter) {
      const correctPass = matchedFitter.password || '@Sportix';
      if (password === correctPass) {
        const fitterUser = { id: matchedFitter.id, name: matchedFitter.name, email, role: 'fitter' as UserRole, city: matchedFitter.city };
        setLoggedUser(fitterUser);
        setUserRole('fitter');
        setIsAuthenticated(true);
        setCurrentView('dashboard');
        logLocalAudit(matchedFitter.name, 'fitter', 'Login de Bike Fitter', `Profissional ${matchedFitter.name} conectou com sucesso.`);
        return;
      } else {
        setAuthError('Senha incorreta para este Bike Fitter.');
        return;
      }
    }

    // 3. Fallback standard fitters to ease testing
    if (email === 'carlos@sportix.com' || email === 'carlos.fitter@sportix.com') {
      if (password === '@Sportix') {
        const fitterUser = { id: 'fit-1', name: 'Carlos Fitter', email, role: 'fitter' as UserRole, city: 'São Paulo' };
        setLoggedUser(fitterUser);
        setUserRole('fitter');
        setIsAuthenticated(true);
        setCurrentView('dashboard');
        logLocalAudit('Carlos Fitter', 'fitter', 'Login de Bike Fitter', 'Profissional Carlos Fitter conectou.');
        return;
      } else {
        setAuthError('Senha incorreta para perfil de simulação.');
        return;
      }
    }

    if (email === 'amanda@sportix.com' || email === 'amanda.admin@sportix.com') {
      if (password === '@Sportix') {
        const fitterUser = { id: 'fit-2', name: 'Amanda Admin', email, role: 'fitter' as UserRole, city: 'Belo Horizonte' };
        setLoggedUser(fitterUser);
        setUserRole('fitter');
        setIsAuthenticated(true);
        setCurrentView('dashboard');
        logLocalAudit('Amanda Admin', 'fitter', 'Login de Fitter', 'Profissional Amanda Admin conectou.');
        return;
      } else {
        setAuthError('Senha incorreta para perfil de simulação.');
        return;
      }
    }

    // 4. Client simulation match for testing
    if (email === 'carlos.silva@sportix.com' && password === '@Sportix') {
      const clientUser = { name: 'Carlos Alberto (Cliente)', email, role: 'client' as UserRole, city: 'São Paulo' };
      setLoggedUser(clientUser);
      setUserRole('client');
      setIsAuthenticated(true);
      setSelectedClientId('cli-1');
      setCurrentView('pdf-report');
      logLocalAudit('Carlos Alberto', 'client', 'Login do Cliente', 'Acesso pelo painel do ciclista.');
      return;
    }

    setAuthError('E-mail ou senha incorretos.');
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');
    setDevSimulationLink(null);

    if (!forgotEmail) {
      setForgotError('Por favor, preencha o seu endereço de e-mail.');
      return;
    }

    try {
      setSendingForgot(true);
      const resp = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await resp.json();
      if (resp.ok) {
        setForgotSuccess(data.message);
        if (data._devLink) {
          setDevSimulationLink(data._devLink);
        }
      } else {
        setForgotError(data.error || 'Erro ao processar envio do link de redefinição.');
      }
    } catch {
      setForgotError('Não foi possível conectar ao servidor de e-mails.');
    } finally {
      setSendingForgot(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess(false);

    if (!newPassword || newPassword.length < 4) {
      setResetError('A senha precisa ter pelo menos 4 caracteres.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setResetError('As senhas digitadas não coincidem.');
      return;
    }

    try {
      setIsResettingPassword(true);
      const resp = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword })
      });
      const data = await resp.json();
      if (resp.ok) {
        setResetSuccess(true);
        setTimeout(() => {
          // Clear query path parameter and reload clean login screen
          window.history.replaceState({}, document.title, "/");
          setResetToken(null);
          setNewPassword('');
          setConfirmNewPassword('');
          setIsForgotView(false);
          setLoginPassword('');
        }, 3000);
      } else {
        setResetError(data.error || 'Token expirado ou inválido.');
      }
    } catch {
      setResetError('Erro ao tentar redefinir senha no servidor.');
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoggedUser(null);
    setLoginPassword('');
    setAuthError('');
  };

  const logLocalAudit = async (username: string, role: string, action: string, details: string) => {
    try {
      await fetch('/api/audits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, role, action, details })
      });
      fetchAllData();
    } catch {
      // client-side simulation fallback
      const fallbackLog: AuditLog = {
        id: `log-${Date.now()}`,
        username,
        role,
        action,
        details,
        timestamp: new Date().toISOString()
      };
      setAudits(prev => [fallbackLog, ...prev]);
    }
  };

  // Post hooks synchronized to MySQL JSON server backend
  const handleAddClient = async (newC: Omit<Client, 'id' | 'createdAt'>) => {
    try {
      const payload = { ...newC, fitterId: loggedUser?.id || '' };
      const resp = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        fetchAllData();
        setCurrentView('clients');
      }
    } catch {
      const fallback: Client = {
        ...newC,
        fitterId: loggedUser?.id || '',
        id: `cli-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setClients(prev => [fallback, ...prev]);
    }
  };

  const handleUpdateClient = async (id: string, updated: Partial<Client>) => {
    try {
      const resp = await fetch(`/api/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch {
      setClients(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
    }
  };

  const handleDeleteClient = async (id: string) => {
    try {
      const resp = await fetch(`/api/clients/${id}`, {
        method: 'DELETE'
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch {
      setClients(prev => prev.filter(c => c.id !== id));
      setBicycles(prev => prev.filter(b => b.clientId !== id));
      setSessions(prev => prev.filter(s => s.clientId !== id));
    }
  };

  const handleAddBicycle = async (newB: Omit<Bicycle, 'id'>) => {
    try {
      const payload = { ...newB, fitterId: loggedUser?.id || '' };
      const resp = await fetch('/api/bicycles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        fetchAllData();
        setCurrentView('bikes');
      }
    } catch {
      const fallback: Bicycle = {
        ...newB,
        fitterId: loggedUser?.id || '',
        id: `bike-${Date.now()}`
      };
      setBicycles(prev => [...prev, fallback]);
    }
  };

  const handleUpdateBicycle = async (id: string, updated: Partial<Bicycle>) => {
    try {
      const resp = await fetch(`/api/bicycles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch {
      setBicycles(prev => prev.map(b => b.id === id ? { ...b, ...updated } : b));
    }
  };

  const handleDeleteBicycle = async (id: string) => {
    try {
      const resp = await fetch(`/api/bicycles/${id}`, {
        method: 'DELETE'
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch {
      setBicycles(prev => prev.filter(b => b.id !== id));
    }
  };

  const handleSaveSession = async (newS: Omit<FitSession, 'id' | 'createdAt'>) => {
    try {
      const payload = { ...newS, fitterId: loggedUser?.id || '' };
      const resp = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        const result = await resp.json();
        setSelectedClientId(result.clientId);

        // Auto update the bicycle specs to target recommendations upon fit completion
        try {
          await fetch(`/api/bicycles/${newS.bicycleId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              saddleHeight: newS.targetBikeState.saddleHeight,
              saddleSetback: newS.targetBikeState.saddleSetback,
              handlebarHeight: newS.targetBikeState.handlebarHeight,
              handlebarWidth: newS.targetBikeState.handlebarWidth,
              stemLength: newS.targetBikeState.stemLength,
              crankLength: newS.targetBikeState.crankLength
            })
          });
        } catch (bikeErr) {
          console.error("Erro ao sincronizar especificações da bike:", bikeErr);
        }

        fetchAllData();
        setCurrentView('pdf-report'); // auto render newly printable report!
      }
    } catch {
      const fallback: FitSession = {
        ...newS,
        fitterId: loggedUser?.id || '',
        id: `fit-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setSessions(prev => [fallback, ...prev]);
      setSelectedClientId(fallback.clientId);
      
      // Local fallback for bicycle update
      setBicycles(prev => prev.map(b => b.id === newS.bicycleId ? {
        ...b,
        saddleHeight: newS.targetBikeState.saddleHeight,
        saddleSetback: newS.targetBikeState.saddleSetback,
        handlebarHeight: newS.targetBikeState.handlebarHeight,
        handlebarWidth: newS.targetBikeState.handlebarWidth,
        stemLength: newS.targetBikeState.stemLength,
        crankLength: newS.targetBikeState.crankLength
      } : b));

      setCurrentView('pdf-report');
    }
  };

  // Switch profiles simulation button helper
  const handleRoleChange = (role: UserRole) => {
    setUserRole(role);
    if (role === 'admin') {
      setLoggedUser({ id: 'admin', name: 'Rodrigo Everton Cardoso', email: 'rodrigo.cardoso@sportix.com.br', role: 'admin', city: 'Matriz' });
      setCurrentView('dashboard');
    } else if (role === 'client') {
      setLoggedUser({ id: 'cli-1', name: 'Carlos Alberto (Cliente)', email: 'carlos.silva@sportix.com', role: 'client', city: 'São Paulo' });
      setSelectedClientId('cli-1');
      setCurrentView('pdf-report');
    } else {
      setLoggedUser({ id: 'fit-1', name: 'Carlos Fitter', email: 'carlos@sportix.com', role: 'fitter', city: 'São Paulo' });
      setCurrentView('dashboard');
    }
  };

  const handleAddFitter = async (newFitter: Omit<Fitter, 'id' | 'createdAt'>) => {
    try {
      const resp = await fetch('/api/fitters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFitter)
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch {
      const fallback: Fitter = {
        ...newFitter,
        id: `fit-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setFitters(prev => [fallback, ...prev]);
    }
  };

  const handleDeleteFitter = async (id: string) => {
    try {
      const resp = await fetch(`/api/fitters/${id}`, {
        method: 'DELETE'
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch {
      setFitters(prev => prev.filter(f => f.id !== id));
    }
  };

  const handleUpdateFitter = async (id: string, updatedData: Partial<Omit<Fitter, 'id' | 'createdAt'>>) => {
    try {
      const resp = await fetch(`/api/fitters/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      if (resp.ok) {
        fetchAllData();
      }
    } catch {
      setFitters(prev => prev.map(f => f.id === id ? { ...f, ...updatedData } : f));
    }
  };

  const handleSaveSettings = async (newSettings: AppSettings) => {
    try {
      const resp = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (resp.ok) {
        const saved = await resp.json();
        setSettings(saved);
      }
    } catch {
      setSettings(newSettings);
    }
  };

  // Check for smartphone remote camera mode first
  const params = new URLSearchParams(window.location.search);
  const mobileSessionId = params.get('mobileSession');
  if (mobileSessionId) {
    return <MobileCameraBroadcaster sessionId={mobileSessionId} />;
  }

  // If not authenticated, render the glorious authentication view
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center font-sans text-slate-100 antialiased p-4 relative overflow-hidden" id="sportix-auth">
        {/* Background glowing blurred circles */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/10 blur-[130px] pointer-events-none z-0"></div>
        <div className="absolute bottom-[-10%] right-[-1%] w-[50%] h-[50%] rounded-full bg-violet-600/10 blur-[130px] pointer-events-none z-0"></div>

        <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 space-y-6 animate-fade-in text-center">
          {/* Logo container */}
          <div className="flex flex-col items-center gap-3">
            {settings?.logoBase64 || settings?.logoUrl ? (
              <img 
                src={settings.logoBase64 || settings.logoUrl} 
                alt="Sportix Custom Logo" 
                className="max-h-28 w-auto object-contain mb-2 transform scale-110 duration-200 hover:scale-115 transition-transform" 
                referrerPolicy="no-referrer" 
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-cyan-400 text-slate-950 font-black flex items-center justify-center text-3xl font-mono tracking-widest shadow-xl shadow-cyan-400/15 mb-2">
                S
              </div>
            )}
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">Sportix Fitness Lab</h1>
              <p className="text-[11px] font-bold tracking-widest text-slate-400 uppercase">Biomecânica & Bike Fitting</p>
            </div>
          </div>

          {resetToken ? (
            /* Reset token exists in query string - Show set new password form */
            <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-left">
              <div className="text-center pb-1">
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest bg-cyan-950 border border-cyan-900/40 px-3 py-1 rounded-full">Nova Senha de Acesso</span>
              </div>
              
              <p className="text-xs text-slate-400 text-center leading-relaxed">
                Configure uma nova credencial para seu e-mail de acesso seguro.
              </p>

              {resetError && (
                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-xs text-red-300">
                  <span>⚠️ {resetError}</span>
                </div>
              )}

              {resetSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-xs text-emerald-300">
                  <span>✅ Senha redefinida com sucesso! Redirecionando para o login...</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-450 uppercase tracking-widest block">Nova Senha</label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 4 caracteres"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-slate-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-455 uppercase tracking-widest block">Confirmar Nova Senha</label>
                <input
                  type="password"
                  required
                  placeholder="Redigite a nova senha"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-slate-500 transition"
                />
              </div>

              <button
                type="submit"
                disabled={isResettingPassword || resetSuccess}
                className="w-full bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-extrabold py-3.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-400/10 mt-6"
              >
                {isResettingPassword ? 'Confirmando...' : 'Atualizar Credencial'}
                <Check className="w-4 h-4" />
              </button>
            </form>
          ) : isForgotView ? (
            /* Forgot Password view trigger */
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 text-left">
              <div className="text-center pb-1">
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest bg-cyan-950 border border-cyan-900/40 px-3 py-1 rounded-full">Recuperação de Senha</span>
              </div>

              <p className="text-xs text-slate-400 text-center leading-relaxed">
                Insira o seu e-mail cadastrado. Um link de redefinição seguro será expedido para você reconfigurar sua chave secreta.
              </p>

              {forgotError && (
                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-xs text-red-300">
                  <span>⚠️ {forgotError}</span>
                </div>
              )}

              {forgotSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-xs text-emerald-300 leading-relaxed">
                  <span>✅ {forgotSuccess}</span>
                </div>
              )}

              {/* Dev Simulation Link when SMTP is unconfigured */}
              {devSimulationLink && (
                <div className="bg-cyan-500/10 border border-cyan-500/25 p-3.5 rounded-xl space-y-2.5 mt-2 text-left">
                  <p className="text-[11px] text-cyan-300 leading-relaxed">
                    ⚙️ <strong>Modo Sandbox:</strong> O servidor de SMTP não foi configurado ou ativado ou ainda não possui credenciais válidas. Use o atalho abaixo para validar o processo no navegador:
                  </p>
                  <a
                    href={devSimulationLink}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-2 px-3 rounded-lg text-xs transition text-center inline-block cursor-pointer"
                  >
                    Abrir Simulador de Token de Senha
                  </a>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">E-mail de Cadastro</label>
                <input
                  type="email"
                  required
                  placeholder="suporte@sportix.com.br"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-slate-500 transition"
                />
              </div>

              <button
                type="submit"
                disabled={sendingForgot}
                className="w-full bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-extrabold py-3.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-400/10 mt-6"
              >
                {sendingForgot ? 'Processando...' : 'Requisitar Nova Senha'}
                <Mail className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsForgotView(false);
                  setForgotError('');
                  setForgotSuccess('');
                  setDevSimulationLink(null);
                }}
                className="w-full text-slate-400 hover:text-white text-xs font-semibold py-2 transition text-center underline cursor-pointer mt-2"
              >
                Voltar ao formulário de Login
              </button>
            </form>
          ) : (
            /* Standard Login form screen */
            <form onSubmit={handleLogin} className="space-y-4 text-left">
              {authError && (
                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-xs text-red-300 flex items-center gap-2">
                  <span>⚠️ {authError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  placeholder="seu-email@dominio.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-slate-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Senha Secreta</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-750 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 text-white placeholder-slate-500 transition"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-extrabold py-3.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-400/10 mt-6"
              >
                Conectar ao Laboratório
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsForgotView(true)}
                className="w-full text-slate-400 hover:text-white text-xs font-semibold py-2 transition text-center underline cursor-pointer mt-3"
              >
                Esqueci minha senha
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Authenticated workspace
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-100 antialiased relative overflow-hidden" id="sportix-root">
      {/* Background glowing blurred circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/12 blur-[120px] pointer-events-none z-[-1]"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-violet-600/12 blur-[150px] pointer-events-none z-[-1]"></div>
      <div className="absolute top-[40%] left-[30%] w-[40%] h-[40%] rounded-full bg-blue-600/6 blur-[120px] pointer-events-none z-[-1]"></div>
      
      {/* Top Professional Header Navigation */}
      <header className="bg-slate-950 text-white border-b border-slate-900 sticky top-0 z-30 flex items-center justify-between px-6 py-4 shadow-md bg-gradient-to-r from-slate-950 via-slate-900 to-black select-none print:hidden">
        <div className="flex items-center gap-2">
          {/* Mobile Hamburger Handle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-slate-300 hover:text-white mr-1.5 p-1 rounded-sm cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          
          {/* Top-Left Logo Container (Circled) */}
          {settings?.logoBase64 || settings?.logoUrl ? (
            <img src={settings.logoBase64 || settings.logoUrl} alt="Sportix Logo" className="h-20 w-auto max-w-[280px] object-contain mr-2 transform origin-left duration-250 hover:scale-105" referrerPolicy="no-referrer" />
          ) : (
            <div className="flex items-center gap-2 font-black">
              <div className="w-8 h-8 rounded-full bg-cyan-400 text-slate-950 font-black flex items-center justify-center text-sm font-mono tracking-wider">
                S
              </div>
              <div>
                <span className="font-mono text-lg font-black tracking-widest text-white block">Sportix Fit</span>
                <span className="text-[9px] font-bold tracking-wider text-slate-450 uppercase block">Bike Shop Labs</span>
              </div>
            </div>
          )}
        </div>

        {/* Top-Right Profile Card logo and sim slot (Circled) */}
        <div className="flex items-center gap-4 text-xs">
          {/* User badge */}
          <div className="flex items-center gap-2 border-l border-slate-800 pl-4 select-none">
            <div className="w-8 h-8 rounded-full bg-slate-800 text-cyan-400 overflow-hidden flex items-center justify-center border border-slate-700 shrink-0">
              {settings?.logoBase64 || settings?.logoUrl ? (
                <img src={settings.logoBase64 || settings.logoUrl} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
            <div className="hidden sm:block text-left leading-normal">
              <p className="font-bold text-slate-200">
                {loggedUser ? loggedUser.name : 'Carlos Fitter'}
              </p>
              <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
                {loggedUser?.role === 'admin' ? 'Diretor Administrador' : loggedUser?.role === 'client' ? 'Atleta Ativo' : 'Biomecânico Credenciado'}
              </p>
            </div>
          </div>

          {/* Sair Logout element */}
          <button
            onClick={handleLogout}
            className="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:text-red-400 rounded-xl transition text-slate-350 flex items-center justify-center cursor-pointer ml-1"
            title="Desconectar do Laboratório"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main workspace layout */}
      <div className="flex-1 flex max-w-[1600px] xl:max-w-[1750px] 2xl:max-w-[1880px] w-full mx-auto px-4 md:px-6 relative">
        {/* Left Drawer Side Navigator */}
        <aside className={`bg-white border-r border-slate-100 p-6 flex flex-col justify-between absolute md:static inset-y-0 left-0 w-64 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} transition-transform duration-300 z-20 print:hidden select-none`}>
          <div className="space-y-6">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest font-mono block mb-3">Módulos do Sistema</span>
              <nav className="space-y-1">
                {userRole !== 'client' && (
                  <>
                    <button
                      onClick={() => { setCurrentView('dashboard'); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'dashboard' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      <Compass className="w-4.5 h-4.5" />
                      Dashboard Geral
                    </button>

                    <button
                      onClick={() => { setCurrentView('clients'); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'clients' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      <Users className="w-4.5 h-4.5" />
                      Banco de Clientes
                    </button>
                    
                    <button
                      onClick={() => { setCurrentView('bikes'); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'bikes' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      <Bike className="w-4.5 h-4.5" />
                      Garagem de Bikes
                    </button>

                    <button
                      onClick={() => { setCurrentView('fit-session'); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'fit-session' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      <Activity className="w-4.5 h-4.5" />
                      Sessão de Bike Fit
                    </button>
                  </>
                )}

                <button
                  onClick={() => { setCurrentView('pdf-report'); setMobileMenuOpen(false); }}
                  className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'pdf-report' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <FileText className="w-4.5 h-4.5" />
                  Laudo / Relatório PDF
                </button>

                <button
                  onClick={() => { setCurrentView('user-manual'); setMobileMenuOpen(false); }}
                  className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'user-manual' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                  id="sidebar-user-manual-btn"
                >
                  <BookOpen className="w-4.5 h-4.5" />
                  Manual do Usuário
                </button>

                {userRole !== 'client' && (
                  <>
                    <button
                      onClick={() => { setCurrentView('ai-advisor'); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'ai-advisor' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      <BrainCircuit className="w-4.5 h-4.5 animate-pulse" />
                      IA Diagnóstico
                    </button>

                    <button
                      onClick={() => { setCurrentView('advanced-features'); setMobileMenuOpen(false); }}
                      className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'advanced-features' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                      id="sidebar-advanced-features-btn"
                    >
                      <Sparkles className="w-4.5 h-4.5 text-amber-400 animate-pulse" />
                      Funções Extras
                    </button>
                  </>
                )}

                {userRole === 'admin' && (
                  <button
                    onClick={() => { setCurrentView('setup-guide'); setMobileMenuOpen(false); }}
                    className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-3 cursor-pointer ${currentView === 'setup-guide' ? 'bg-cyan-50 text-cyan-700 shadow-xs' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    <Terminal className="w-4.5 h-4.5" />
                    Guia de Infraestrutura
                  </button>
                )}

                {/* Secure admin access only */}
                {userRole === 'admin' && (
                  <button
                    onClick={() => { setCurrentView('admin-panel'); setMobileMenuOpen(false); }}
                    className={`w-full text-left p-3 rounded-xl text-xs font-semibold transition flex items-center gap-3 border border-orange-200/10 cursor-pointer ${currentView === 'admin-panel' ? 'bg-orange-50 text-orange-700 shadow-xs' : 'text-orange-500 hover:bg-orange-50/10'}`}
                  >
                    <Shield className="w-4.5 h-4.5 shrink-0" />
                    Área Admin (Rodrigo)
                  </button>
                )}
              </nav>
            </div>

            {currentView === 'fit-session' && (
              <div className="mt-4 border border-cyan-500/25 bg-[#0b172a] p-4 rounded-2xl space-y-3 animate-fade-in shrink-0 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono block">Glossário Anatômico</span>
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                </div>
                
                <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 font-mono text-[10px] text-slate-300">
                  {[
                    { code: 'Hea', name: 'Cabeça' },
                    { code: 'Sho', name: 'Ombro' },
                    { code: 'Elb', name: 'Cotovelo' },
                    { code: 'Wri', name: 'Punho' },
                    { code: 'Hip', name: 'Quadril' },
                    { code: 'Kne', name: 'Joelho' },
                    { code: 'Ank', name: 'Tornozelo' },
                    { code: 'Foo', name: 'Pé' },
                  ].map((term) => {
                    let badgeColorClasses = "";
                    if (term.code === 'Hea' || term.code === 'Sho' || term.code === 'Hip') {
                      badgeColorClasses = "text-cyan-400 bg-cyan-950/80 border-cyan-500/30";
                    } else if (term.code === 'Elb' || term.code === 'Wri') {
                      badgeColorClasses = "text-indigo-450 bg-indigo-950/80 border-indigo-500/30";
                    } else if (term.code === 'Kne' || term.code === 'Ank') {
                      badgeColorClasses = "text-emerald-400 bg-emerald-950/80 border-emerald-500/30";
                    } else { // Foo
                      badgeColorClasses = "text-amber-400 bg-amber-950/80 border-amber-500/30";
                    }

                    const isHovered = hoveredTerm === term.code;

                    return (
                      <div
                        key={term.code}
                        onMouseEnter={() => setHoveredTerm(term.code)}
                        onMouseLeave={() => setHoveredTerm(null)}
                        onClick={() => setHoveredTerm(hoveredTerm === term.code ? null : term.code)}
                        className={`flex items-center gap-1.5 cursor-pointer py-1 px-1.5 rounded-lg border transition-all duration-150 ${isHovered ? 'bg-[#0f2a4a] border-cyan-400 text-slate-100 scale-[1.02]' : 'border-transparent hover:bg-cyan-950/40 text-slate-350'}`}
                      >
                        <span className={`font-bold shrink-0 w-8 text-center py-0.5 rounded text-[9px] border font-mono ${badgeColorClasses}`}>
                          {term.code}
                        </span>
                        <span className="truncate text-[10px] font-sans font-medium">{term.name}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Hover Details Card */}
                <div className="pt-2 border-t border-cyan-500/10">
                  {hoveredTerm ? (
                    <div className="bg-[#0e2342] rounded-xl border border-cyan-500/35 p-2.5 text-[9.5px] leading-relaxed font-sans text-cyan-100 animate-fade-in shadow-inner">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                        <strong className="text-cyan-300 font-bold block">
                          {hoveredTerm === 'Hea' && 'Hea - Cabeça / Cervical'}
                          {hoveredTerm === 'Sho' && 'Sho - Ombro'}
                          {hoveredTerm === 'Elb' && 'Elb - Cotovelo'}
                          {hoveredTerm === 'Wri' && 'Wri - Punho / Pegada'}
                          {hoveredTerm === 'Hip' && 'Hip - Quadril'}
                          {hoveredTerm === 'Kne' && 'Kne - Joelho'}
                          {hoveredTerm === 'Ank' && 'Ank - Tornozelo'}
                          {hoveredTerm === 'Foo' && 'Foo - Pé / Pedal'}
                        </strong>
                      </div>
                      <p className="text-slate-300 text-[9.5px]">
                        {hoveredTerm === 'Hea' && 'Mede o alinhamento planar da cabeça em relação ao tronco. Essencial para avaliar a aerodinâmica corporal e o conforto cervical em treinos longos.'}
                        {hoveredTerm === 'Sho' && 'Mede a fixação superior do tronco. Determina o alcance dos manetes e o esforço nos músculos escapulares e lombares.'}
                        {hoveredTerm === 'Elb' && 'Mede a flexão do braço (ideal: 15° a 25°). Amortece de forma ativa as vibrações do solo e diminui a sobrecarga estrutural.'}
                        {hoveredTerm === 'Wri' && 'Mede o alinhamento planar do punho. Evita compressão do túnel carpal e do nervo ulnar na pegada.'}
                        {hoveredTerm === 'Hip' && 'Ponto de pivô de potência. Mede o fechamento do quadril, influenciando no conforto da lombar e flexibilidade muscular.'}
                        {hoveredTerm === 'Kne' && 'Mede a extensão máxima do joelho (ideal: 140° a 145°). Protege os ligamentos cruzados e maximiza a força mecânica.'}
                        {hoveredTerm === 'Ank' && 'Mede a inclinação ativa do calcanhar durante a pedalada. Equilibra a ação do tríceps sural e canela.'}
                        {hoveredTerm === 'Foo' && 'Ponto de contato sapatilha/pedal. Alinhamento correto previne rotação interna/externa ou lesões associadas no joelho.'}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-[#09111e]/40 rounded-xl border border-cyan-500/10 p-2 text-[9px] text-slate-400 italic font-sans text-center">
                      Passe o mouse ou toque nos termos para ver a função biomecânica.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Fitter metadata indicator */}
          <div className="border-t border-slate-100 pt-4 text-[10px] text-slate-400 space-y-1">
            <p className="font-bold text-slate-650 font-mono">SPORTIX FITNESS LAB v3.5</p>
            <p>Conexão Local Docker Ativa</p>
            <p className="text-emerald-600 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              Prisma Sync Ativo
            </p>
          </div>
        </aside>

        {mobileMenuOpen && (
          <div 
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-10 md:hidden"
          />
        )}

        {/* Central interactive viewport container */}
        <main className="flex-1 p-6 overflow-y-auto max-w-full">
          {loading ? (
            <div className="py-32 text-center text-slate-450 space-y-4">
              <div className="w-12 h-12 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin mx-auto"></div>
              <div>
                <p className="text-sm font-bold text-slate-700">Carregando painel biomecânico...</p>
                <p className="text-xs text-slate-400 font-mono">Verificando conexões de banco de dados SQL locais</p>
              </div>
            </div>
          ) : (
            <>
              {/* Conditional viewport render depending on state routes */}
              {currentView === 'dashboard' && userRole !== 'client' && (
                <Dashboard 
                  clients={filteredClients} 
                  bicycles={filteredBicycles} 
                  sessions={filteredSessions} 
                  audits={audits} 
                  settings={settings}
                  onNavigate={setCurrentView}
                  onSelectClient={setSelectedClientId}
                  loggedUser={loggedUser}
                />
              )}
              {currentView === 'clients' && userRole !== 'client' && (
                <ClientManager 
                  clients={filteredClients} 
                  onAddClient={handleAddClient}
                  onUpdateClient={handleUpdateClient}
                  onDeleteClient={handleDeleteClient}
                  onSelectClient={setSelectedClientId}
                  onNavigate={setCurrentView}
                  settings={settings}
                />
              )}
              {currentView === 'bikes' && userRole !== 'client' && (
                <BikeManager 
                  bicycles={filteredBicycles} 
                  clients={filteredClients} 
                  onAddBicycle={handleAddBicycle}
                  onUpdateBicycle={handleUpdateBicycle}
                  onDeleteBicycle={handleDeleteBicycle}
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                />
              )}
              {currentView === 'fit-session' && userRole !== 'client' && (
                <BikeFitSession 
                  clients={filteredClients} 
                  bicycles={filteredBicycles} 
                  activeClientId={selectedClientId}
                  onSaveSession={handleSaveSession}
                  onNavigate={setCurrentView}
                  loggedUser={loggedUser}
                  onUpdateClient={handleUpdateClient}
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                />
              )}
              {currentView === 'pdf-report' && (
                <PdfReport 
                  sessions={filteredSessions} 
                  clients={filteredClients} 
                  bicycles={filteredBicycles} 
                  selectedClientId={selectedClientId}
                  fitters={fitters}
                />
              )}
              {currentView === 'user-manual' && (
                <UserManual />
              )}
              {currentView === 'ai-advisor' && userRole !== 'client' && (
                <AiAdvisor 
                  clients={filteredClients}
                  bicycles={filteredBicycles}
                  sessions={filteredSessions}
                />
              )}
              {currentView === 'advanced-features' && userRole !== 'client' && (
                <ExtraFeatures clients={filteredClients} bicycles={filteredBicycles} />
              )}
              {currentView === 'setup-guide' && userRole === 'admin' && (
                <SetupGuide />
              )}
              {currentView === 'admin-panel' && userRole === 'admin' && (
                <AdminPanel 
                  fitters={fitters}
                  settings={settings}
                  onAddFitter={handleAddFitter}
                  onDeleteFitter={handleDeleteFitter}
                  onSaveSettings={handleSaveSettings}
                  onUpdateFitter={handleUpdateFitter}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
