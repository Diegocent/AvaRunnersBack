-- =============================================
-- AvaRunners - Eliminar Todas las Tablas
-- ⚠️ CUIDADO: Este script elimina TODOS los datos
-- =============================================

SET session_replication_role = 'replica';

-- Eliminar vistas
DROP VIEW IF EXISTS ranking_semanal CASCADE;
DROP VIEW IF EXISTS ranking_equipos CASCADE;
DROP VIEW IF EXISTS ranking_usuarios CASCADE;

-- Eliminar tablas
DROP TABLE IF EXISTS historial_territorios CASCADE;
DROP TABLE IF EXISTS desafios_vs CASCADE;
DROP TABLE IF EXISTS actividades CASCADE;
DROP TABLE IF EXISTS territorios CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS equipos CASCADE;

-- Eliminar tipos ENUM
DROP TYPE IF EXISTS estado_desafio_vs CASCADE;
DROP TYPE IF EXISTS estado_territorio CASCADE;
DROP TYPE IF EXISTS tipo_equipo CASCADE;

SET session_replication_role = 'origin';

DO $$ BEGIN RAISE NOTICE '🗑️  Todas las tablas de AvaRunners han sido eliminadas'; END $$;
