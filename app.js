/**
 * Sportix cPanel/Passenger Entrypoint Bridge
 * Esta é a ponte de inicialização e tratamento de erros para servidores cPanel, Plesk, ou Passenger.
 * Sendo uma aplicação com "type": "module", este arquivo inicializador foi escrito em formato ES Modules nativo
 * para evitar erros de boot (ReferenceError: require is not defined).
 */

import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import http from 'http';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const PORT = process.env.PORT || 3000;

console.log('--- SPORTIX BOOT DIAGNOSTICS ---');
console.log('PORT INJETADA PELO CPANEL:', process.env.PORT);

// Verifica se a pasta dist e o server.cjs existem.
// Caso contrário, tenta compilar na hora caso tenha sido exportado do AI Studio sem a pasta dist!
const serverPath = path.join(__dirname, 'dist', 'server.cjs');
if (!fs.existsSync(serverPath)) {
  console.log('Aviso: "dist/server.cjs" não foi encontrado. Iniciando compilação automática...');
  try {
    const nodeModulesPath = path.join(__dirname, 'node_modules');
    if (!fs.existsSync(nodeModulesPath)) {
      console.log('node_modules não foi encontrado. Rodando "npm install" automático no cPanel...');
      execSync('npm install --production=false', { cwd: __dirname, stdio: 'inherit' });
    }
    
    console.log('Rodando "npm run build" para compilar o projeto React e o servidor Express...');
    execSync('npm run build', { cwd: __dirname, stdio: 'inherit' });
    console.log('Compilação automática concluída com sucesso!');
  } catch (buildError) {
    console.error('Erro na compilação automática no boot:', buildError);
  }
}

try {
  if (!fs.existsSync(serverPath)) {
    throw new Error('O arquivo compilado de produção em "dist/server.cjs" não foi encontrado mesmo após tentativa de compilação automática. Certifique-se de executar "npm run build" no seu terminal.');
  }

  // Tenta iniciar a aplicação principal compilada
  // Usamos require do createRequire para rodar o CJS de forma síncrona/direta no mesmo thread
  require('./dist/server.cjs');

} catch (error) {
  console.error('--- ERRO DE INICIALIZAÇÃO SPORTIX ---');
  console.error(error);
  console.error('-------------------------------------');

  // Caso falte npm install, dist/server.cjs ou qualquer outro erro pré-requisito,
  // iniciamos um servidor HTML nativo de autodiagnóstico em vez de derrubar em 503.
  const server = http.createServer((req, res) => {
    // Evita loop de favicon
    if (req.url === '/favicon.ico') {
      res.writeHead(404);
      res.end();
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Diagnóstico - Sportix Fitness Lab</title>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
            background: #020617; 
            color: #ebd5e1; 
            padding: 40px 20px; 
            margin: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 80vh;
          }
          .card { 
            max-width: 600px; 
            width: 100%;
            background: #0f172a; 
            border: 1px solid #1e293b; 
            padding: 30px; 
            border-radius: 20px; 
            box-shadow: 0 10px 30px rgba(0,0,0,0.5); 
          }
          h1 { 
            color: #22d3ee; 
            margin-top: 0; 
            font-size: 24px; 
            border-bottom: 1px solid #1e293b; 
            padding-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
          }
          p { 
            line-height: 1.6; 
            color: #94a3b8; 
            font-size: 14px;
          }
          .error-box { 
            background: rgba(239, 68, 68, 0.08); 
            border: 1px solid rgba(239, 68, 68, 0.25); 
            padding: 15px; 
            border-radius: 12px; 
            font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace; 
            font-size: 12.5px; 
            color: #fca5a5; 
            overflow-x: auto; 
            margin: 18px 0; 
            word-break: break-word;
            white-space: pre-wrap;
          }
          h3 {
            color: #f8fafc;
            font-size: 15px;
            margin-top: 25px;
          }
          ol { 
            padding-left: 20px; 
            color: #cbd5e1; 
            font-size: 13.5px;
          }
          li { 
            margin-bottom: 12px; 
            line-height: 1.5;
          }
          code {
            background: #020617;
            color: #38bdf8;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 12px;
            font-family: monospace;
          }
          .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #1e293b;
            text-align: center;
            font-size: 11px;
            color: #64748b;
          }
          .badge {
            background: #e11d48;
            color: #ffffff;
            padding: 2px 8px;
            border-radius: 9999px;
            font-size: 10px;
            text-transform: uppercase;
            font-weight: bold;
            display: inline-block;
            margin-bottom: 5px;
          }
        </style>
      </head>
      <body>
        <div class="card">
          <span class="badge">ERRO DE INICIALIZAÇÃO</span>
          <h1>🔬 Sportix Fitness Lab - Assistente cPanel</h1>
          <p>O servidor Node.js iniciou via cPanel/Passenger, mas a aplicação principal falhou ao carregar devido a um erro na execução.</p>
          
          <div class="error-box"><strong>Mensagem do Erro:</strong><br/>${error.message || 'Erro desconhecido.'}
 
<strong>Pilha Detalhada:</strong><br/>${error.stack || 'Sem dados adicionais.'}</div>

          <h3>COMO CORRIGIR EM SEU CPANEL:</h3>
          <ol>
            <li>
              <strong>Executar Instalação de Pacotes:</strong><br/>
              Acesse a área <strong>"Setup Node.js App"</strong> no seu cPanel e clique no botão azul <strong>"Run NPM Install"</strong> para instalar dependências essenciais do projeto (como <code>express</code>, <code>adm-zip</code>, etc).
            </li>
            <li>
              <strong>Certificar-se de ter Compilado o Projeto:</strong><br/>
              A pasta <code>dist</code> precisa conter o arquivo <code>server.cjs</code>. Se não contiver, rode <code>npm run build</code> antes de zipar ou use a seção <em>"Run JS Script"</em> no cPanel selecionando a opção <code>build</code> se configurado.
            </li>
            <li>
              <strong>Caminhos e Configuração da Aplicação:</strong><br/>
              Certifique-se de que o arquivo de inicialização de seu Node.js App no cPanel esteja configurado como <code>app.js</code>.
            </li>
          </ol>
          
          <div class="footer">
            Sportix Intelligence Systems • Recarregue a página após efetuar os ajustes.
          </div>
        </div>
      </body>
      </html>
    `);
  });

  server.listen(PORT, () => {
    console.log(`Diagnostic diagnostic server listening on port ${PORT}`);
  });
}
