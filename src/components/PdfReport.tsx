/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { 
  FileText, 
  Printer, 
  Bike, 
  User, 
  CheckCircle2, 
  Sliders, 
  Compass, 
  ArrowRight,
  Sparkles,
  Download,
  Mail,
  X,
  AlertCircle
} from 'lucide-react';
import { Client, Bicycle, FitSession } from '../types';

interface PdfReportProps {
  sessions: FitSession[];
  clients: Client[];
  bicycles: Bicycle[];
  selectedClientId?: string;
  fitters?: any[];
}

export default function PdfReport({
  sessions,
  clients,
  bicycles,
  selectedClientId,
  fitters = []
}: PdfReportProps) {
  // Use selected client or first session in database
  const activeClient = clients.find(c => c.id === selectedClientId) || clients[0];
  const clientSessions = sessions.filter(s => s.clientId === activeClient?.id);
  const activeSession = clientSessions[0] || sessions[0];
  const activeBike = bicycles.find(b => b.id === activeSession?.bicycleId);

  const getFitterName = () => {
    if (!activeSession) return 'Assinatura Técnica do Fitter';
    if (activeSession.fitterId === 'admin') return 'Rodrigo Everton Cardoso';
    const found = fitters.find(f => f.id === activeSession.fitterId);
    if (found) return found.name;
    return activeSession.fitterSignature || 'Biomecânico Credenciado Sportix';
  };

  const reportRef = useRef<HTMLDivElement>(null);

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailRecipient, setEmailRecipient] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSmtpMissing, setIsSmtpMissing] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const openEmailModal = () => {
    setEmailRecipient(activeClient?.email || '');
    setEmailSubject(`Laudo Técnico de Bike Fit - Sportix - ${activeClient?.name || 'Cliente'}`);
    setEmailStatus('idle');
    setErrorMessage('');
    setIsSmtpMissing(false);
    setIsEmailModalOpen(true);
  };

  const handleSendEmail = async () => {
    if (!emailRecipient.trim()) {
      setErrorMessage('Por favor, informe o e-mail do destinatário.');
      setEmailStatus('error');
      return;
    }

    setEmailStatus('sending');
    setErrorMessage('');
    setIsSmtpMissing(false);

    const athleteName = activeClient?.name || 'Cliente';
    const bikeBrand = activeBike?.brand || '';
    const bikeModel = activeBike?.model || '';
    const fitterName = getFitterName();
    const sessionDate = formatDate(activeSession.createdAt);

    const saddleHeightBefore = activeSession.originalBikeState.saddleHeight || '730';
    const saddleHeightAfter = activeSession.targetBikeState.saddleHeight;
    const saddleSetbackBefore = activeSession.originalBikeState.saddleSetback || '55';
    const saddleSetbackAfter = activeSession.targetBikeState.saddleSetback;
    const stemLengthBefore = activeSession.originalBikeState.stemLength || '100';
    const stemLengthAfter = activeSession.targetBikeState.stemLength;
    const handlebarWidthBefore = activeSession.originalBikeState.handlebarWidth || '420';
    const handlebarWidthAfter = activeSession.targetBikeState.handlebarWidth;

    const kneeAngle = activeSession.angles.kneeAngle;
    const hipAngle = activeSession.angles.hipAngle;
    const elbowAngle = activeSession.angles.elbowAngle;
    const trunkIncline = activeSession.angles.trunkIncline;
    const bodySymmetry = activeSession.angles.bodySymmetry;

    const recommendationsHtml = activeSession.recommendations.map(rec => `
      <div style="margin-bottom: 12px; padding: 12px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
        <div style="font-weight: bold; font-size: 13px; color: #0f172a;">${rec.title} <span style="font-size: 9px; padding: 2px 6px; background-color: #06b6d4; color: #ffffff; border-radius: 4px; margin-left: 8px; font-weight: bold; text-transform: uppercase;">${rec.priority}</span></div>
        <div style="font-family: monospace; font-size: 11px; color: #0891b2; margin-top: 4px;">Sugestão: ${rec.suggestedAction}</div>
        <div style="font-size: 11px; color: #64748b; margin-top: 4px;">${rec.biomechanicalReason}</div>
      </div>
    `).join('');

    const htmlBody = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f8fafc; padding: 40px 20px; color: #1e293b;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
          <!-- Header -->
          <div style="background-color: #0f172a; padding: 30px; text-align: center; border-bottom: 4px solid #22d3ee;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase;">Sportix Fitness Lab</h1>
            <p style="color: #94a3b8; margin: 5px 0 0 0; font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 2px;">Laudo Técnico de Bike Fit Certificado</p>
          </div>
          
          <!-- Body Content -->
          <div style="padding: 40px 30px;">
            <p style="font-size: 16px; line-height: 1.6; color: #334155; margin-top: 0;">Olá, <strong>${athleteName}</strong>!</p>
            <p style="font-size: 14px; line-height: 1.6; color: #64748b;">Seu laudo de ajuste biomecânico de Bike Fit está pronto! Abaixo, confira as métricas e os ajustes técnicos detalhados da sua sessão.</p>
            
            <!-- Session Meta -->
            <div style="background-color: #f1f5f9; border-radius: 12px; padding: 20px; margin: 25px 0; border: 1px solid #e2e8f0;">
              <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                <tr>
                  <td style="padding: 4px 0; color: #64748b;"><strong>Atleta:</strong></td>
                  <td style="padding: 4px 0; color: #1e293b; text-align: right; font-weight: bold;">${athleteName}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748b;"><strong>Bicicleta:</strong></td>
                  <td style="padding: 4px 0; color: #1e293b; text-align: right; font-weight: bold;">${bikeBrand} ${bikeModel}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748b;"><strong>Biomecânico:</strong></td>
                  <td style="padding: 4px 0; color: #1e293b; text-align: right; font-weight: bold;">${fitterName}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; color: #64748b;"><strong>Data:</strong></td>
                  <td style="padding: 4px 0; color: #1e293b; text-align: right; font-weight: bold;">${sessionDate}</td>
                </tr>
              </table>
            </div>

            <!-- Core Adjustments -->
            <h3 style="color: #0f172a; font-size: 15px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-top: 30px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Ajustes de Cockpit Recomendados</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; margin-bottom: 25px;">
              <thead>
                <tr style="background-color: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                  <th style="padding: 10px; color: #475569;">Componente</th>
                  <th style="padding: 10px; color: #475569; text-align: center;">Antes</th>
                  <th style="padding: 10px; color: #0891b2; text-align: center; font-weight: bold;">Depois (Ajustado)</th>
                </tr>
              </thead>
              <tbody>
                <tr style="border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 10px; color: #334155; font-weight: bold;">Altura do Selim</td>
                  <td style="padding: 10px; color: #64748b; text-align: center;">${saddleHeightBefore} mm</td>
                  <td style="padding: 10px; color: #0891b2; text-align: center; font-weight: bold;">${saddleHeightAfter} mm</td>
                </tr>
                <tr style="border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 10px; color: #334155; font-weight: bold;">Recuo do Selim</td>
                  <td style="padding: 10px; color: #64748b; text-align: center;">${saddleSetbackBefore} mm</td>
                  <td style="padding: 10px; color: #0891b2; text-align: center; font-weight: bold;">${saddleSetbackAfter} mm</td>
                </tr>
                <tr style="border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 10px; color: #334155; font-weight: bold;">Mesa / Avanço</td>
                  <td style="padding: 10px; color: #64748b; text-align: center;">${stemLengthBefore} mm</td>
                  <td style="padding: 10px; color: #0891b2; text-align: center; font-weight: bold;">${stemLengthAfter} mm</td>
                </tr>
                <tr style="border-bottom: 1px solid #f1f5f9;">
                  <td style="padding: 10px; color: #334155; font-weight: bold;">Largura do Guidão</td>
                  <td style="padding: 10px; color: #64748b; text-align: center;">${handlebarWidthBefore} mm</td>
                  <td style="padding: 10px; color: #0891b2; text-align: center; font-weight: bold;">${handlebarWidthAfter} mm</td>
                </tr>
              </tbody>
            </table>

            <!-- Angular computed metrics -->
            <h3 style="color: #0f172a; font-size: 15px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-top: 30px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Métricas Angulares Obtidas</h3>
            <div style="background-color: #f8fafc; border-radius: 12px; padding: 20px; font-size: 13px; line-height: 1.6; border: 1px solid #e2e8f0; margin-bottom: 25px;">
              <ul style="margin: 0; padding-left: 20px; color: #334155;">
                <li style="margin-bottom: 6px;"><strong>Joelho (Extensão):</strong> ${kneeAngle}° (Ideal: 140° a 145°)</li>
                <li style="margin-bottom: 6px;"><strong>Hip / Quadril:</strong> ${hipAngle}° (Ideal: 55° a 70°)</li>
                <li style="margin-bottom: 6px;"><strong>Elbow / Cotovelo:</strong> ${elbowAngle}° (Ideal: 15° a 25°)</li>
                <li style="margin-bottom: 6px;"><strong>Inclinação do Tronco:</strong> ${trunkIncline}° (Ideal: 42° a 48°)</li>
                <li style="margin-bottom: 6px;"><strong>Simetria Corporal:</strong> ${bodySymmetry}%</li>
              </ul>
            </div>

            <!-- Procedimentos -->
            <h3 style="color: #0f172a; font-size: 15px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-top: 30px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Procedimentos Biomecânicos Finais</h3>
            <div>
              ${recommendationsHtml}
            </div>

            ${activeSession.fitterComments ? `
              <h3 style="color: #0f172a; font-size: 15px; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-top: 30px; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Parecer Clínico Geral</h3>
              <p style="background-color: #f8fafc; padding: 15px; border-radius: 8px; font-size: 13px; color: #475569; font-style: italic; border: 1px solid #e2e8f0;">"${activeSession.fitterComments}"</p>
            ` : ''}

            <div style="margin-top: 40px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 25px;">
              <p style="font-size: 11px; color: #94a3b8; margin-bottom: 15px;">Este é um relatório gerado por Sportix advanced bike fitting software.</p>
              <div style="color: #475569; font-size: 12px; line-height: 1.5;">
                <strong>Sportix advanced bike biomechanics</strong><br>
                Laboratório Avançado de Biomecânica de Ciclismo
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailRecipient,
          subject: emailSubject,
          html: htmlBody
        })
      });

      const data = await response.json();

      if (data.success) {
        setEmailStatus('success');
      } else if (data.error === 'SMTP_NOT_CONFIGURED') {
        setIsSmtpMissing(true);
        setErrorMessage(data.message || 'SMTP não configurado.');
        setEmailStatus('error');
      } else {
        setErrorMessage(data.error || 'Ocorreu um erro ao enviar o e-mail.');
        setEmailStatus('error');
      }
    } catch (error: any) {
      console.error(error);
      setErrorMessage('Falha de rede ou de servidor ao tentar enviar o e-mail.');
      setEmailStatus('error');
    }
  };

  if (!activeSession) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 text-slate-400 space-y-4">
        <FileText className="w-12 h-12 text-slate-300 mx-auto" />
        <div>
          <h3 className="font-bold text-slate-700 text-base">Nenhum Laudo Disponível</h3>
          <p className="text-xs">Realize e finalize uma sessão de Bike Fit para gerar o laudo técnico.</p>
        </div>
      </div>
    );
  }

  // Formatting helpers
  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR');
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Action panel */}
      <div className="flex justify-between items-center bg-white p-6 border border-slate-100 rounded-2xl print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Laudo Técnico de Bike Fit</h2>
          <p className="text-xs text-slate-400">Emissão de relatório certificado e vetorizado pronto para impressão ou download</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openEmailModal}
            className="bg-cyan-600 border border-cyan-700 text-white hover:bg-cyan-700 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition shadow-xs"
          >
            <Mail className="w-4 h-4" />
            Enviar por E-mail
          </button>
          <button
            onClick={handlePrint}
            className="bg-slate-900 border border-slate-800 text-white hover:bg-slate-850 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-pointer transition shadow-xs"
          >
            <Printer className="w-4 h-4" />
            Imprimir Laudo
          </button>
        </div>
      </div>

      {/* Main vector printable report frame */}
      <div 
        ref={reportRef}
        className="bg-white border border-slate-200 max-w-4xl mx-auto p-8 md:p-12 rounded-3xl shadow-xs space-y-8 print:p-0 print:border-none print:shadow-none animate-fade-in"
        id="printable-report-body"
      >
        {/* Document Header */}
        <div className="flex justify-between items-start border-b border-slate-100 pb-8">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-cyan-400 font-extrabold flex items-center justify-center text-sm font-mono tracking-wider">S</div>
              <span className="font-mono text-xl font-black text-slate-900 uppercase tracking-widest">Sportix</span>
            </div>
            <p className="text-xs text-slate-400 font-medium">SPORTIX BIKE SHOP - BIKE BIOMECHANICS LAB</p>
            <p className="text-[10px] text-slate-400">Avenida dos Bandeirantes, 1098 - Campo Belo - São Paulo/SP</p>
          </div>
          <div className="text-right space-y-1">
            <span className="bg-cyan-50 text-cyan-700 font-bold text-[9px] px-2.5 py-1 rounded-sm uppercase tracking-wider block">Fit Certificado</span>
            <span className="text-[10px] text-slate-400 font-medium">SESSÃO: #{activeSession.id.slice(0, 8).toUpperCase()}</span>
            <p className="text-xs font-bold text-slate-800">Emissão: {formatDate(activeSession.createdAt)}</p>
          </div>
        </div>

        {/* Dynamic metadata columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Client summary */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
            <h3 className="font-bold text-sm text-slate-850 uppercase tracking-wide flex items-center gap-1.5">
              <User className="w-4 h-4 text-cyan-600" />
              Identificação do Atleta
            </h3>
            <div className="text-xs space-y-1.5 font-medium text-slate-600 font-sans">
              <p>Nome: <span className="text-slate-850 font-bold">{activeClient?.name || 'Cliente'}</span></p>
              <div className="grid grid-cols-2 gap-x-2">
                <p>CPF: <span className="text-slate-700 font-mono">{activeClient?.cpf || '000.000.000-00'}</span></p>
                <p>Telefone: <span className="font-mono">{activeClient?.phone}</span></p>
              </div>
              <p>Email: <span className="text-slate-750 font-mono">{activeClient?.email}</span></p>
              {(activeClient?.gender || activeClient?.sitBonesDistance) && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 mt-1 border-t border-slate-200/60 text-[10px]">
                  {activeClient?.gender && (
                    <span>Gênero: <strong className="text-slate-700">{activeClient.gender}</strong></span>
                  )}
                  {activeClient?.sitBonesDistance && (
                    <span>Ísquios: <strong className="text-indigo-600 font-mono">{activeClient.sitBonesDistance} mm</strong></span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bike summary */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3">
            <h3 className="font-bold text-sm text-slate-850 uppercase tracking-wide flex items-center gap-1.5">
              <Bike className="w-4 h-4 text-cyan-600" />
              Especificações Técnicas da Bicicleta
            </h3>
            <div className="text-xs space-y-1.5 font-medium text-slate-600">
              <p>Marca / Modelo: <span className="text-slate-850 font-bold">{activeBike ? `${activeBike.brand} ${activeBike.model}` : 'Specialized Tarmac'}</span></p>
              <p>Tamanho do Quadro: <span className="text-slate-750 font-bold">{activeBike?.size}</span></p>
              <p>Modalidade: <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">{activeSession.measurements.modality}</span></p>
              <p>Tipo do Pedal: <span>{activeBike?.pedalType} | sapatilha: {activeBike?.shoeType}</span></p>
            </div>
          </div>
        </div>

        {/* Anthropometric specifications */}
        <div className="space-y-3">
          <h3 className="font-bold text-sm text-slate-850 uppercase tracking-wide">Ficha Antropométrica</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 text-xs">
            {[
              { label: 'Altura', val: `${activeSession.measurements.height} cm` },
              { label: 'Peso', val: `${activeSession.measurements.weight} kg` },
              { label: 'Cavalo', val: `${activeSession.measurements.inseam} cm` },
              { label: 'Tronco', val: `${activeSession.measurements.trunk} cm` },
              { label: 'Braço', val: `${activeSession.measurements.arm} cm` },
              { label: 'Flexibilidade', val: activeSession.measurements.flexibility }
            ].map(col => (
              <div key={col.label} className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">{col.label}</span>
                <span className="font-extrabold text-slate-800 font-mono mt-0.5 block">{col.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Angular computed metrics */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-slate-850 uppercase tracking-wide">Análise de Ângulos Corporais (Laterais)</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Joelho (Extensão)', val: `${activeSession.angles.kneeAngle}°`, range: 'Ideal: 140° a 145°' },
              { label: 'Hip / Quadril', val: `${activeSession.angles.hipAngle}°`, range: 'Ideal: 55° a 70°' },
              { label: 'Elbow / Cotovelo', val: `${activeSession.angles.elbowAngle}°`, range: 'Ideal: 15° a 25°' },
              { label: 'Tronco Incline', val: `${activeSession.angles.trunkIncline}°`, range: 'Ideal: 42° a 48°' },
              { label: 'Simetria Corporal', val: `${activeSession.angles.bodySymmetry}%`, range: 'Excelente' }
            ].map((ang) => (
              <div key={ang.label} className="bg-slate-900 text-white p-3.5 rounded-xl text-center border border-slate-800 shadow-sm relative overflow-hidden">
                <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">{ang.label}</span>
                <span className="font-extrabold text-lg text-cyan-400 font-mono mt-0.5 block">{ang.val}</span>
                <span className="text-[8px] text-slate-550 block mt-1">{ang.range}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Delta modifiers spreadsheet */}
        <div className="space-y-3">
          <h3 className="font-bold text-sm text-slate-850 uppercase tracking-wide">Planilha de Ajustes de Cockpit</h3>
          <div className="overflow-x-auto border border-slate-100 rounded-2xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
                  <th className="p-3">Componente / Parâmetro</th>
                  <th className="p-3 text-center">Medida Atual (Original)</th>
                  <th className="p-3 text-center">Ajuste Recomendado (Final)</th>
                  <th className="p-3 text-right">Direcionamento Prático</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                <tr>
                  <td className="p-3 font-bold text-slate-800">Altura do Selim (LeMond)</td>
                  <td className="p-3 text-center font-mono">{activeSession.originalBikeState.saddleHeight || '730'} mm</td>
                  <td className="p-3 text-center font-mono text-cyan-600 font-bold">{activeSession.targetBikeState.saddleHeight} mm</td>
                  <td className="p-3 text-right font-semibold text-slate-900">
                    {activeSession.targetBikeState.saddleHeight - (activeSession.originalBikeState.saddleHeight || 730) > 0 ? 'Elevar Selim' : 'Baixar Selim'}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-800">Recuo do Selim</td>
                  <td className="p-3 text-center font-mono">{activeSession.originalBikeState.saddleSetback || '55'} mm</td>
                  <td className="p-3 text-center font-mono text-indigo-600 font-bold">{activeSession.targetBikeState.saddleSetback} mm</td>
                  <td className="p-3 text-right font-semibold text-slate-900">Avançar / Recuar</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-800">Mesa / Avanço</td>
                  <td className="p-3 text-center font-mono">{activeSession.originalBikeState.stemLength || '100'} mm</td>
                  <td className="p-3 text-center font-mono font-bold">{activeSession.targetBikeState.stemLength} mm</td>
                  <td className="p-3 text-right font-semibold text-slate-900">Adequação de Avanço</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold text-slate-800">Largura do Guidão</td>
                  <td className="p-3 text-center font-mono">{activeSession.originalBikeState.handlebarWidth || '420'} mm</td>
                  <td className="p-3 text-center font-mono font-bold">{activeSession.targetBikeState.handlebarWidth} mm</td>
                  <td className="p-3 text-right font-semibold text-slate-900">Alinhamento Ombros</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Certified recommendations lists */}
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-slate-850 uppercase tracking-wide">Procedimentos Biomecânicos Finais</h3>
          <div className="space-y-3.5">
            {activeSession.recommendations.map(rec => {
              const getBadgeColors = (priority: string) => {
                const p = (priority || '').toLowerCase();
                if (p.includes('crit')) return 'bg-red-500 text-black font-extrabold';
                if (p.includes('otim')) return 'bg-cyan-400 text-black font-extrabold';
                return 'bg-amber-400 text-black font-extrabold';
              };
              const badgeClass = getBadgeColors(rec.priority);

              return (
                <div key={rec.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-850 text-xs">{rec.title}</span>
                    <span className={`text-[8.5px] px-2 py-0.5 rounded-sm uppercase tracking-wider ${badgeClass}`}>{rec.priority}</span>
                  </div>
                  <div className="text-xs text-slate-700 font-bold font-mono">Sugestão física: {rec.suggestedAction}</div>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">{rec.biomechanicalReason}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fitter technical remarks */}
        {activeSession.fitterComments && (
          <div className="space-y-2 pt-2">
            <h3 className="font-bold text-sm text-slate-850 uppercase tracking-wide text-xs">Parecer Clinico Geral</h3>
            <p className="bg-slate-50 p-4 border border-slate-100 rounded-2xl text-xs text-slate-600 italic font-medium leading-relaxed">
              "{activeSession.fitterComments}"
            </p>
          </div>
        )}

        {/* Fitter stamp section */}
        <div className="flex flex-col sm:flex-row justify-between items-end border-t border-slate-100 pt-8 mt-12 gap-8">
          <div className="text-[10px] text-slate-400 font-medium">
            <p>Sportix Bike Shop - Sistema de Bike Fit Biomecânico v3.5</p>
          </div>
          <div className="text-center font-medium max-w-xs space-y-1.5 self-center sm:self-end">
            <div className="w-56 h-px bg-slate-300"></div>
            <p className="text-xs font-bold text-slate-850">{getFitterName()}</p>
            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Biomecânico Credenciado Sportix</p>
          </div>
        </div>
      </div>

      {/* Email Modal Overlay */}
      {isEmailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in print:hidden" id="email-modal-container">
          <div className="bg-white rounded-2xl border border-slate-100 max-w-lg w-full overflow-hidden shadow-xl animate-scale-in">
            {/* Modal Header */}
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-white">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-sm tracking-wide uppercase">Enviar Laudo por E-mail</h3>
              </div>
              <button 
                onClick={() => setIsEmailModalOpen(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
                id="close-email-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              {emailStatus === 'success' ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mx-auto border border-emerald-100 animate-bounce">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-slate-800">E-mail Enviado!</h4>
                    <p className="text-xs text-slate-500 mt-1">O laudo técnico do Bike Fit foi enviado com sucesso para <span className="font-semibold text-slate-800 font-mono">{emailRecipient}</span>.</p>
                  </div>
                  <button
                    onClick={() => setIsEmailModalOpen(false)}
                    className="bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs py-2.5 px-6 rounded-xl transition cursor-pointer"
                    id="finish-email-modal-btn"
                  >
                    Fechar Janela
                  </button>
                </div>
              ) : (
                <>
                  {emailStatus === 'error' && (
                    <div className="bg-red-50 border border-red-200/50 rounded-xl p-4 text-xs space-y-3">
                      <div className="flex gap-2 text-red-700">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <div>
                          <p className="font-bold">Falha no Envio</p>
                          <p className="mt-0.5 leading-relaxed text-red-600">{errorMessage}</p>
                        </div>
                      </div>
                      
                      {isSmtpMissing && (
                        <div className="bg-white/85 border border-amber-200 p-3 rounded-lg mt-1 space-y-2">
                          <p className="font-semibold text-amber-800 text-[11px]">💡 Modo de Demonstração:</p>
                          <p className="text-slate-600 text-[10.5px] leading-relaxed">Você pode configurar o SMTP no painel administrativo do Sportix para disparar e-mails reais. Caso deseje simular o envio com sucesso agora, clique abaixo:</p>
                          <button
                            onClick={() => setEmailStatus('success')}
                            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition cursor-pointer"
                            id="simulate-email-btn"
                          >
                            Simular Envio (Demonstração)
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Destinatário</label>
                      <input 
                        type="email" 
                        value={emailRecipient}
                        onChange={(e) => setEmailRecipient(e.target.value)}
                        placeholder="atleta@exemplo.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-sans"
                        disabled={emailStatus === 'sending'}
                        id="email-recipient-input"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Assunto do E-mail</label>
                      <input 
                        type="text" 
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                        placeholder="Laudo Técnico"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-sans"
                        disabled={emailStatus === 'sending'}
                        id="email-subject-input"
                      />
                    </div>

                    {/* Simple Preview Card */}
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-[11px] space-y-1.5 text-slate-550">
                      <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Resumo do Conteúdo Anexado</span>
                      <p>• <strong>Atleta:</strong> {activeClient?.name || 'Cliente'}</p>
                      <p>• <strong>Bicicleta:</strong> {activeBike ? `${activeBike.brand} ${activeBike.model}` : 'Specialized Tarmac'}</p>
                      <p>• <strong>Ajustes de Altura do Selim:</strong> {activeSession?.originalBikeState?.saddleHeight || '730'} mm ➔ {activeSession?.targetBikeState?.saddleHeight} mm</p>
                      <p>• <strong>Ângulo do Joelho:</strong> {activeSession?.angles?.kneeAngle}° | <strong>Simetria:</strong> {activeSession?.angles?.bodySymmetry}%</p>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-2 pt-2 justify-end">
                    <button
                      onClick={() => setIsEmailModalOpen(false)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2.5 px-4 rounded-xl transition cursor-pointer"
                      disabled={emailStatus === 'sending'}
                      id="cancel-email-btn"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSendEmail}
                      className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
                      disabled={emailStatus === 'sending'}
                      id="submit-email-btn"
                    >
                      {emailStatus === 'sending' ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Enviando...
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4" />
                          Enviar Laudo
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
