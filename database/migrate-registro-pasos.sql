-- =============================================
-- Migración: Registro en 3 pasos + url_avatar
-- Ejecutar si ya tienes la BD creada con init-simple.sql anterior
-- =============================================

-- Añadir descripcion a equipos
ALTER TABLE equipos ADD COLUMN IF NOT EXISTS descripcion TEXT;

-- Añadir url_avatar a usuarios
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS url_avatar VARCHAR(500);

-- Permitir usuario sin equipo (registro paso 1)
ALTER TABLE usuarios ALTER COLUMN equipo_id DROP NOT NULL;
ALTER TABLE usuarios ALTER COLUMN tipo_equipo DROP NOT NULL;

-- Actualizar descripciones de equipos
UPDATE equipos SET descripcion = 'Equipo de corredores apasionados por el color rojo. Velocidad y energía en cada kilómetro.' WHERE tipo = 'ROJO';
UPDATE equipos SET descripcion = 'Equipo neutro y versátil. Disciplina y resistencia para alcanzar tus metas.' WHERE tipo = 'BLANCO';
UPDATE equipos SET descripcion = 'Equipo de corredores tranquilos y estratégicos. Calma y precisión en cada carrera.' WHERE tipo = 'AZUL';
