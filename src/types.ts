/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Client {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  email: string;
  birthDate: string;
  notes?: string;
  createdAt: string;
  fitterId?: string;
  gender?: 'Masculino' | 'Feminino' | 'Outro';
  sitBonesDistance?: number; // mm
  shoeSize?: number; // BR shoe size
  firstMetatarsal?: number; // mm (distância da ponta ao 1º metatarso)
  videos?: { id: string; url: string; createdAt: string; name?: string; sizeBytes?: number }[];
  photoUrl?: string; // base64 or URL profile photo
  biometryHeight?: number;
  biometryWeight?: number;
  biometryInseam?: number;
  biometryTrunk?: number;
  biometryArm?: number;
  biometryForearm?: number;
  biometryShoulderWidth?: number;
  biometryFlexibility?: 'Baixa' | 'Média' | 'Alta';
  biometryModality?: 'Speed/Road' | 'MTB' | 'Gravel' | 'Triathlon';
}

export interface Bicycle {
  id: string;
  clientId: string;
  brand: string;
  model: string;
  year: number;
  size: string;
  category?: 'Speed/Road' | 'MTB' | 'Gravel' | 'Triathlon';
  stack?: number; // mm
  reach?: number; // mm
  stemLength?: number; // mm
  saddleHeight?: number; // mm
  saddleSetback?: number; // mm
  crankLength?: number; // mm
  handlebarWidth?: number; // mm
  handlebarHeight?: number; // mm
  pedalType: 'Speed' | 'MTB' | 'Flat' | 'Outro';
  shoeType: 'Speed' | 'MTB' | 'Gravel' | 'Flat' | 'Tenis' | 'Tênis' | 'Outra';
  fitterId?: string;
  photoUrl?: string; // base64 or URL bike photo
  serialNumber?: string; // serial number
}

export interface BodyMeasurements {
  height: number; // cm
  weight: number; // kg
  inseam: number; // cm (cavalo)
  trunk: number; // cm (tronco)
  arm: number; // cm (braço)
  forearm?: number; // cm (antebraço)
  shoulderWidth?: number; // cm (ombros)
  flexibility: 'Baixa' | 'Média' | 'Alta';
  modality: 'Speed/Road' | 'MTB' | 'Gravel' | 'Triathlon';
}

export interface JointLandmarks {
  head: { x: number; y: number };
  shoulder: { x: number; y: number };
  elbow: { x: number; y: number };
  wrist: { x: number; y: number };
  hip: { x: number; y: number };
  knee: { x: number; y: number };
  ankle: { x: number; y: number };
  foot: { x: number; y: number };
}

export interface AngleCalculations {
  kneeAngle: number; // Knee extension (typically 140-150 degrees)
  hipAngle: number; // Hip angle
  shoulderAngle: number; // Shoulder angle (arm to torso)
  elbowAngle: number; // Elbow bend (typically 15-25 degrees)
  trunkIncline: number; // Trunk angle to horizontal
  kneeAlignment: 'Excelente' | 'Desvio Pronado' | 'Desvio Supinado';
  bodySymmetry: number; // percentage index (e.g. 96%)
}

export interface FitRecommendation {
  id: string;
  category: 'selim' | 'guidao' | 'mesa' | 'manetes' | 'pedivela' | 'geral';
  title: string;
  suggestedAction: string;
  biomechanicalReason: string;
  impactLevel: 'Alto' | 'Médio' | 'Baixo';
  priority: 'Crítica' | 'Recomendável' | 'Otimização';
  currentVal?: string;
  targetVal?: string;
}

export interface FitSession {
  id: string;
  clientId: string;
  bicycleId: string;
  measurements: BodyMeasurements;
  originalBikeState: {
    saddleHeight?: number;
    saddleSetback?: number;
    handlebarHeight?: number;
    handlebarWidth?: number;
    stemLength?: number;
    crankLength?: number;
  };
  targetBikeState: {
    saddleHeight: number;
    saddleSetback: number;
    handlebarHeight: number;
    handlebarWidth: number;
    stemLength: number;
    crankLength: number;
  };
  landmarks: JointLandmarks;
  angles: AngleCalculations;
  photoLateral?: string; // base64 or URL
  photoFrontal?: string; // base64 or URL
  photoRear?: string; // base64 or URL
  recommendations: FitRecommendation[];
  fitterComments?: string;
  fitterObservation?: string;
  fitterSignature?: string;
  createdAt: string;
  fitterId?: string;
}

export interface AuditLog {
  id: string;
  username: string;
  role: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface Fitter {
  id: string;
  name: string;
  email: string;
  city: string;
  createdAt: string;
  password?: string;
  resetToken?: string;
  resetTokenExpires?: string;
}

export interface AppSettings {
  logoUrl?: string;
  logoBase64?: string;
  adminPassword?: string;
  smtpHost?: string;
  smtpPort?: string;
  smtpUser?: string;
  smtpPass?: string;
  smtpFrom?: string;
  smtpSecure?: boolean;
  adminResetToken?: string;
  adminResetTokenExpires?: string;
  customImages?: Record<string, string>;
}

export type UserRole = 'admin' | 'fitter' | 'client';
