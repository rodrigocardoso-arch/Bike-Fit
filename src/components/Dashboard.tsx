/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, 
  Settings, 
  Bike, 
  Activity, 
  FileText, 
  Clock, 
  TrendingUp, 
  ShieldCheck, 
  Compass, 
  ArrowRight,
  Smile,
  AlertTriangle
} from 'lucide-react';
import { Client, Bicycle, FitSession, AuditLog, AppSettings } from '../types';

interface DashboardProps {
  clients: Client[];
  bicycles: Bicycle[];
  sessions: FitSession[];
  audits: AuditLog[];
  onNavigate: (view: string) => void;
  onSelectClient: (id: string) => void;
  settings?: AppSettings;
  loggedUser?: { name: string; email: string; role: string; city?: string } | null;
}

export default function Dashboard({ 
  clients, 
  bicycles, 
  sessions, 
  audits, 
  onNavigate,
  onSelectClient,
  settings,
  loggedUser
}: DashboardProps) {
  // Analytical stats
  const totalClients = clients.length;
  const totalBikes = bicycles.length;
  const totalFits = sessions.length;
  const totalReportsPdf = sessions.length; // Each session represents a printable PDF report

  // Categorize modalities
  const modeCounts = sessions.reduce((acc, current) => {
    const mod = current.measurements.modality;
    acc[mod] = (acc[mod] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const modalities = Object.entries(modeCounts).map(([name, value]) => ({ name, value }));

  // Helper to format date
  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="space-y-8" id="sportix-dashboard">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-slate-950 text-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute right-4 md:right-12 top-0 bottom-0 opacity-15 flex items-center justify-center pointer-events-none max-w-[40%]">
          {settings?.logoBase64 || settings?.logoUrl ? (
            <img src={settings.logoBase64 || settings.logoUrl} alt="Sportix Logo" className="max-h-24 md:max-h-36 object-contain" referrerPolicy="no-referrer" />
          ) : (
            <Compass className="w-64 h-64 text-cyan-400 rotate-12" />
          )}
        </div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase">
            Sportix Bike Shop - Unidade {loggedUser?.city || 'Matriz'}
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Painel do Biomecânico
          </h1>
          <p className="text-slate-300 text-sm md:text-base">
            Bem-vindo ao centro biomecânico avançado. Monitore atendimentos, gerencie a geometria das bicicletas de clientes e realize análises estáticas e dinâmicas com IA de alta precisão.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button 
              onClick={() => onNavigate('fit-session')}
              className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl transition duration-250 flex items-center gap-2 cursor-pointer text-sm shadow-md shadow-cyan-500/25"
            >
              <Activity className="w-4 h-4" />
              Nova Análise de Fit
            </button>
            <button 
              onClick={() => onNavigate('clients')}
              className="bg-slate-800/80 hover:bg-slate-800 text-white border border-slate-700 font-medium px-5 py-2.5 rounded-xl transition duration-250 flex items-center gap-2 cursor-pointer text-sm"
            >
              <Users className="w-4 h-4" />
              Ver Clientes
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Clientes</p>
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-800">{totalClients}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3.5 bg-cyan-50 text-cyan-600 rounded-xl">
            <Bike className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Bicicletas</p>
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-800">{totalBikes}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Análises de Fit</p>
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-800">{totalFits}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-4">
          <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Laudos / PDFs</p>
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-800">{totalReportsPdf}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Modality distribution widget */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-lg">Distribuição por Categoria</h3>
              <TrendingUp className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-xs text-slate-400 mb-6">Proporção de atendimentos no estúdio biomecânico</p>
            
            {/* Custom SVG/HTML Bar chart */}
            <div className="space-y-4">
              {['Speed/Road', 'MTB', 'Gravel', 'Triathlon'].map((mod) => {
                const count = modeCounts[mod] || 0;
                const pct = totalFits > 0 ? (count / totalFits) * 100 : 0;
                
                // Color mapping
                const colors = {
                  'Speed/Road': 'bg-cyan-500',
                  'MTB': 'bg-amber-500',
                  'Gravel': 'bg-emerald-500',
                  'Triathlon': 'bg-pink-500'
                };
                const col = colors[mod as keyof typeof colors] || 'bg-slate-400';

                return (
                  <div key={mod} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-600">{mod}</span>
                      <span className="text-slate-900 font-bold">{count} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${col} rounded-full transition-all duration-500`}
                        style={{ width: `${pct || 4}%` }} // min visual block
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-6">
            <div className="bg-slate-50 p-3 rounded-xl flex items-center gap-2 text-xs text-slate-500">
              <Smile className="w-4 h-4 text-cyan-600" />
              <span>Modalidades Off-road cresceram 18% este mês.</span>
            </div>
          </div>
        </div>

        {/* Recent sessions tracker */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Sessões Recentes</h3>
              <p className="text-xs text-slate-400">Últimos ciclistas atendidos para Bike Fit</p>
            </div>
            <button 
              onClick={() => onNavigate('fit-session')}
              className="text-cyan-600 hover:text-cyan-700 font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              Novo Fit <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            {sessions.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                Nenhuma sessão biomecânica registrada ainda. Comece agora!
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest pb-3">
                    <th className="pb-3">Ciclista</th>
                    <th className="pb-3">Bicicleta</th>
                    <th className="pb-3 text-center">Modalidade</th>
                    <th className="pb-3">Data</th>
                    <th className="pb-3">Sela Ideal (Lemond)</th>
                    <th className="pb-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {sessions.slice(0, 5).map((session) => {
                    const client = clients.find(c => c.id === session.clientId);
                    const bike = bicycles.find(b => b.id === session.bicycleId);
                    return (
                      <tr key={session.id} className="hover:bg-slate-55/40 transition">
                        <td className="py-3.5 font-semibold text-slate-800">
                          {client ? client.name : 'Desconhecido'}
                        </td>
                        <td className="py-3.5 text-slate-600">
                          {bike ? `${bike.brand} ${bike.model}` : 'N/A'}
                        </td>
                        <td className="py-3.5 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            session.measurements.modality === 'Speed/Road' ? 'bg-cyan-50 text-cyan-600' :
                            session.measurements.modality === 'MTB' ? 'bg-amber-50 text-amber-600' :
                            session.measurements.modality === 'Gravel' ? 'bg-emerald-50 text-emerald-600' :
                            'bg-pink-50 text-pink-600'
                          }`}>
                            {session.measurements.modality}
                          </span>
                        </td>
                        <td className="py-3.5 text-xs text-slate-400">
                          {formatDate(session.createdAt)}
                        </td>
                        <td className="py-3.5 font-mono text-xs text-slate-700">
                          {session.targetBikeState.saddleHeight} mm
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => {
                                if (client) onSelectClient(client.id);
                                onNavigate('pdf-report');
                              }}
                              className="text-indigo-600 hover:text-indigo-700 font-bold text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              Ver Laudo
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log Timeline removed as per user preference */}
    </div>
  );
}
