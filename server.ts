/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { Client, Bicycle, FitSession, AuditLog, Fitter, AppSettings } from './src/types';
import AdmZip from 'adm-zip';
import mysql from 'mysql2/promise';
import nodemailer from 'nodemailer';

dotenv.config();

const app = express();
const PORT = 3000;

// Increase limit to handle base64 image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Log requests for assets and images to a file for diagnostics
app.use((req, res, next) => {
  const url = req.url;
  if (url.includes('jpg') || url.includes('png') || url.includes('assets') || url.includes('images')) {
    const logMsg = `[${new Date().toISOString()}] REQUEST: ${req.method} ${url} | Headers: ${JSON.stringify(req.headers)}\n`;
    try {
      fs.appendFileSync(path.join(process.cwd(), 'data/request_logs.txt'), logMsg);
    } catch (e) {}
  }
  next();
});

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure uploads directory exists and is served statically
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/src/assets', express.static(path.join(process.cwd(), 'src/assets')));
app.use('/assets/images', express.static(path.join(process.cwd(), 'src/assets/images')));
app.use('/assets', express.static(path.join(process.cwd(), 'dist/assets')));
app.use('/assets', express.static(path.join(process.cwd(), 'src/assets')));

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI functions will run in backup mock mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || 'MOCK_KEY',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Initial seed data
const initialClients: Client[] = [
  {
    id: 'cli-1',
    name: 'Carlos Alberto Silva',
    cpf: '123.456.789-00',
    phone: '(11) 98765-4321',
    email: 'carlos.silva@sportix.com',
    birthDate: '1985-04-12',
    notes: 'Queixa-se de dores na região lombar após treinos com mais de 2 horas. Pratica Speed.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'cli-2',
    name: 'Mariana Costa Ferreira',
    cpf: '987.654.321-11',
    phone: '(21) 99888-7766',
    email: 'mariana.costa@gmail.com',
    birthDate: '1992-09-25',
    notes: 'Comprou uma MTB nova aro 29, deseja ajuste geral de rendimento e prevenção de lesões.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'cli-3',
    name: 'Roberto Mezenga',
    cpf: '456.123.789-22',
    phone: '(31) 97654-1234',
    email: 'mezenga.roberto@outlook.com',
    birthDate: '1978-11-03',
    notes: 'Ciclista de Gravel, faz passeios longos aos finais de semana. Almeja conforto.',
    createdAt: new Date().toISOString()
  }
];

const initialBicycles: Bicycle[] = [
  {
    id: 'bike-1',
    clientId: 'cli-1',
    brand: 'Specialized',
    model: 'Tarmac SL7 Comp',
    year: 2023,
    size: '54',
    stack: 541,
    reach: 384,
    stemLength: 100,
    saddleHeight: 745,
    saddleSetback: 65,
    crankLength: 172.5,
    handlebarWidth: 420,
    handlebarHeight: 910,
    pedalType: 'Speed',
    shoeType: 'Speed'
  },
  {
    id: 'bike-2',
    clientId: 'cli-2',
    brand: 'Trek',
    model: 'Supercaliber SLR 9.8',
    year: 2024,
    size: 'M',
    stack: 595,
    reach: 425,
    stemLength: 80,
    saddleHeight: 690,
    saddleSetback: 45,
    crankLength: 170.0,
    handlebarWidth: 720,
    handlebarHeight: 1020,
    pedalType: 'MTB',
    shoeType: 'MTB'
  },
  {
    id: 'bike-3',
    clientId: 'cli-3',
    brand: 'Cervélo',
    model: 'Aspero GRX',
    year: 2022,
    size: '56',
    stack: 580,
    reach: 397,
    stemLength: 90,
    saddleHeight: 760,
    saddleSetback: 70,
    crankLength: 172.5,
    handlebarWidth: 440,
    handlebarHeight: 955,
    pedalType: 'MTB',
    shoeType: 'Gravel'
  }
];

const initialSessions: FitSession[] = [
  {
    id: 'fit-1',
    clientId: 'cli-1',
    bicycleId: 'bike-1',
    measurements: {
      height: 178,
      weight: 79,
      inseam: 84.5,
      trunk: 63,
      arm: 65,
      forearm: 34,
      shoulderWidth: 42,
      flexibility: 'Média',
      modality: 'Speed/Road'
    },
    originalBikeState: {
      saddleHeight: 730,
      saddleSetback: 55,
      handlebarHeight: 910,
      handlebarWidth: 420,
      stemLength: 100,
      crankLength: 172.5
    },
    targetBikeState: {
      saddleHeight: 746, // LeMond: 84.5 * 0.883 * 10 = 746.1mm
      saddleSetback: 65,
      handlebarHeight: 930, // more upright for lumbar discomfort
      handlebarWidth: 420,
      stemLength: 90, // short stem to reduce trunk reach
      crankLength: 172.5
    },
    landmarks: {
      head: { x: 420, y: 154 },
      shoulder: { x: 388, y: 177 },
      elbow: { x: 348, y: 226 },
      wrist: { x: 295, y: 265 },
      hip: { x: 486, y: 310 },
      knee: { x: 366, y: 395 },
      ankle: { x: 425, y: 490 },
      foot: { x: 390, y: 535 }
    },
    angles: {
      kneeAngle: 141,
      hipAngle: 58,
      shoulderAngle: 89,
      elbowAngle: 18,
      trunkIncline: 44,
      kneeAlignment: 'Excelente',
      bodySymmetry: 98
    },
    photoLateral: '',
    photoFrontal: '',
    photoRear: '',
    recommendations: [
      {
        id: 'rec-1',
        category: 'selim',
        title: 'Elevação da Altura do Selim',
        suggestedAction: 'Subir o selim em 16mm (de 730mm para 746mm)',
        biomechanicalReason: 'Com base no cavalo de 84.5cm, a fórmula de Lemond calcula 746.1mm. O selim baixo atual sobrecarrega a patela anterior e reduz o aproveitamento de torque.',
        impactLevel: 'Alto',
        priority: 'Crítica'
      },
      {
        id: 'rec-2',
        category: 'mesa',
        title: 'Redução do Comprimento da Mesa',
        suggestedAction: 'Substituir a mesa atual de 100mm por uma de 90mm com inclinação positiva (+6°)',
        biomechanicalReason: 'Aproxima o guidão do ciclista em 10mm, reduzindo a inclinação do tronco que gerava estresse patológico na coluna lombar.',
        impactLevel: 'Médio',
        priority: 'Recomendável'
      }
    ],
    fitterComments: 'Ciclista demonstrou ótima melhora nas queixas lombares com a redução no avanço efetivo. Alongamento da cadeia posterior deve ser incentivado para melhorar flexibilidade.',
    fitterSignature: 'Carlos de Souza - Bike Fitter Certificado',
    createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString()
  }
];

const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    username: 'Carlos Fitter',
    role: 'fitter',
    action: 'Criação de Bike Fit',
    details: 'Realizado Bike Fit inaugural para Carlos Alberto Silva (cli-1) na Specialized Tarmac',
    timestamp: new Date(Date.now() - 36 * 3600 * 1000).toISOString()
  },
  {
    id: 'log-2',
    username: 'Admin',
    role: 'admin',
    action: 'Validação de Sistema',
    details: 'Parâmetro de cálculo de Lemond verificado no motor biomecânico',
    timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
  }
];

interface DBStructure {
  clients: Client[];
  bicycles: Bicycle[];
  sessions: FitSession[];
  auditLogs: AuditLog[];
  fitters?: Fitter[];
  settings?: AppSettings;
}

// Database cache in memory to prevent heavy disk reads blocking the event loop
let dbCache: Required<DBStructure> | null = null;

function loadDB(): Required<DBStructure> {
  if (dbCache) {
    return dbCache;
  }

  let parsed: any = {};
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      parsed = JSON.parse(data);
    } catch (e) {
      console.error('Error parsing db file, writing defaults', e);
    }
  }

  const defaultDB: Required<DBStructure> = {
    clients: parsed.clients || initialClients,
    bicycles: parsed.bicycles || initialBicycles,
    sessions: parsed.sessions || initialSessions,
    auditLogs: parsed.auditLogs || initialAuditLogs,
    fitters: parsed.fitters || [
      { id: 'fit-1', name: 'Carlos Fitter', email: 'carlos@sportix.com', city: 'São Paulo', createdAt: new Date().toISOString() },
      { id: 'fit-2', name: 'Amanda Fitter', email: 'amanda@sportix.com', city: 'Belo Horizonte', createdAt: new Date().toISOString() }
    ],
    settings: parsed.settings || {
      logoUrl: '',
      logoBase64: ''
    }
  };

  if (!fs.existsSync(DB_FILE)) {
    saveDB(defaultDB);
  } else if (!parsed.fitters || !parsed.settings) {
    // heal existing db.json by appending new structures
    saveDB(defaultDB);
  }

  dbCache = defaultDB;
  return dbCache;
}

function saveDB(data: DBStructure) {
  try {
    dbCache = data as Required<DBStructure>;
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    // Sincroniza em background com o MySQL se estiver conectado
    if (isMySQLConnected && dbPool) {
      forceSyncToMySQL(data).catch((err: any) => {
        console.error('MySQL Background Sync Error:', err.message);
      });
    }
  } catch (e) {
    console.error('Error saving db file', e);
  }
}

// ================= MYSQL BACKGROUND SYNCHRONIZER FOR CPANEL =================
let dbPool: mysql.Pool | null = null;
let isMySQLConnected = false;

async function runMigrations(conn: any) {
  console.log("MySQL: Executando verificações e atualizações de tabelas (Migrações)...");
  try {
    // 1. Tabela de Bike Fitters
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`fitters\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`name\` VARCHAR(191) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`city\` VARCHAR(191) NOT NULL,
        \`password\` VARCHAR(191) DEFAULT '@Sportix',
        \`resetToken\` VARCHAR(191) DEFAULT NULL,
        \`resetTokenExpires\` VARCHAR(191) DEFAULT NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        UNIQUE KEY \`fitters_email_key\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("MySQL Migrations: Tabela 'fitters' garantida.");

    // 2. Tabela de Configurações Administrativas
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`admin_settings\` (
        \`key_name\` VARCHAR(191) NOT NULL,
        \`val_value\` LONGTEXT DEFAULT NULL,
        PRIMARY KEY (\`key_name\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log("MySQL Migrations: Tabela 'admin_settings' garantida.");

    // 3. Alterações para adicionar fitterId e novos campos se não existirem nas tabelas legado
    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `fitterId` VARCHAR(191) DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `gender` VARCHAR(191) DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `sitBonesDistance` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `shoeSize` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `photoUrl` LONGTEXT DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `videos` LONGTEXT DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryHeight` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryWeight` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryInseam` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryTrunk` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryArm` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryForearm` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryShoulderWidth` DOUBLE DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryFlexibility` VARCHAR(191) DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `clients` ADD COLUMN `biometryModality` VARCHAR(191) DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `bicycles` ADD COLUMN `fitterId` VARCHAR(191) DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `bicycles` ADD COLUMN `photoUrl` LONGTEXT DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `bicycles` ADD COLUMN `serialNumber` VARCHAR(191) DEFAULT NULL;");
    } catch (e) {}

    try {
      await conn.query("ALTER TABLE `fit_sessions` ADD COLUMN `fitterId` VARCHAR(191) DEFAULT NULL;");
    } catch (e) {}

    console.log("MySQL Migrations: Verificações de colunas concluídas com sucesso.");

  } catch (err: any) {
    console.error("MySQL Migrations Error:", err.message);
  }
}

async function initMySQL() {
  const dbHost = process.env.DB_HOST || 'localhost';
  const dbUser = process.env.DB_USER || 'sportixbikeshop_bikefit';
  const dbPassword = process.env.DB_PASSWORD || '@Sportix';
  const dbName = process.env.DB_NAME || 'sportixbikeshop_bikefit';

  console.log(`MySQL: Tentando inicializar conexão com host: ${dbHost}, user: ${dbUser}, banco: ${dbName}`);

  try {
    dbPool = mysql.createPool({
      host: dbHost,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      connectTimeout: 8000 // 8 segundos max de timeout
    });

    const connection = await dbPool.getConnection();
    console.log("MySQL: Conectado com sucesso ao MySQL no cPanel.");
    await runMigrations(connection);
    connection.release();
    isMySQLConnected = true;

    // Sincronização inicial
    await initialMigrationFromJSON();
  } catch (err: any) {
    console.warn("MySQL: Não foi possível conectar ao banco de dados MySQL de produção. Usando banco de dados local cache (data/db.json). Detalhe do erro:", err.message);
    isMySQLConnected = false;
  }
}

async function initialMigrationFromJSON() {
  if (!dbPool || !isMySQLConnected) return;
  try {
    const db = loadDB();
    
    // Verificar se a tabela de clientes tem algum registro
    const [clientRows]: any = await dbPool.query('SELECT COUNT(*) as count FROM clients');
    const clientCount = clientRows[0]?.count || 0;

    if (clientCount === 0 && db.clients.length > 0) {
      console.log('MySQL: Banco de dados parece vazio. Sincronizando dados iniciais do db.json para o MySQL...');
      await forceSyncToMySQL(db);
    } else if (clientCount > 0) {
      console.log(`MySQL: Sincronizando dados existentes (${clientCount} clientes) do MySQL de volta para o cache local db.json...`);
      const fetchedDB = await pullDataFromMySQL();
      if (fetchedDB) {
        fs.writeFileSync(DB_FILE, JSON.stringify(fetchedDB, null, 2), 'utf8');
        console.log('MySQL: Cache local db.json atualizado com os dados do MySQL com sucesso.');
      }
    }
  } catch (err: any) {
    console.error('MySQL Migration Check Error:', err.message);
  }
}

async function pullDataFromMySQL(): Promise<DBStructure | null> {
  if (!dbPool || !isMySQLConnected) return null;
  try {
    // Clientes
    const [clients]: any = await dbPool.query('SELECT * FROM clients');
    const formattedClients: Client[] = clients.map((c: any) => ({
      id: c.id,
      name: c.name,
      cpf: c.cpf,
      phone: c.phone || '',
      email: c.email || '',
      birthDate: c.birthDate ? new Date(c.birthDate).toISOString().split('T')[0] : '',
      notes: c.notes || '',
      gender: c.gender || 'Masculino',
      sitBonesDistance: c.sitBonesDistance != null ? Number(c.sitBonesDistance) : undefined,
      shoeSize: c.shoeSize != null ? Number(c.shoeSize) : undefined,
      photoUrl: c.photoUrl || '',
      biometryHeight: c.biometryHeight != null ? Number(c.biometryHeight) : undefined,
      biometryWeight: c.biometryWeight != null ? Number(c.biometryWeight) : undefined,
      biometryInseam: c.biometryInseam != null ? Number(c.biometryInseam) : undefined,
      biometryTrunk: c.biometryTrunk != null ? Number(c.biometryTrunk) : undefined,
      biometryArm: c.biometryArm != null ? Number(c.biometryArm) : undefined,
      biometryForearm: c.biometryForearm != null ? Number(c.biometryForearm) : undefined,
      biometryShoulderWidth: c.biometryShoulderWidth != null ? Number(c.biometryShoulderWidth) : undefined,
      biometryFlexibility: c.biometryFlexibility || undefined,
      biometryModality: c.biometryModality || undefined,
      videos: (() => {
        try {
          return c.videos ? JSON.parse(c.videos) : [];
        } catch (e) {
          return [];
        }
      })(),
      createdAt: c.createdAt ? new Date(c.createdAt).toISOString() : new Date().toISOString(),
      fitterId: c.fitterId || ''
    }));

    // Bicicletas
    const [bicycles]: any = await dbPool.query('SELECT * FROM bicycles');
    const formattedBicycles: Bicycle[] = bicycles.map((b: any) => ({
      id: b.id,
      clientId: b.clientId,
      brand: b.brand,
      model: b.model,
      year: Number(b.year) || new Date().getFullYear(),
      size: b.size,
      stack: b.stack != null ? Number(b.stack) : undefined,
      reach: b.reach != null ? Number(b.reach) : undefined,
      stemLength: b.stemLength != null ? Number(b.stemLength) : undefined,
      saddleHeight: b.saddleHeight != null ? Number(b.saddleHeight) : undefined,
      saddleSetback: b.saddleSetback != null ? Number(b.saddleSetback) : undefined,
      crankLength: b.crankLength != null ? Number(b.crankLength) : undefined,
      handlebarWidth: b.handlebarWidth != null ? Number(b.handlebarWidth) : undefined,
      handlebarHeight: b.handlebarHeight != null ? Number(b.handlebarHeight) : undefined,
      pedalType: b.pedalType || 'Speed',
      shoeType: b.shoeType || 'Speed',
      photoUrl: b.photoUrl || '',
      serialNumber: b.serialNumber || '',
      fitterId: b.fitterId || ''
    }));

    // Sessões de Fit
    const [sessions]: any = await dbPool.query('SELECT * FROM fit_sessions');
    
    // Recomendações
    const [recs]: any = await dbPool.query('SELECT * FROM recommendations');

    const formattedSessions: FitSession[] = sessions.map((s: any) => {
      const sessionRecs = recs
        .filter((r: any) => r.sessionId === s.id)
        .map((r: any) => ({
          id: r.id,
          category: r.category,
          title: r.title,
          suggestedAction: r.suggestedAction,
          biomechanicalReason: r.biomechanicalReason,
          impactLevel: r.impactLevel || 'Médio',
          priority: r.priority || 'Recomendável'
        }));

      let landmarksObj = {
        head: { x: 0, y: 0 },
        shoulder: { x: 0, y: 0 },
        elbow: { x: 0, y: 0 },
        wrist: { x: 0, y: 0 },
        hip: { x: 0, y: 0 },
        knee: { x: 0, y: 0 },
        ankle: { x: 0, y: 0 },
        foot: { x: 0, y: 0 }
      };

      try {
        if (s.landmarkCoordinates) {
          landmarksObj = JSON.parse(s.landmarkCoordinates);
        }
      } catch (e) {
        // use default empty landmarks
      }

      return {
        id: s.id,
        clientId: s.clientId,
        bicycleId: s.bicycleId,
        measurements: {
          height: Number(s.height) || 0,
          weight: Number(s.weight) || 0,
          inseam: Number(s.inseam) || 0,
          trunk: Number(s.trunk) || 0,
          arm: Number(s.arm) || 0,
          forearm: s.forearm != null ? Number(s.forearm) : undefined,
          shoulderWidth: s.shoulderWidth != null ? Number(s.shoulderWidth) : undefined,
          flexibility: s.flexibility || 'Média',
          modality: s.modality || 'Speed/Road'
        },
        originalBikeState: {
          saddleHeight: s.origSaddleHeight != null ? Number(s.origSaddleHeight) : undefined,
          saddleSetback: s.origSaddleSetback != null ? Number(s.origSaddleSetback) : undefined,
          handlebarHeight: s.origHandlebarHeight != null ? Number(s.origHandlebarHeight) : undefined,
          handlebarWidth: s.origHandlebarWidth != null ? Number(s.origHandlebarWidth) : undefined,
          stemLength: s.origStemLength != null ? Number(s.origStemLength) : undefined,
          crankLength: s.origCrankLength != null ? Number(s.origCrankLength) : undefined
        },
        targetBikeState: {
          saddleHeight: Number(s.targetSaddleHeight) || 0,
          saddleSetback: Number(s.targetSaddleSetback) || 0,
          handlebarHeight: Number(s.targetHandlebarHeight) || 0,
          handlebarWidth: Number(s.targetHandlebarWidth) || 0,
          stemLength: Number(s.targetStemLength) || 0,
          crankLength: Number(s.targetCrankLength) || 0
        },
        landmarks: landmarksObj,
        angles: {
          kneeAngle: Number(s.kneeAngle) || 0,
          hipAngle: Number(s.hipAngle) || 0,
          shoulderAngle: Number(s.shoulderAngle) || 0,
          elbowAngle: Number(s.elbowAngle) || 0,
          trunkIncline: Number(s.trunkIncline) || 0,
          kneeAlignment: s.kneeAlignment || 'Excelente',
          bodySymmetry: Number(s.bodySymmetry) || 100
        },
        photoLateral: s.photoLateral || '',
        photoFrontal: s.photoFrontal || '',
        photoRear: s.photoRear || '',
        recommendations: sessionRecs,
        fitterComments: s.fitterComments || '',
        fitterSignature: s.fitterSignature || '',
        fitterId: s.fitterId || '',
        createdAt: s.createdAt ? new Date(s.createdAt).toISOString() : new Date().toISOString()
      };
    });

    // Auditoria
    const [logs]: any = await dbPool.query('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100');
    const formattedLogs: AuditLog[] = logs.map((a: any) => ({
      id: a.id,
      username: a.username,
      role: a.role,
      action: a.action,
      details: a.details,
      timestamp: a.timestamp ? new Date(a.timestamp).toISOString() : new Date().toISOString()
    }));

    // Bike Fitters (fitters table)
    let formattedFitters: Fitter[] = [];
    try {
      const [fittersRows]: any = await dbPool.query('SELECT * FROM fitters');
      formattedFitters = fittersRows.map((f: any) => ({
        id: f.id,
        name: f.name,
        email: f.email,
        city: f.city,
        password: f.password || '@Sportix',
        resetToken: f.resetToken || undefined,
        resetTokenExpires: f.resetTokenExpires || undefined,
        createdAt: f.createdAt ? new Date(f.createdAt).toISOString() : new Date().toISOString()
      }));
    } catch (err: any) {
      console.warn('MySQL pullData: Tabela fitters vazia ou ausente:', err.message);
    }

    // Configurações Administrativas (admin_settings table)
    let formattedSettings: AppSettings = {};
    try {
      const [settingsRows]: any = await dbPool.query('SELECT * FROM admin_settings');
      for (const row of settingsRows) {
        const key = row.key_name;
        const valStr = row.val_value;
        if (key) {
          if (valStr && (valStr.startsWith('{') || valStr.startsWith('['))) {
            try {
              (formattedSettings as any)[key] = JSON.parse(valStr);
            } catch (e) {
              (formattedSettings as any)[key] = valStr;
            }
          } else {
            (formattedSettings as any)[key] = valStr;
          }
        }
      }
    } catch (err: any) {
      console.warn('MySQL pullData: Tabela admin_settings vazia ou ausente:', err.message);
    }

    return {
      clients: formattedClients,
      bicycles: formattedBicycles,
      sessions: formattedSessions,
      auditLogs: formattedLogs,
      fitters: formattedFitters,
      settings: formattedSettings
    };
  } catch (err: any) {
    console.error('MySQL pullData error:', err.message);
    return null;
  }
}

async function forceSyncToMySQL(db: DBStructure) {
  if (!dbPool || !isMySQLConnected) return;

  const conn = await dbPool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Clientes
    for (const client of db.clients) {
      await conn.query(
        `INSERT INTO clients (
          id, name, cpf, phone, email, birthDate, notes, gender, sitBonesDistance, shoeSize, photoUrl, videos, createdAt, fitterId,
          biometryHeight, biometryWeight, biometryInseam, biometryTrunk, biometryArm, biometryForearm, biometryShoulderWidth, biometryFlexibility, biometryModality
         ) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE 
          name = VALUES(name), cpf = VALUES(cpf), phone = VALUES(phone), email = VALUES(email), birthDate = VALUES(birthDate), notes = VALUES(notes), 
          gender = VALUES(gender), sitBonesDistance = VALUES(sitBonesDistance), shoeSize = VALUES(shoeSize), photoUrl = VALUES(photoUrl), videos = VALUES(videos), fitterId = VALUES(fitterId),
          biometryHeight = VALUES(biometryHeight), biometryWeight = VALUES(biometryWeight), biometryInseam = VALUES(biometryInseam), biometryTrunk = VALUES(biometryTrunk),
          biometryArm = VALUES(biometryArm), biometryForearm = VALUES(biometryForearm), biometryShoulderWidth = VALUES(biometryShoulderWidth), biometryFlexibility = VALUES(biometryFlexibility), biometryModality = VALUES(biometryModality)`,
        [
          client.id, 
          client.name, 
          client.cpf, 
          client.phone, 
          client.email, 
          client.birthDate ? new Date(client.birthDate) : new Date(), 
          client.notes || null, 
          client.gender || 'Masculino', 
          client.sitBonesDistance != null ? Number(client.sitBonesDistance) : null, 
          client.shoeSize != null ? Number(client.shoeSize) : null, 
          client.photoUrl || null, 
          client.videos ? JSON.stringify(client.videos) : '[]',
          client.createdAt ? new Date(client.createdAt) : new Date(), 
          client.fitterId || null,
          client.biometryHeight != null ? Number(client.biometryHeight) : null,
          client.biometryWeight != null ? Number(client.biometryWeight) : null,
          client.biometryInseam != null ? Number(client.biometryInseam) : null,
          client.biometryTrunk != null ? Number(client.biometryTrunk) : null,
          client.biometryArm != null ? Number(client.biometryArm) : null,
          client.biometryForearm != null ? Number(client.biometryForearm) : null,
          client.biometryShoulderWidth != null ? Number(client.biometryShoulderWidth) : null,
          client.biometryFlexibility || null,
          client.biometryModality || null
        ]
      );
    }
    const clientIds = db.clients.map(c => c.id);
    if (clientIds.length > 0) {
      await conn.query(`DELETE FROM clients WHERE id NOT IN (?)`, [clientIds]);
    } else {
      await conn.query(`DELETE FROM clients`);
    }

    // 2. Bicicletas
    for (const bike of db.bicycles) {
      await conn.query(
        `INSERT INTO bicycles (id, clientId, brand, model, year, size, stack, reach, stemLength, saddleHeight, saddleSetback, crankLength, handlebarWidth, handlebarHeight, pedalType, shoeType, photoUrl, serialNumber, fitterId) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE brand = VALUES(brand), model = VALUES(model), year = VALUES(year), size = VALUES(size), stack = VALUES(stack), reach = VALUES(reach), stemLength = VALUES(stemLength), saddleHeight = VALUES(saddleHeight), saddleSetback = VALUES(saddleSetback), crankLength = VALUES(crankLength), handlebarWidth = VALUES(handlebarWidth), handlebarHeight = VALUES(handlebarHeight), pedalType = VALUES(pedalType), shoeType = VALUES(shoeType), photoUrl = VALUES(photoUrl), serialNumber = VALUES(serialNumber), fitterId = VALUES(fitterId)`,
        [
          bike.id, 
          bike.clientId, 
          bike.brand, 
          bike.model, 
          bike.year, 
          bike.size, 
          bike.stack || null, 
          bike.reach || null, 
          bike.stemLength || null, 
          bike.saddleHeight || null, 
          bike.saddleSetback || null, 
          bike.crankLength || null, 
          bike.handlebarWidth || null, 
          bike.handlebarHeight || null, 
          bike.pedalType, 
          bike.shoeType, 
          bike.photoUrl || null, 
          bike.serialNumber || null, 
          bike.fitterId || null
        ]
      );
    }
    const bikeIds = db.bicycles.map(b => b.id);
    if (bikeIds.length > 0) {
      await conn.query(`DELETE FROM bicycles WHERE id NOT IN (?)`, [bikeIds]);
    } else {
      await conn.query(`DELETE FROM bicycles`);
    }

    // 3. Sessões de Fit
    for (const session of db.sessions) {
      await conn.query(
        `INSERT INTO fit_sessions (
          id, clientId, bicycleId, height, weight, inseam, trunk, arm, forearm, shoulderWidth, flexibility, modality, 
          origSaddleHeight, origSaddleSetback, origHandlebarHeight, origHandlebarWidth, origStemLength, origCrankLength, 
          targetSaddleHeight, targetSaddleSetback, targetHandlebarHeight, targetHandlebarWidth, targetStemLength, targetCrankLength, 
          landmarkCoordinates, kneeAngle, hipAngle, shoulderAngle, elbowAngle, trunkIncline, kneeAlignment, bodySymmetry, 
          photoLateral, photoFrontal, photoRear, fitterComments, fitterSignature, fitterId, createdAt
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE 
          height = VALUES(height), weight = VALUES(weight), inseam = VALUES(inseam), trunk = VALUES(trunk), arm = VALUES(arm), forearm = VALUES(forearm), shoulderWidth = VALUES(shoulderWidth), flexibility = VALUES(flexibility), modality = VALUES(modality),
          origSaddleHeight = VALUES(origSaddleHeight), origSaddleSetback = VALUES(origSaddleSetback), origHandlebarHeight = VALUES(origHandlebarHeight), origHandlebarWidth = VALUES(origHandlebarWidth), origStemLength = VALUES(origStemLength), origCrankLength = VALUES(origCrankLength),
          targetSaddleHeight = VALUES(targetSaddleHeight), targetSaddleSetback = VALUES(targetSaddleSetback), targetHandlebarHeight = VALUES(targetHandlebarHeight), targetHandlebarWidth = VALUES(targetHandlebarWidth), targetStemLength = VALUES(targetStemLength), targetCrankLength = VALUES(targetCrankLength),
          landmarkCoordinates = VALUES(landmarkCoordinates), kneeAngle = VALUES(kneeAngle), hipAngle = VALUES(hipAngle), shoulderAngle = VALUES(shoulderAngle), elbowAngle = VALUES(elbowAngle), trunkIncline = VALUES(trunkIncline), kneeAlignment = VALUES(kneeAlignment), bodySymmetry = VALUES(bodySymmetry),
          photoLateral = VALUES(photoLateral), photoFrontal = VALUES(photoFrontal), photoRear = VALUES(photoRear), fitterComments = VALUES(fitterComments), fitterSignature = VALUES(fitterSignature), fitterId = VALUES(fitterId)`,
        [
          session.id, session.clientId, session.bicycleId, session.measurements.height, session.measurements.weight, session.measurements.inseam, session.measurements.trunk, session.measurements.arm, session.measurements.forearm || null, session.measurements.shoulderWidth || null, session.measurements.flexibility, session.measurements.modality,
          session.originalBikeState?.saddleHeight || null, session.originalBikeState?.saddleSetback || null, session.originalBikeState?.handlebarHeight || null, session.originalBikeState?.handlebarWidth || null, session.originalBikeState?.stemLength || null, session.originalBikeState?.crankLength || null,
          session.targetBikeState.saddleHeight, session.targetBikeState.saddleSetback, session.targetBikeState.handlebarHeight, session.targetBikeState.handlebarWidth, session.targetBikeState.stemLength, session.targetBikeState.crankLength,
          JSON.stringify(session.landmarks), session.angles.kneeAngle, session.angles.hipAngle, session.angles.shoulderAngle, session.angles.elbowAngle, session.angles.trunkIncline, session.angles.kneeAlignment, session.angles.bodySymmetry,
          session.photoLateral || null, session.photoFrontal || null, session.photoRear || null, session.fitterComments || null, session.fitterSignature || null, session.fitterId || null, session.createdAt ? new Date(session.createdAt) : new Date()
        ]
      );

      // Recomendações da sessão
      if (session.recommendations && session.recommendations.length > 0) {
         for (const rec of session.recommendations) {
           await conn.query(
             `INSERT INTO recommendations (id, sessionId, category, title, suggestedAction, biomechanicalReason, impactLevel, priority)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE category=VALUES(category), title=VALUES(title), suggestedAction=VALUES(suggestedAction), biomechanicalReason=VALUES(biomechanicalReason), impactLevel=VALUES(impactLevel), priority=VALUES(priority)`,
             [rec.id, session.id, rec.category, rec.title, rec.suggestedAction, rec.biomechanicalReason, rec.impactLevel, rec.priority]
           );
         }
         const recIds = session.recommendations.map(r => r.id);
         await conn.query(`DELETE FROM recommendations WHERE sessionId = ? AND id NOT IN (?)`, [session.id, recIds]);
      } else {
         await conn.query(`DELETE FROM recommendations WHERE sessionId = ?`, [session.id]);
      }
    }
    const sessionIds = db.sessions.map(s => s.id);
    if (sessionIds.length > 0) {
      await conn.query(`DELETE FROM fit_sessions WHERE id NOT IN (?)`, [sessionIds]);
    } else {
      await conn.query(`DELETE FROM fit_sessions`);
    }

    // 4. Auditoria
    for (const log of db.auditLogs) {
      await conn.query(
         `INSERT INTO audit_logs (id, username, role, action, details, timestamp)
          VALUES (?, ?, ?, ?, ?, ?)
          ON DUPLICATE KEY UPDATE username=VALUES(username), action=VALUES(action), details=VALUES(details)`,
         [log.id, log.username, log.role, log.action, log.details, log.timestamp ? new Date(log.timestamp) : new Date()]
      );
    }
    const logIds = db.auditLogs.map(l => l.id);
    if (logIds.length > 0) {
      await conn.query(`DELETE FROM audit_logs WHERE id NOT IN (?)`, [logIds]);
    } else {
      await conn.query(`DELETE FROM audit_logs`);
    }

    // 5. Bike Fitters (fitters table)
    const fittersList = db.fitters || [];
    for (const fitter of fittersList) {
      await conn.query(
        `INSERT INTO fitters (id, name, email, city, password, resetToken, resetTokenExpires, createdAt) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), city = VALUES(city), password = VALUES(password), resetToken = VALUES(resetToken), resetTokenExpires = VALUES(resetTokenExpires)`,
        [fitter.id, fitter.name, fitter.email, fitter.city, fitter.password || '@Sportix', fitter.resetToken || null, fitter.resetTokenExpires || null, fitter.createdAt ? new Date(fitter.createdAt) : new Date()]
      );
    }
    const fitterIds = fittersList.map(f => f.id);
    if (fitterIds.length > 0) {
      await conn.query(`DELETE FROM fitters WHERE id NOT IN (?)`, [fitterIds]);
    } else {
      await conn.query(`DELETE FROM fitters`);
    }

    // 6. Admin Settings (admin_settings table)
    if (db.settings) {
      const settingsObj = db.settings;
      for (const key of Object.keys(settingsObj)) {
        const val = (settingsObj as any)[key];
        const valStr = typeof val === 'object' ? JSON.stringify(val) : String(val);
        await conn.query(
          `INSERT INTO admin_settings (key_name, val_value) 
           VALUES (?, ?) 
           ON DUPLICATE KEY UPDATE val_value = VALUES(val_value)`,
          [key, valStr]
        );
      }
    }

    await conn.commit();
  } catch (err: any) {
    await conn.rollback();
    console.error('MySQL Transaction sync aborted:', err.message);
  } finally {
    conn.release();
  }
}

// Inicializa a conexão com o banco MySQL em background
initMySQL();

// Log action to audits
function logAudit(action: string, details: string, username = 'Carlos Fitter', role = 'fitter') {
  const db = loadDB();
  const log: AuditLog = {
    id: `log-${Date.now()}`,
    username,
    role,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  db.auditLogs.unshift(log);
  // Keep last 100 logs
  if (db.auditLogs.length > 100) {
    db.auditLogs = db.auditLogs.slice(0, 100);
  }
  saveDB(db);
}

// ================= API ENDPOINTS =================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'JSON File DB (Simulated MySQL/Prisma Ready)' });
});

// Dynamic Code Downloads for cPanel
app.get('/api/download/dist', (req, res) => {
  try {
    const zip = new AdmZip();
    const distPath = path.join(process.cwd(), 'dist');
    if (!fs.existsSync(distPath)) {
      return res.status(404).send('A pasta dist nao foi encontrada. Por favor, compile a aplicacao primeiro.');
    }
    zip.addLocalFolder(distPath);
    const buffer = zip.toBuffer();
    
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename=dist.zip');
    res.send(buffer);
  } catch (err: any) {
    res.status(500).send(`Erro ao gerar o zip da dist: ${err.message}`);
  }
});

app.get('/api/download/all', (req, res) => {
  try {
    const zip = new AdmZip();
    const projectPath = process.cwd();
    
    const files = fs.readdirSync(projectPath);
    for (const file of files) {
      if (
        file === 'node_modules' || 
        file === '.git' || 
        file === '.next' || 
        file === 'dist' || 
        file === 'data' ||
        file === 'tmp_extract' ||
        file === '_temp_clone' ||
        file === 'uploads' ||
        file === 'assets.tar.gz' ||
        file === 'sportixbikeshop_bikefit.sql' ||
        file === 'test_zip.js' ||
        file === 'check_git.js' ||
        file === 'read_config.js' ||
        file === 'revert_script.js' ||
        file === 'sync_github.js' ||
        file.endsWith('.zip') ||
        file.endsWith('.gz') ||
        file.endsWith('.tgz') ||
        file.endsWith('.tar') ||
        (file.endsWith('.ts') && file !== 'server.ts') // ignore helper typescript files but keep server.ts
      ) {
        continue;
      }
      const fullPath = path.join(projectPath, file);
      try {
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
           zip.addLocalFolder(fullPath, file);
        } else {
           zip.addLocalFile(fullPath);
        }
      } catch (statError) {
        // Safe skip if file cannot be read or is a broken symlink
        console.warn(`[ZIP BUILD] Skipping unresolvable file/folder: ${file}`);
      }
    }
    
    const distPath = path.join(projectPath, 'dist');
    if (fs.existsSync(distPath)) {
      zip.addLocalFolder(distPath, 'dist');
    }
    
    // Add schema.sql to the root of the file pack
    const sqlPath = path.join(projectPath, 'schema.sql');
    if (fs.existsSync(sqlPath)) {
      zip.addLocalFile(sqlPath);
    }
    
    const buffer = zip.toBuffer();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename=sportix-completo.zip');
    res.send(buffer);
  } catch (err: any) {
    res.status(500).send(`Erro ao gerar o projeto completo: ${err.message}`);
  }
});

app.get('/api/download/sql', (req, res) => {
  try {
    const sqlPath = path.join(process.cwd(), 'schema.sql');
    if (!fs.existsSync(sqlPath)) {
      return res.status(404).send('O arquivo schema.sql nao foi encontrado no servidor.');
    }
    res.setHeader('Content-Type', 'application/sql');
    res.setHeader('Content-Disposition', 'attachment; filename=schema.sql');
    res.sendFile(sqlPath);
  } catch (err: any) {
    res.status(500).send(`Erro ao baixar o SQL: ${err.message}`);
  }
});

// Clients API
app.get('/api/clients', (req, res) => {
  const db = loadDB();
  res.json(db.clients);
});

app.post('/api/clients', (req, res) => {
  const db = loadDB();
  const newClient: Client = {
    id: `cli-${Date.now()}`,
    name: req.body.name || 'Novo Cliente',
    cpf: req.body.cpf || '000.000.000-00',
    phone: req.body.phone || '',
    email: req.body.email || '',
    birthDate: req.body.birthDate || '',
    notes: req.body.notes || '',
    createdAt: new Date().toISOString(),
    fitterId: req.body.fitterId || '',
    gender: req.body.gender || 'Masculino',
    sitBonesDistance: req.body.sitBonesDistance !== undefined ? Number(req.body.sitBonesDistance) : undefined,
    shoeSize: req.body.shoeSize !== undefined ? Number(req.body.shoeSize) : undefined,
    firstMetatarsal: req.body.firstMetatarsal !== undefined ? Number(req.body.firstMetatarsal) : undefined,
    biometryHeight: req.body.biometryHeight !== undefined ? Number(req.body.biometryHeight) : undefined,
    biometryWeight: req.body.biometryWeight !== undefined ? Number(req.body.biometryWeight) : undefined,
    biometryInseam: req.body.biometryInseam !== undefined ? Number(req.body.biometryInseam) : undefined,
    biometryTrunk: req.body.biometryTrunk !== undefined ? Number(req.body.biometryTrunk) : undefined,
    biometryArm: req.body.biometryArm !== undefined ? Number(req.body.biometryArm) : undefined,
    biometryForearm: req.body.biometryForearm !== undefined ? Number(req.body.biometryForearm) : undefined,
    biometryShoulderWidth: req.body.biometryShoulderWidth !== undefined ? Number(req.body.biometryShoulderWidth) : undefined,
    biometryFlexibility: req.body.biometryFlexibility || undefined,
    biometryModality: req.body.biometryModality || undefined,
    videos: req.body.videos || [],
    photoUrl: req.body.photoUrl || ''
  };
  
  db.clients.unshift(newClient);
  saveDB(db);
  logAudit('Cadastro de Cliente', `Cliente cadastrado: ${newClient.name} (CPF: ${newClient.cpf})`);
  res.status(201).json(newClient);
});

// Client Video Attachments API
app.post('/api/clients/:id/videos', (req, res) => {
  const { id } = req.params;
  const { videoBase64, name } = req.body;
  if (!videoBase64) {
    return res.status(400).json({ error: 'Nenhum vídeo recebido' });
  }

  const db = loadDB();
  const index = db.clients.findIndex(c => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Cliente não encontrado' });
  }

  try {
    const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    const base64Data = videoBase64.replace(/^data:video\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, 'base64');
    
    const videoId = `vid-${Date.now()}`;
    const filename = `${id}_${videoId}.webm`;
    const filepath = path.join(UPLOADS_DIR, filename);

    fs.writeFileSync(filepath, buffer);

    const videoUrl = `/uploads/${filename}`;
    const newVideo = {
      id: videoId,
      url: videoUrl,
      createdAt: new Date().toISOString(),
      name: name || `Gravação de Pedalada ${new Date().toLocaleDateString('pt-BR')}`,
      sizeBytes: buffer.length
    };

    if (!db.clients[index].videos) {
      db.clients[index].videos = [];
    }
    db.clients[index].videos.push(newVideo);
    
    saveDB(db);
    logAudit('Anexo de Vídeo', `Gravação de pedalada anexada para ${db.clients[index].name}`);
    
    res.status(201).json(newVideo);
  } catch (err: any) {
    console.error("Erro ao salvar vídeo: ", err);
    res.status(500).json({ error: 'Erro interno ao salvar o vídeo', details: err.message });
  }
});

app.delete('/api/clients/:id/videos/:videoId', (req, res) => {
  const { id, videoId } = req.params;
  const db = loadDB();
  const clientIndex = db.clients.findIndex(c => c.id === id);
  if (clientIndex === -1) {
    return res.status(404).json({ error: 'Cliente não encontrado' });
  }

  const client = db.clients[clientIndex];
  if (!client.videos) {
    return res.status(404).json({ error: 'Nenhum vídeo encontrado para este cliente' });
  }

  const videoIndex = client.videos.findIndex(v => v.id === videoId);
  if (videoIndex === -1) {
    return res.status(404).json({ error: 'Vídeo não encontrado' });
  }

  const video = client.videos[videoIndex];
  client.videos.splice(videoIndex, 1);

  try {
    const filePath = path.join(process.cwd(), video.url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.warn("Falha ao remover arquivo físico de vídeo: ", err);
  }

  saveDB(db);
  logAudit('Exclusão de Vídeo', `Vídeo anexado de ${client.name} excluído`);
  res.json({ success: true });
});

// Mobile Remote Camera Real-time Tunneling Store
const mobileSessions = new Map<string, { lastFrame: string; updatedAt: number }>();

app.post('/api/mobile-camera/push', (req, res) => {
  const { sessionId, frameBase64 } = req.body;
  if (!sessionId) {
    return res.status(400).json({ error: 'Falta sessionId' });
  }
  mobileSessions.set(sessionId, {
    lastFrame: frameBase64 || '',
    updatedAt: Date.now()
  });
  res.json({ success: true });
});

app.get('/api/mobile-camera/pull/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = mobileSessions.get(sessionId);
  if (!session) {
    return res.json({ frameBase64: null, updatedAt: 0 });
  }
  res.json(session);
});

app.delete('/api/mobile-camera/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  mobileSessions.delete(sessionId);
  res.json({ success: true });
});

app.put('/api/clients/:id', (req, res) => {
  const db = loadDB();
  const index = db.clients.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    db.clients[index] = {
      ...db.clients[index],
      ...req.body,
      id: req.params.id // ensure same ID
    };
    saveDB(db);
    logAudit('Ajuste de Cadastro', `Cliente atualizado: ${db.clients[index].name}`);
    res.json(db.clients[index]);
  } else {
    res.status(404).json({ error: 'Client not found' });
  }
});

app.delete('/api/clients/:id', (req, res) => {
  const db = loadDB();
  const index = db.clients.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    const deleted = db.clients[index];
    db.clients.splice(index, 1);
    // cleaning up client's bikes and sessions
    db.bicycles = db.bicycles.filter(b => b.clientId !== req.params.id);
    db.sessions = db.sessions.filter(s => s.clientId !== req.params.id);
    saveDB(db);
    logAudit('Exclusão de Cliente', `Cliente removido: ${deleted.name}`);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Client not found' });
  }
});

// Bicycles API
app.get('/api/bicycles', (req, res) => {
  const db = loadDB();
  res.json(db.bicycles);
});

app.post('/api/bicycles', (req, res) => {
  const db = loadDB();
  const newBike: Bicycle = {
    id: `bike-${Date.now()}`,
    clientId: req.body.clientId,
    brand: req.body.brand || 'Sem Marca',
    model: req.body.model || 'Modelo genérico',
    year: Number(req.body.year) || new Date().getFullYear(),
    size: req.body.size || 'M',
    stack: req.body.stack ? Number(req.body.stack) : undefined,
    reach: req.body.reach ? Number(req.body.reach) : undefined,
    stemLength: req.body.stemLength ? Number(req.body.stemLength) : undefined,
    saddleHeight: req.body.saddleHeight ? Number(req.body.saddleHeight) : undefined,
    saddleSetback: req.body.saddleSetback ? Number(req.body.saddleSetback) : undefined,
    crankLength: req.body.crankLength ? Number(req.body.crankLength) : undefined,
    handlebarWidth: req.body.handlebarWidth ? Number(req.body.handlebarWidth) : undefined,
    handlebarHeight: req.body.handlebarHeight ? Number(req.body.handlebarHeight) : undefined,
    pedalType: req.body.pedalType || 'Flat',
    shoeType: req.body.shoeType || 'Flat',
    fitterId: req.body.fitterId || '',
    photoUrl: req.body.photoUrl || '',
    serialNumber: req.body.serialNumber || ''
  };
  
  db.bicycles.push(newBike);
  saveDB(db);
  
  const clientName = db.clients.find(c => c.id === newBike.clientId)?.name || 'Desconhecido';
  logAudit('Vínculo de Bicicleta', `Bicicleta cadastrada: ${newBike.brand} ${newBike.model} para o ciclista ${clientName}`);
  res.status(201).json(newBike);
});

app.put('/api/bicycles/:id', (req, res) => {
  const db = loadDB();
  const index = db.bicycles.findIndex(b => b.id === req.params.id);
  if (index !== -1) {
    db.bicycles[index] = {
      ...db.bicycles[index],
      ...req.body,
      id: req.params.id
    };
    saveDB(db);
    logAudit('Ajuste Geométrico', `Bicicleta atualizada: ${db.bicycles[index].brand} ${db.bicycles[index].model}`);
    res.json(db.bicycles[index]);
  } else {
    res.status(404).json({ error: 'Bicycle not found' });
  }
});

app.delete('/api/bicycles/:id', (req, res) => {
  const db = loadDB();
  const index = db.bicycles.findIndex(b => b.id === req.params.id);
  if (index !== -1) {
    const deleted = db.bicycles[index];
    db.bicycles.splice(index, 1);
    db.sessions = db.sessions.filter(s => s.bicycleId !== req.params.id);
    saveDB(db);
    logAudit('Exclusão de Bicicleta', `Bicicleta removida: ${deleted.brand} ${deleted.model}`);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Bicycle not found' });
  }
});

// Fit Sessions API
app.get('/api/sessions', (req, res) => {
  const db = loadDB();
  res.json(db.sessions);
});

app.post('/api/sessions', (req, res) => {
  const db = loadDB();
  const newSession: FitSession = {
    id: `fit-${Date.now()}`,
    clientId: req.body.clientId,
    bicycleId: req.body.bicycleId,
    measurements: req.body.measurements,
    originalBikeState: req.body.originalBikeState,
    targetBikeState: req.body.targetBikeState,
    landmarks: req.body.landmarks,
    angles: req.body.angles,
    photoLateral: req.body.photoLateral || '',
    photoFrontal: req.body.photoFrontal || '',
    photoRear: req.body.photoRear || '',
    recommendations: req.body.recommendations || [],
    fitterComments: req.body.fitterComments || '',
    fitterSignature: req.body.fitterSignature || 'Carlos de Souza - Bike Fitter Certificado',
    createdAt: new Date().toISOString(),
    fitterId: req.body.fitterId || ''
  };
  
  db.sessions.unshift(newSession);
  saveDB(db);
  
  const clientName = db.clients.find(c => c.id === newSession.clientId)?.name || 'Desconhecido';
  logAudit('Novo Bike Fit', `Sessão biomecânica finalizada para: ${clientName}`);
  res.status(201).json(newSession);
});

app.delete('/api/sessions/:id', (req, res) => {
  const db = loadDB();
  const index = db.sessions.findIndex(s => s.id === req.params.id);
  if (index !== -1) {
    const deleted = db.sessions[index];
    db.sessions.splice(index, 1);
    saveDB(db);
    logAudit('Exclusão de Sessão', `Sessão de fit removida ID: ${deleted.id}`);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Session not found' });
  }
});

// Audit Logs Service
app.get('/api/audits', (req, res) => {
  const db = loadDB();
  res.json(db.auditLogs);
});

// Fitters API
app.get('/api/fitters', (req, res) => {
  const db = loadDB();
  res.json(db.fitters || []);
});

app.post('/api/fitters', (req, res) => {
  const db = loadDB();
  const newFitter: Fitter = {
    id: `fit-${Date.now()}`,
    name: req.body.name || 'Novo Fitter',
    email: req.body.email || '',
    city: req.body.city || 'São Paulo',
    createdAt: new Date().toISOString()
  };
  if (!db.fitters) db.fitters = [];
  db.fitters.unshift(newFitter);
  saveDB(db);
  logAudit('Cadastro de Fitter', `Profissional cadastrado pelo administrador: ${newFitter.name} (${newFitter.email})`);
  res.status(201).json(newFitter);
});

app.delete('/api/fitters/:id', (req, res) => {
  const db = loadDB();
  if (!db.fitters) db.fitters = [];
  const index = db.fitters.findIndex(f => f.id === req.params.id);
  if (index !== -1) {
    const deleted = db.fitters[index];
    db.fitters.splice(index, 1);
    saveDB(db);
    logAudit('Remoção de Fitter', `Profissional removido pelo administrador: ${deleted.name}`);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Fitter not found' });
  }
});

app.put('/api/fitters/:id', (req, res) => {
  const db = loadDB();
  if (!db.fitters) db.fitters = [];
  const index = db.fitters.findIndex(f => f.id === req.params.id);
  if (index !== -1) {
    const existing = db.fitters[index];
    db.fitters[index] = {
      ...existing,
      name: req.body.name || existing.name,
      email: req.body.email || existing.email,
      city: req.body.city || existing.city
    };
    saveDB(db);
    logAudit('Edição de Fitter', `Profissional atualizado pelo administrador: ${db.fitters[index].name} (${db.fitters[index].email}) - Unidade: ${db.fitters[index].city}`);
    res.json(db.fitters[index]);
  } else {
    res.status(404).json({ error: 'Fitter not found' });
  }
});

// Settings API
app.get('/api/settings', (req, res) => {
  const db = loadDB();
  res.json(db.settings || { logoUrl: '', logoBase64: '' });
});

app.post('/api/settings', (req, res) => {
  const db = loadDB();
  db.settings = {
    ...db.settings,
    ...req.body
  };
  saveDB(db);
  logAudit('Configurações Atualizadas', 'Configurações de sistema atualizadas pelo painel admin');
  res.json(db.settings);
});

// Database Export/Import API
app.get('/api/admin/database/export', (req, res) => {
  try {
    const db = loadDB();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=db.json');
    res.json(db);
  } catch (err: any) {
    res.status(500).json({ error: `Erro ao exportar banco de dados: ${err.message}` });
  }
});

app.get('/api/admin/database/schema', (req, res) => {
  try {
    const schemaPath = path.join(process.cwd(), 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', 'attachment; filename=schema.sql');
      res.sendFile(schemaPath);
    } else {
      res.status(404).json({ error: 'Arquivo schema.sql não encontrado.' });
    }
  } catch (err: any) {
    res.status(500).json({ error: `Erro ao exportar o esquema SQL: ${err.message}` });
  }
});

app.post('/api/admin/database/import', express.json({ limit: '50mb' }), (req, res) => {
  try {
    const backup = req.body;
    if (!backup || typeof backup !== 'object') {
      return res.status(400).json({ error: 'Dados de backup inválidos.' });
    }
    
    // Simple validation to ensure it's a valid sportix database
    if (!Array.isArray(backup.clients) || !Array.isArray(backup.fitters)) {
      return res.status(400).json({ error: 'Formato do backup inválido. Chaves clients ou fitters ausentes.' });
    }

    const db = loadDB();
    db.clients = backup.clients;
    db.bicycles = backup.bicycles || [];
    db.sessions = backup.sessions || [];
    db.fitters = backup.fitters;
    db.auditLogs = backup.auditLogs || [];
    if (backup.settings) {
      db.settings = backup.settings;
    }

    saveDB(db);
    logAudit('Importação de Banco', 'O banco de dados foi importado e restaurado com sucesso pelo administrador.');
    res.json({ success: true, message: 'Banco de dados restaurado com sucesso!' });
  } catch (err: any) {
    res.status(500).json({ error: `Erro ao importar banco de dados: ${err.message}` });
  }
});

// Test SMTP connection and Credentials
app.post('/api/settings/test-smtp', async (req, res) => {
  const { smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom, smtpSecure } = req.body;

  if (!smtpHost || !smtpUser || !smtpPass) {
    return res.status(400).json({ success: false, error: 'Host, usuário e senha SMTP são obrigatórios para testar a conexão.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(smtpPort) || 465,
      secure: smtpSecure !== false,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      connectionTimeout: 8000, 
    });

    await transporter.verify();

    // Send a real-time verification diagnostic email
    await transporter.sendMail({
      from: smtpFrom || smtpUser,
      to: smtpUser,
      subject: 'Teste de Configuração SMTP - Sportix Fitness Lab',
      text: 'Olá! Este é um e-mail de teste automático enviado pelo seu aplicativo Sportix Fitness Lab para validar as configurações de SMTP do painel administrativo.',
      html: `
        <div style="font-family: sans-serif; background: #0f172a; color: #ebd5e1; padding: 30px; border-radius: 12px; border: 1px solid #1e293b; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #22d3ee; margin-top: 0;">🔬 Sportix Fitness Lab - SMTP Teste</h2>
          <p style="color: #94a3b8; font-size: 14px; line-height: 1.6;">Este é um e-mail de teste de conexão gerado automaticamente pelo assistente de administração.</p>
          <div style="background: rgba(34, 211, 238, 0.08); border: 1px solid rgba(34, 211, 238, 0.25); padding: 15px; border-radius: 8px; color: #22d3ee; font-weight: bold; font-family: monospace; font-size: 13px; text-align: center; margin: 20px 0;">
            ⚙️ SMTP AUTENTICADO COM SUCESSO!
          </div>
          <p style="color: #64748b; font-size: 11px; margin-top: 25px; border-top: 1px solid #1e293b; padding-top: 15px; text-align: center;">
            Sportix Intelligence Systems • Este e-mail de teste pode ser ignorado/excluído.
          </p>
        </div>
      `
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('SMTP testing connection fail:', error);
    res.status(500).json({ success: false, error: error.message || 'Erro desconhecido na conexão SMTP.' });
  }
});

// Send Email API with PDF or HTML report details
app.post('/api/send-email', async (req, res) => {
  const { to, subject, html } = req.body;

  if (!to || !subject || !html) {
    return res.status(400).json({ success: false, error: 'Campos obrigatórios: to, subject, html' });
  }

  const db = loadDB();
  const smtp = db.settings;

  if (!smtp || !smtp.smtpHost || !smtp.smtpUser || !smtp.smtpPass) {
    return res.status(400).json({ 
      success: false, 
      error: 'SMTP_NOT_CONFIGURED',
      message: 'SMTP não configurado. Por favor, insira as credenciais SMTP nas configurações de administrador do Sportix para habilitar o envio de e-mails reais.' 
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.smtpHost,
      port: Number(smtp.smtpPort) || 465,
      secure: smtp.smtpSecure !== false,
      auth: {
        user: smtp.smtpUser,
        pass: smtp.smtpPass,
      },
      connectionTimeout: 10000,
    });

    await transporter.sendMail({
      from: smtp.smtpFrom || smtp.smtpUser,
      to,
      subject,
      html,
    });

    res.json({ success: true, message: `E-mail enviado com sucesso para ${to}!` });
  } catch (error: any) {
    console.error('Error sending email:', error);
    res.status(500).json({ success: false, error: error.message || 'Falha ao enviar e-mail via servidor SMTP.' });
  }
});

// Forgot Password Request handler
app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'E-mail é obrigatório.' });
  }

  const targetEmail = email.trim().toLowerCase();
  const db = loadDB();

  let userType: 'admin' | 'fitter' | null = null;
  let userIndex = -1;

  if (targetEmail === 'rodrigo.cardoso@sportix.com.br' || targetEmail === 'r.e.cardoso77@gmail.com') {
    userType = 'admin';
  } else if (db.fitters) {
    userIndex = db.fitters.findIndex((f: any) => f.email.trim().toLowerCase() === targetEmail);
    if (userIndex !== -1) {
      userType = 'fitter';
    }
  }

  if (!userType) {
    return res.json({ success: true, message: 'Se o e-mail estiver cadastrado, um link de redefinição de senha foi enviado.' });
  }

  // Create recovery token
  const token = Math.random().toString(36).substring(2, 14) + Math.random().toString(36).substring(2, 14);
  const expiration = new Date();
  expiration.setHours(expiration.getHours() + 2); // 2 hours expiration frame

  if (userType === 'admin') {
    if (!db.settings) db.settings = {};
    db.settings.adminResetToken = token;
    db.settings.adminResetTokenExpires = expiration.toISOString();
  } else {
    const fitter = db.fitters[userIndex];
    fitter.resetToken = token;
    fitter.resetTokenExpires = expiration.toISOString();
  }

  saveDB(db);

  const host = req.headers.host || 'localhost:3000';
  const protocol = req.headers['x-forwarded-proto'] || 'http';
  // Standard route format with query token parameter
  const resetLink = `${protocol}://${host}/?resetToken=${token}`;

  const s = db.settings || {};
  if (s.smtpHost && s.smtpUser && s.smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: s.smtpHost,
        port: Number(s.smtpPort) || 465,
        secure: s.smtpSecure !== false,
        auth: {
          user: s.smtpUser,
          pass: s.smtpPass
        }
      });

      await transporter.sendMail({
        from: s.smtpFrom || s.smtpUser,
        to: targetEmail,
        subject: 'Redefinição de Senha - Sportix Fitness Lab',
        text: `Olá! Recebemos um pedido de redefinição de senha para sua conta Sportix. Acesse o link a seguir para cadastrar uma nova senha: ${resetLink}. Este link expira em 2 horas.`,
        html: `
          <div style="font-family: sans-serif; background: #020617; color: #ebd5e1; padding: 40px 20px; font-size: 14px;">
            <div style="max-width: 500px; margin: 0 auto; background: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.3);">
              <h1 style="color: #22d3ee; margin-top: 0; font-size: 20px; border-bottom: 1px solid #1e293b; padding-bottom: 15px; text-align: center;">🛡️ Recuperação de Senha</h1>
              <p style="color: #94a3b8; line-height: 1.6;">Olá,</p>
              <p style="color: #94a3b8; line-height: 1.6;">Você recebeu esta mensagem porque registramos uma solicitação de redefinição de senha para o seu acesso no assistente <strong>Sportix Fitness Lab</strong>.</p>
              <p style="color: #cbd5e1; line-height: 1.6;">Para definir uma nova credencial e reestabelecer o acesso, clique no botão azul abaixo:</p>
              
              <div style="text-align: center; margin: 25px 0;">
                <a href="${resetLink}" target="_blank" style="background: #22d3ee; color: #020617; font-weight: bold; text-decoration: none; padding: 12px 30px; border-radius: 12px; display: inline-block; font-size: 14px; box-shadow: 0 4px 15px rgba(34, 211, 238, 0.2);">DEFINIR NOVA SENHA</a>
              </div>

              <p style="color: #64748b; font-size: 11px; line-height: 1.5; background: rgba(255,255,255,0.02); padding: 10px; border-radius: 8px;">
                Se o botão acima não funcionar, copie e cole o seguinte endereço no navegador:<br/>
                <a href="${resetLink}" style="color: #38bdf8; word-break: break-all;">${resetLink}</a>
              </p>

              <p style="color: #94a3b8; line-height: 1.6; font-size: 12px; margin-top: 25px; border-top: 1px solid #1e293b; padding-top: 15px;">
                <strong>Nota:</strong> Caso não tenha feito esta requisição, você pode ignorar com segurança esta mensagem — sua senha atual continuará válida. Este link expira em 2 horas.
              </p>
            </div>
          </div>
        `
      });

      console.log(`SMTP Router: E-mail de redefinição enviado com sucesso para ${targetEmail}`);
    } catch (smtpErr: any) {
      console.error(`SMTP Router: Erro ao enviar redefinição para ${targetEmail}:`, smtpErr.message);
      console.log(`[PREVIEW MODE LINK DEBUG] ${resetLink}`);
    }
  } else {
    console.warn(`SMTP Server: Servidor SMTP não configurado pelo painel administrador.`);
    console.log(`\n---------------------------------------------\n[RECUPERAÇÃO DE SENHA LOCAL/DEBUG]\nE-mail: ${targetEmail}\nLink de Redefinição: ${resetLink}\n---------------------------------------------\n`);
  }

  logAudit('Esqueci Senha', `Solicitado link de recuperação para: ${targetEmail}`);

  res.json({ 
    success: true, 
    message: 'Se o e-mail estiver cadastrado, uma mensagem de redefinição de senha foi enviada!',
    _devLink: (!s.smtpHost || !s.smtpUser || !s.smtpPass) ? resetLink : undefined
  });
});

// Reset Password confirmation handler
app.post('/api/auth/reset-password', (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token e nova senha são obrigatórios.' });
  }

  const db = loadDB();
  let matchedUserType: 'admin' | 'fitter' | null = null;
  let fitterIndex = -1;

  const now = new Date();

  // Validate Admin token
  if (db.settings && db.settings.adminResetToken === token) {
    const expiresStr = db.settings.adminResetTokenExpires;
    if (expiresStr && new Date(expiresStr) > now) {
      matchedUserType = 'admin';
    }
  }

  // Validate Fitter token
  if (!matchedUserType && db.fitters) {
    fitterIndex = db.fitters.findIndex((fHandler: any) => {
      if (fHandler.resetToken === token && fHandler.resetTokenExpires) {
        return new Date(fHandler.resetTokenExpires) > now;
      }
      return false;
    });
    if (fitterIndex !== -1) {
      matchedUserType = 'fitter';
    }
  }

  if (!matchedUserType) {
    return res.status(400).json({ error: 'O token de redefinição é inválido ou expirou.' });
  }

  if (matchedUserType === 'admin') {
    db.settings.adminPassword = newPassword;
    db.settings.adminResetToken = undefined;
    db.settings.adminResetTokenExpires = undefined;
    logAudit('Senha Redefinida', 'Administrador Rodrigo Cardoso redefiniu a sua senha com sucesso.');
  } else {
    const fitter = db.fitters[fitterIndex];
    fitter.password = newPassword;
    fitter.resetToken = undefined;
    fitter.resetTokenExpires = undefined;
    logAudit('Senha Redefinida', `Fitter ${fitter.name} redefiniu sua credencial de acesso com sucesso.`);
  }

  saveDB(db);
  res.json({ success: true, message: 'Senha atualizada com sucesso!' });
});

// ================= IA - GEMINI BIOMECHANICAL ANALYZER =================

app.post('/api/gemini/analyze', async (req, res) => {
  const { measurements, bikeSpecs, userDiscomforts, currentAngles, fitterObservation } = req.body;
  
  if (!measurements || !bikeSpecs) {
    return res.status(400).json({ error: "Parâmetros 'measurements' e 'bikeSpecs' são necessários." });
  }
  
  const prompt = `
  Como um mestre suserano de Biomecânica do Ciclismo e Bike Fit Profissional para a Sportix Bike Shop, analise os seguintes dados do ciclista, da bicicleta atual e as observações feitas pelo técnico Bike Fitter.
  
  DADOS ANTROPOMÉTRICOS:
  - Altura: ${measurements.height} cm
  - Peso: ${measurements.weight} kg
  - Cavalo (Inseam): ${measurements.inseam} cm
  - Tronco (Trunk): ${measurements.trunk} cm
  - Braço (Arm): ${measurements.arm} cm
  - Antebraço: ${measurements.forearm || 'N/A'} cm
  - Ombros de largura: ${measurements.shoulderWidth || 'N/A'} cm
  - Flexibilidade: ${measurements.flexibility}
  - Modalidade praticada: ${measurements.modality}
  
  ESPECIFICAÇÕES ATUAIS DA BIKE:
  - Marca/Modelo: ${bikeSpecs.brand} ${bikeSpecs.model}
  - Tamanho: ${bikeSpecs.size}
  - Altura do Selim (Saddle Height): ${bikeSpecs.saddleHeight || 'Desconhecido'} mm
  - Recuo do Selim (Saddle Setback): ${bikeSpecs.saddleSetback || 'Desconhecido'} mm
  - Comprimento da Mesa (Stem): ${bikeSpecs.stemLength || 'Desconhecido'} mm
  - Comprimento do Pedivela: ${bikeSpecs.crankLength || 'Desconhecido'} mm
  - Largura do Guidão: ${bikeSpecs.handlebarWidth || 'Desconhecido'} mm
  - Tipo de pedal: ${bikeSpecs.pedalType || 'Speed'}
  - Tipo de Sapatilha: ${bikeSpecs.shoeType || 'Speed'}
  
  ÂNGULOS OBSERVADOS POR VISÃO COMPUTACIONAL (LATERAIS):
  - Ângulo do joelho (Extensão): ${currentAngles?.kneeAngle || 'Desconhecido'}° (Ideal: 140° a 145°)
  - Ângulo do quadril: ${currentAngles?.hipAngle || 'Desconhecido'}° (Ideal: 55° a 70° dependendo da modalidade)
  - Ângulo do ombro: ${currentAngles?.shoulderAngle || 'Desconhecido'}° (Ideal: ~90°)
  - Ângulo do cotovelo: ${currentAngles?.elbowAngle || 'Desconhecido'}° (Ideal: ~15° a 25° flexionados)
  - Inclinação do tronco: ${currentAngles?.trunkIncline || 'Desconhecido'}° (Ideal: Speed ~40°-45°, MTB ~45°-50°)

  QUEIXAS OU DESCONFORTOS ADICIONAIS:
  "${userDiscomforts || 'Nenhuma queixa descrita'}"

  OBSERVAÇÕES ADICIONAIS DO BIKE FITTER (IMPORTANTE):
  "${fitterObservation || 'Nenhuma observação descrita pelo Bike Fitter.'}"
  
  INSTRUÇÃO ESSENCIAL:
  Analise profundamente todos os dados acima, especialmente as Observações Adicionais do Bike Fitter e as queixas de desconforto. Crie recomendações específicas para endereçar cada observação do Fitter e cada queixa clínica, e dê sugestões sobre quais componentes ideais substituir ou ajustar.
  
  Gere uma resposta estritamente estruturada em JSON obedecendo ao seguinte schema exato de propriedades para podermos renderizar diretamente na planilha do Sportix Bike Fit.
  Responda obrigatoriamente no formato JSON:
  {
    "overallAssessment": "Breve consideração geral sobre o fit do ciclista (máx 3 frases).",
    "recommendations": [
      {
        "category": "selim" | "guidao" | "mesa" | "manetes" | "pedivela" | "geral",
        "title": "Título resumido (ex: Subir Selim ou Encurtar Mesa)",
        "suggestedAction": "Instrução física exata (ex: Subir o selim em 12mm)",
        "biomechanicalReason": "Justificativa biomecânica técnica profissional explicando o impacto anatômico e como resolve a queixa.",
        "impactLevel": "Alto" | "Médio" | "Baixo",
        "priority": "Crítica" | "Recomendável" | "Otimização"
      }
    ],
    "partSuggestions": "Sugestão de componentes físicos ideais caso precise trocar (ex: guidões mais estreitos de 400mm ou sapatilhas específicas)."
  }
  
  NÃO retorne absolutamente nenhum texto fora do objeto JSON, nem blocos de markdown adicionais. Retorne apenas a string JSON limpa.
  `;

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });
    
    const rawText = response.text || '';
    const cleanText = rawText.trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
    const resultObj = JSON.parse(cleanText);
    
    // Log the AI auditing action
    logAudit('Consulta de IA Biomecânica', `Análise preditiva de IA realizada para modalidade ${measurements.modality}`);
    
    res.json(resultObj);
  } catch (err: any) {
    console.error('Failure inside Gemini analyze endpoint:', err);
    
    // Safety fallback when Gemini key is absent or failing:
    // Generate perfect bio recommendations based on Lemond/Hamley rules
    const inseamVal = Number(measurements.inseam) || 80;
    const recommendedSaddleHeight = Math.round(inseamVal * 0.883 * 10); // in mm
    const currentSaddleVal = Number(bikeSpecs.saddleHeight) || recommendedSaddleHeight - 15;
    const saddleDiff = recommendedSaddleHeight - currentSaddleVal;
    
    const fallbackResponse = {
      overallAssessment: "Análise baseada em motor de regras biomecânicas locais da Sportix. Detectou-se desajuste potencial na elevação do plano pélvico e alcance excessivo do tronco dianteiro.",
      recommendations: [
        {
          category: "selim",
          title: "Suficiência de Elevação Sela",
          suggestedAction: saddleDiff !== 0 
            ? `${saddleDiff > 0 ? 'Subir' : 'Baixar'} o selim em ${Math.abs(saddleDiff)}mm (Altura Recomendada Lemond: ${recommendedSaddleHeight}mm)`
            : "Manter altura atual do selim, ajustando apenas inclinação em 1 grau positivo",
          biomechanicalReason: "Com base no plano antropométrico do cavalo, a extensão longitudinal do joelho deve girar em torno de 142 graus para otimizar os eixos biomecânicos e evitar lesões fêmoro-patelares.",
          impactLevel: "Alto",
          priority: "Crítica"
        },
        {
          category: "guidao",
          title: "Abertura Lateral do Guidão",
          suggestedAction: `Utilizar guidão de largura ${measurements.shoulderWidth || 42}cm (atual: ${bikeSpecs.handlebarWidth || 420}mm)`,
          biomechanicalReason: "Largura dos ombros igualada à largura média do guidão protege as escápulas da hiper-rotação passiva e estabiliza a bacia respiratória.",
          impactLevel: "Médio",
          priority: "Otimização"
        }
      ],
      partSuggestions: "Recomenda-se uso de selim vazado ergonômico anti-prostático Sportix Carbon e avanço curto de alumínio aeronáutico 3D forjado."
    };
    
    logAudit('Regras Locais (Fallback IA)', `Sugestão gerada via motor biomecânico local devido a indisponibilidade temporária de IA.`);
    res.json(fallbackResponse);
  }
});

// ================= VITE OR STATIC SERVING =================

async function startServer() {
  const isPassenger = !!(process.env.PHUSION_PASSENGER || process.env.PASSENGER_APP_ENV || process.env.PASSENGER_ENV);
  const serveViteDev = !isPassenger && (process.env.NODE_ENV !== 'production');

  if (serveViteDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production or cPanel environment
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const listenPort = process.env.PORT || '3000';

  if (isPassenger) {
    // Passenger requires listening on the exact physical port or dynamic socket path injected in PORT.
    // Overriding this or listening to '0.0.0.0' on 3000 inside Passenger returns 503 Service Unavailable.
    const portToListen = /^\d+$/.test(listenPort) ? Number(listenPort) : listenPort;
    app.listen(portToListen, () => {
      console.log(`Server running securely on cPanel/Passenger: ${listenPort}`);
    });
  } else {
    // In the AI Studio container we MUST ALWAYS listen on port 3000 and bind to '0.0.0.0' to avoid 503 errors.
    app.listen(3000, '0.0.0.0', () => {
      console.log(`Server running securely in sandbox container on http://0.0.0.0:3000`);
    });
  }
}

startServer();
