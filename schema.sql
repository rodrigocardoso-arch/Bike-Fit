-- =====================================================================
-- Banco de Dados MySQL para Sportix Bike Fit
-- Compatível com o cPanel (phpMyAdmin) e pronto para importação
-- =====================================================================

-- 1. Criação da tabela de Clientes (clients)
CREATE TABLE IF NOT EXISTS `clients` (
  `id` VARCHAR(191) NOT NULL,
  `fitterId` VARCHAR(191) DEFAULT NULL,
  `name` VARCHAR(191) NOT NULL,
  `cpf` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `birthDate` DATETIME(3) NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `gender` VARCHAR(191) DEFAULT NULL,
  `sitBonesDistance` DOUBLE DEFAULT NULL,
  `shoeSize` DOUBLE DEFAULT NULL,
  `photoUrl` LONGTEXT DEFAULT NULL,
  `videos` LONGTEXT DEFAULT NULL,
  `biometryHeight` DOUBLE DEFAULT NULL,
  `biometryWeight` DOUBLE DEFAULT NULL,
  `biometryInseam` DOUBLE DEFAULT NULL,
  `biometryTrunk` DOUBLE DEFAULT NULL,
  `biometryArm` DOUBLE DEFAULT NULL,
  `biometryForearm` DOUBLE DEFAULT NULL,
  `biometryShoulderWidth` DOUBLE DEFAULT NULL,
  `biometryFlexibility` VARCHAR(191) DEFAULT NULL,
  `biometryModality` VARCHAR(191) DEFAULT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `clients_cpf_key` (`cpf`),
  UNIQUE KEY `clients_email_key` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Criação da tabela de Bicicletas (bicycles)
CREATE TABLE IF NOT EXISTS `bicycles` (
  `id` VARCHAR(191) NOT NULL,
  `clientId` VARCHAR(191) NOT NULL,
  `fitterId` VARCHAR(191) DEFAULT NULL,
  `brand` VARCHAR(191) NOT NULL,
  `model` VARCHAR(191) NOT NULL,
  `year` INT NOT NULL,
  `size` VARCHAR(191) NOT NULL,
  `stack` DOUBLE DEFAULT NULL,
  `reach` DOUBLE DEFAULT NULL,
  `stemLength` DOUBLE DEFAULT NULL,
  `saddleHeight` DOUBLE DEFAULT NULL,
  `saddleSetback` DOUBLE DEFAULT NULL,
  `crankLength` DOUBLE DEFAULT NULL,
  `handlebarWidth` DOUBLE DEFAULT NULL,
  `handlebarHeight` DOUBLE DEFAULT NULL,
  `pedalType` VARCHAR(191) NOT NULL,
  `shoeType` VARCHAR(191) NOT NULL,
  `photoUrl` LONGTEXT DEFAULT NULL,
  `serialNumber` VARCHAR(191) DEFAULT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `bicycles_clientId_idx` (`clientId`),
  CONSTRAINT `bicycles_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `clients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Criação da tabela de Sessões de Fit (fit_sessions)
CREATE TABLE IF NOT EXISTS `fit_sessions` (
  `id` VARCHAR(191) NOT NULL,
  `clientId` VARCHAR(191) NOT NULL,
  `bicycleId` VARCHAR(191) NOT NULL,
  `fitterId` VARCHAR(191) DEFAULT NULL,
  `height` DOUBLE NOT NULL,
  `weight` DOUBLE NOT NULL,
  `inseam` DOUBLE NOT NULL,
  `trunk` DOUBLE NOT NULL,
  `arm` DOUBLE NOT NULL,
  `forearm` DOUBLE DEFAULT NULL,
  `shoulderWidth` DOUBLE DEFAULT NULL,
  `flexibility` VARCHAR(191) NOT NULL,
  `modality` VARCHAR(191) NOT NULL,
  `origSaddleHeight` DOUBLE DEFAULT NULL,
  `origSaddleSetback` DOUBLE DEFAULT NULL,
  `origHandlebarHeight` DOUBLE DEFAULT NULL,
  `origHandlebarWidth` DOUBLE DEFAULT NULL,
  `origStemLength` DOUBLE DEFAULT NULL,
  `origCrankLength` DOUBLE DEFAULT NULL,
  `targetSaddleHeight` DOUBLE NOT NULL,
  `targetSaddleSetback` DOUBLE NOT NULL,
  `targetHandlebarHeight` DOUBLE NOT NULL,
  `targetHandlebarWidth` DOUBLE NOT NULL,
  `targetStemLength` DOUBLE NOT NULL,
  `targetCrankLength` DOUBLE NOT NULL,
  `landmarkCoordinates` TEXT NOT NULL,
  `kneeAngle` DOUBLE NOT NULL,
  `hipAngle` DOUBLE NOT NULL,
  `shoulderAngle` DOUBLE NOT NULL,
  `elbowAngle` DOUBLE NOT NULL,
  `trunkIncline` DOUBLE NOT NULL,
  `kneeAlignment` VARCHAR(191) NOT NULL,
  `bodySymmetry` DOUBLE NOT NULL,
  `photoLateral` LONGTEXT DEFAULT NULL,
  `photoFrontal` LONGTEXT DEFAULT NULL,
  `photoRear` LONGTEXT DEFAULT NULL,
  `fitterComments` TEXT DEFAULT NULL,
  `fitterSignature` VARCHAR(191) DEFAULT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `fit_sessions_clientId_idx` (`clientId`),
  KEY `fit_sessions_bicycleId_idx` (`bicycleId`),
  CONSTRAINT `fit_sessions_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `clients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fit_sessions_bicycleId_fkey` FOREIGN KEY (`bicycleId`) REFERENCES `bicycles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Criação da tabela de Recomendações (recommendations)
CREATE TABLE IF NOT EXISTS `recommendations` (
  `id` VARCHAR(191) NOT NULL,
  `sessionId` VARCHAR(191) NOT NULL,
  `category` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `suggestedAction` TEXT NOT NULL,
  `biomechanicalReason` TEXT NOT NULL,
  `impactLevel` VARCHAR(191) NOT NULL,
  `priority` VARCHAR(191) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `recommendations_sessionId_idx` (`sessionId`),
  CONSTRAINT `recommendations_sessionId_fkey` FOREIGN KEY (`sessionId`) REFERENCES `fit_sessions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Criação da tabela de Logs de Auditoria (audit_logs)
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` VARCHAR(191) NOT NULL,
  `username` VARCHAR(191) NOT NULL,
  `role` VARCHAR(191) NOT NULL,
  `action` VARCHAR(191) NOT NULL,
  `details` TEXT NOT NULL,
  `timestamp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Criação da tabela de Bike Fitters (fitters)
CREATE TABLE IF NOT EXISTS `fitters` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `city` VARCHAR(191) NOT NULL,
  `password` VARCHAR(191) DEFAULT '@Sportix',
  `resetToken` VARCHAR(191) DEFAULT NULL,
  `resetTokenExpires` VARCHAR(191) DEFAULT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `fitters_email_key` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Criação da tabela de Configurações Administrativas (admin_settings)
CREATE TABLE IF NOT EXISTS `admin_settings` (
  `key_name` VARCHAR(191) NOT NULL,
  `val_value` LONGTEXT DEFAULT NULL,
  PRIMARY KEY (`key_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- Seed de Dados Iniciais (Inserção de registros padrão opcionais)
-- =====================================================================

INSERT IGNORE INTO `clients` (`id`, `name`, `cpf`, `phone`, `email`, `birthDate`, `notes`, `createdAt`, `updatedAt`) VALUES
('cli-1', 'Carlos Alberto Silva', '123.456.789-00', '(11) 98765-4321', 'carlos.silva@sportix.com', '1985-04-12 00:00:00.000', 'Queixa-se de dores na região lombar após treinos com mais de 2 horas. Pratica Speed.', NOW(), NOW()),
('cli-2', 'Mariana Costa Ferreira', '987.654.321-11', '(21) 99888-7766', 'mariana.costa@gmail.com', '1992-09-25 00:00:00.000', 'Comprou uma MTB nova aro 29, deseja ajuste geral de rendimento e prevenção de lesões.', NOW(), NOW()),
('cli-3', 'Roberto Mezenga', '456.123.789-22', '(31) 97654-1234', 'mezenga.roberto@outlook.com', '1978-11-03 00:00:00.000', 'Ciclista de Gravel, faz passeios longos aos finais de semana. Almeja conforto.', NOW(), NOW());

INSERT IGNORE INTO `bicycles` (`id`, `clientId`, `brand`, `model`, `year`, `size`, `stack`, `reach`, `stemLength`, `saddleHeight`, `saddleSetback`, `crankLength`, `handlebarWidth`, `handlebarHeight`, `pedalType`, `shoeType`, `createdAt`, `updatedAt`) VALUES
('bike-1', 'cli-1', 'Specialized', 'Tarmac SL7 Comp', 2023, '54', 541, 384, 100, 745, 65, 172.5, 420, 910, 'Speed', 'Speed', NOW(), NOW()),
('bike-2', 'cli-2', 'Trek', 'Supercaliber SLR 9.8', 2024, 'M', 595, 425, 80, 690, 45, 170.0, 720, 1020, 'MTB', 'MTB', NOW(), NOW()),
('bike-3', 'cli-3', 'Cervélo', 'Aspero GRX', 2022, '56', 580, 397, 90, 760, 70, 172.5, 440, 955, 'MTB', 'Gravel', NOW(), NOW());
