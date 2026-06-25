/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Terminal, 
  Database, 
  Layers, 
  Settings, 
  Cpu, 
  ShieldCheck, 
  FileCode2,
  ListCollapse,
  Boxes
} from 'lucide-react';

export default function SetupGuide() {
  return (
    <div className="space-y-6 animate-fade-in" id="setup-guide-root">
      {/* Top Header */}
      <div className="p-6 bg-white border border-slate-100 rounded-2xl">
        <h2 className="text-xl font-bold text-slate-800">Manual de Implantação & Deploy</h2>
        <p className="text-xs text-slate-400">Instruções completas para ativação do banco de dados MySQL, migrations Prisma e Docker em produção</p>
      </div>

      {/* QUICK EXPORT & DOWNLOAD CENTER FOR CPANEL (Siga as instruções sem terminal) */}
      <div className="p-6 bg-cyan-950/20 rounded-3xl border border-cyan-500/20 backdrop-blur-xl relative overflow-hidden">
        {/* Decorative corner ambient light */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 mb-3 uppercase tracking-wider">
              <Boxes className="w-3.5 h-3.5" /> Painel de Exportação para cPanel (Sem Terminal)
            </span>
            <h3 className="text-lg font-bold text-slate-100">Downloads Rápidos e Configuração MySQL</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Como você está utilizando uma hospedagem cPanel convencional sem terminal, compilamos os arquivos estáticos e geramos o script de banco de dados SQL pronto para importação via phpMyAdmin.
            </p>
          </div>
        </div>

        {/* Triple Action Buttons Container */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {/* SQL Download */}
          <a 
            href="/api/download/sql"
            className="flex flex-col items-center justify-center p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-cyan-500/10 hover:border-cyan-500/40 transition-all text-center group"
          >
            <Database className="w-8 h-8 text-cyan-400 group-hover:scale-110 transition-transform mb-3" />
            <span className="font-bold text-sm text-slate-100">1. Baixar Banco SQL</span>
            <span className="text-[10px] text-slate-400 mt-1">Cria tabelas no MySQL da sua hospedagem</span>
            <span className="mt-3 px-3 py-1 text-[9px] font-bold bg-slate-900 border border-white/10 rounded-full text-cyan-400">
              schema.sql (MySQL)
            </span>
          </a>

          {/* Past Dist static zip Download */}
          <a 
            href="/api/download/dist"
            className="flex flex-col items-center justify-center p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-emerald-500/10 hover:border-emerald-500/40 transition-all text-center group"
          >
            <Layers className="w-8 h-8 text-emerald-400 group-hover:scale-110 transition-transform mb-3" />
            <span className="font-bold text-sm text-slate-100">2. Baixar dist.zip</span>
            <span className="text-[10px] text-slate-400 mt-1">Frontend pronto para extrair na public_html</span>
            <span className="mt-3 px-3 py-1 text-[9px] font-bold bg-slate-900 border border-white/10 rounded-full text-emerald-400">
              dist.zip (~1.2 MB)
            </span>
          </a>

          {/* Project Source complete pack */}
          <a 
            href="/api/download/all"
            className="flex flex-col items-center justify-center p-5 bg-white/5 border border-white/10 rounded-2xl hover:bg-violet-500/10 hover:border-violet-500/40 transition-all text-center group"
          >
            <Boxes className="w-8 h-8 text-violet-400 group-hover:scale-110 transition-transform mb-3" />
            <span className="font-bold text-sm text-slate-100">3. Projeto Completo</span>
            <span className="text-[10px] text-slate-400 mt-1">Código fonte no Node.js + Backend Express</span>
            <span className="mt-3 px-3 py-1 text-[9px] font-bold bg-slate-900 border border-white/10 rounded-full text-violet-400">
              sportix-completo.zip
            </span>
          </a>
        </div>

        {/* Step by step interactive instructions */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-white/5 mt-6 space-y-4">
          <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span> Passos de Implantação no cPanel (Sem Terminal)
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
            {/* Step 1: Database Setup */}
            <div className="space-y-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <p className="font-bold text-slate-100 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 font-mono text-[10px] flex items-center justify-center">1</span>
                Etapa A: Banco de Dados MySQL
              </p>
              <ul className="list-decimal pl-4 space-y-1 text-[11px] leading-relaxed text-slate-400">
                <li>Acesse o seu cPanel e vá em <span className="text-slate-200">Assistente de Banco de Dados MySQL (MySQL Database Wizard)</span>.</li>
                <li>Crie o banco como <code className="bg-slate-900 px-1 text-slate-100 font-mono font-bold">sportixbikeshop_bikefit</code>.</li>
                <li>Crie um usuário com o mesmo nome <code className="bg-slate-900 px-1 text-slate-100 font-mono font-bold">sportixbikeshop_bikefit</code> e senha <code className="bg-slate-900 px-1 text-slate-100 font-mono font-bold">@Sportix</code>.</li>
                <li>Conceda <span className="text-slate-200 font-bold">TODOS OS PRIVILÉGIOS (All Privileges)</span> para este usuário sobre o banco de dados criado.</li>
                <li>Abra o <span className="text-slate-200">phpMyAdmin</span>, selecione este banco de dados criado no painel esquerdo, vá na aba <span className="text-slate-200 font-bold">Importar (Import)</span>, carregue o arquivo <code className="bg-slate-900 px-1 text-slate-100 font-mono font-bold">schema.sql</code> que enviamos acima e clique em Executar.</li>
              </ul>
            </div>

            {/* Step 2: Extract Dist Files */}
            <div className="space-y-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
              <p className="font-bold text-slate-100 flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[10px] flex items-center justify-center">2</span>
                Etapa B: Arquivos Estáticos & Node
              </p>
              <ul className="list-decimal pl-4 space-y-1 text-[11px] leading-relaxed text-slate-400">
                <li>No cPanel, acerte o <span className="text-slate-200">Gerenciador de Arquivos (File Manager)</span> e acesse o diretório <code className="bg-slate-900 px-1 text-slate-100 font-mono">public_html</code> (ou pasta do seu subdomínio).</li>
                <li>Abra o botão <span className="text-slate-200 font-bold">Carregar (Upload)</span> e suba o arquivo <code className="bg-slate-900 px-1 text-slate-100 font-mono font-indigo-200">dist.zip</code> que você acabou de baixar de nós abaixo.</li>
                <li>Clique com o botão direito sobre o arquivo <code className="bg-slate-900 px-1 text-slate-100 font-mono">dist.zip</code> e selecione <span className="text-slate-200 font-bold">Extrair (Extract)</span> direto na raiz.</li>
                <li>Se sua hospedagem possui suporte nativo a Node.js (<span className="text-slate-200">Setup Node.js App</span>), crie o app selecionando a pasta do projeto correspondente apontando para <code className="bg-slate-900 px-1 text-slate-100 font-mono">dist/server.cjs</code> como startup file.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Side: General config */}
        <div className="md:col-span-8 space-y-6">
          {/* Databases step-by-step description */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-850 text-base flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-600" />
              Configuração e Conexão de Banco de Dados MySQL
            </h3>
            
            <div className="space-y-3 text-xs text-slate-600 font-medium">
              <p>O sistema foi construído de forma totalmente compatível com o Prisma ORM e MySQL corporativo da Sportix. As frentes de login e histórico já estão perfeitamente mapeadas no arquivo de schema.</p>
              
              <div className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-[11px] leading-relaxed select-all">
                {`# Variável de Ambiente para Banco de Dados (.env)
DATABASE_URL="mysql://sportixbikeshop_bikefit:@Sportix@localhost:3306/sportixbikeshop_bikefit"`}
              </div>

              <div className="space-y-2 pt-2">
                <h4 className="font-extrabold text-slate-800 text-xs">Especificações do Banco:</h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li><span className="font-bold">Host:</span> localhost (ou nome do container "db" em Docker)</li>
                  <li><span className="font-bold">Database:</span> sportixbikeshop_bikefit</li>
                  <li><span className="font-bold">Usuário:</span> sportixbikeshop_bikefit</li>
                  <li><span className="font-bold">Senha:</span> @Sportix</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Prisma operations block */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-850 text-base flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-600" />
              Passo a Passo de Inicialização do Prisma
            </h3>

            <div className="space-y-3 text-xs text-slate-600">
              <p className="font-medium">Para aplicar as tabelas físicas no seu banco de dados MySQL de produção, execute a sequência de comandos Prisma no terminal:</p>
              
              <div className="space-y-2">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 font-mono text-[10.5px]">
                  <span className="text-cyan-600 block mb-1"># 1. Instalar dependências Prisma globais</span>
                  npm install @prisma/client --save-dev && npm install prisma --save-dev
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 font-mono text-[10.5px]">
                  <span className="text-cyan-600 block mb-1"># 2. Gerar cliente do SDK Prisma</span>
                  npx prisma generate
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 font-mono text-[10.5px]">
                  <span className="text-cyan-600 block mb-1"># 3. Rodar migrations originais criando as tabelas no MySQL</span>
                  npx prisma migrate dev --name init_sportix_bikefit
                </div>
              </div>
            </div>
          </div>

          {/* Docker setup steps */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-850 text-base flex items-center gap-2">
              <Boxes className="w-5 h-5 text-cyan-600" />
              Implantação Isolada com Docker Compose
            </h3>

            <div className="space-y-2 text-xs text-slate-600 font-medium">
              <p>O arquivo <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[11px]">docker-compose.yml</code> incluído na raiz gerencia de forma autônoma a inicialização sincronizada do container MySQL e do Servidor Express.</p>
              <p>Execute na raiz do projeto:</p>
              
              <div className="bg-slate-900 text-slate-100 p-3.5 rounded-xl font-mono text-[11px] select-all">
                docker-compose up -d --build
              </div>

              <p className="pt-2 text-[10px] text-slate-400">O compose efetuará o health-check no banco de dados e só iniciará o Express após confirmação de escuta na porta 3306.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Credentials & details */}
        <div className="md:col-span-4 space-y-6">
          {/* JWT Auth summary */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-850 text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-cyan-600" />
              Parâmetro de JWT e Role-Auth
            </h3>

            <div className="space-y-3 text-xs text-slate-600 font-medium leading-relaxed">
              <p>O controle de acessibilidade foi programado utilizando níveis de perfil para segurança granular das rotas.</p>
              
              <div className="space-y-3.5 pt-2">
                <div>
                  <span className="bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide text-[9px]">Administrador</span>
                  <p className="text-[10px] text-slate-400 mt-1">Visão completa dos gráficos da loja, faturamento de Bikefits, dados de faturamento e logs de auditoria do sistema.</p>
                </div>

                <div>
                  <span className="bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide text-[9px]">Bike Fitter</span>
                  <p className="text-[10px] text-slate-400 mt-1">Acesso irrestrito a realizar novas análises de goniometria, upload de mídias e emissão de PDFs assinados para ciclistas.</p>
                </div>

                <div>
                  <span className="bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded-sm uppercase tracking-wide text-[9px]">Cliente / Ciclista</span>
                  <p className="text-[10px] text-slate-400 mt-1">Acesso estrito de leitura para visualizar sua bicicleta conectada e baixar seu laudo de Bike Fit homologado.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Web Domain config details */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-850 text-base flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-600" />
              Direcionamento DNS
            </h3>

            <div className="text-xs text-slate-600 font-medium space-y-2">
              <p>Para produção, o subdomínio correspondente foi preparado:</p>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 font-mono text-[10px] text-center text-cyan-600 font-bold">
                bikefit.sportixbikeshop.com.br
              </div>
              <p className="text-[10px] text-slate-400">Configure no CNAME DNS da sua hospedagem apontando para a URL do Cloud Run correspondente.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
