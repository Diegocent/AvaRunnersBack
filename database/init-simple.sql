-- =============================================
-- AvaRunners - Esquema de Base de Datos (Versión Simplificada)
-- PostgreSQL - Sin PostGIS
-- País: Paraguay
-- =============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TIPOS ENUM
-- =============================================

DO $$ BEGIN
    CREATE TYPE tipo_equipo AS ENUM ('ROJO', 'BLANCO', 'AZUL');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE estado_territorio AS ENUM ('LIBRE', 'CONTROLADO', 'BLOQUEADO');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE estado_desafio_vs AS ENUM ('PENDIENTE', 'EN_PROGRESO', 'COMPLETADO', 'CANCELADO');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- =============================================
-- TABLA: equipos (solo ROJO, BLANCO, AZUL inicialmente)
-- =============================================
CREATE TABLE IF NOT EXISTS equipos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    tipo tipo_equipo NOT NULL UNIQUE,
    color VARCHAR(7) NOT NULL,
    km_totales DECIMAL(12, 2) DEFAULT 0,
    territorios_controlados INTEGER DEFAULT 0,
    cantidad_miembros INTEGER DEFAULT 0,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_equipos_tipo ON equipos(tipo);

-- =============================================
-- TABLA: usuarios
-- equipo_id: solo se guarda el ID del equipo (ROJO/BLANCO/AZUL). Opcional en registro paso 1.
-- =============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre_usuario VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    url_avatar VARCHAR(500),
    equipo_id UUID REFERENCES equipos(id),
    tipo_equipo tipo_equipo,
    km_totales DECIMAL(12, 2) DEFAULT 0,
    activo BOOLEAN DEFAULT true,
    ultimo_inicio_sesion TIMESTAMP WITH TIME ZONE,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_nombre ON usuarios(nombre_usuario);
CREATE INDEX IF NOT EXISTS idx_usuarios_equipo ON usuarios(equipo_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_km ON usuarios(km_totales DESC);

-- =============================================
-- TABLA: territorios (sin PostGIS - usando JSONB)
-- =============================================
CREATE TABLE IF NOT EXISTS territorios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    geometria JSONB NOT NULL,
    punto_central JSONB,
    min_lat DECIMAL(10, 7),
    max_lat DECIMAL(10, 7),
    min_lng DECIMAL(10, 7),
    max_lng DECIMAL(10, 7),
    estado estado_territorio DEFAULT 'LIBRE',
    controlado_por UUID REFERENCES equipos(id),
    ultima_conquista_en TIMESTAMP WITH TIME ZONE,
    ultimo_conquistador_id UUID REFERENCES usuarios(id),
    dificultad INTEGER DEFAULT 1 CHECK (dificultad >= 1 AND dificultad <= 5),
    puntos INTEGER DEFAULT 10,
    ciudad VARCHAR(100),
    departamento VARCHAR(100),
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_territorios_estado ON territorios(estado);
CREATE INDEX IF NOT EXISTS idx_territorios_controlado ON territorios(controlado_por);

-- =============================================
-- TABLA: actividades
-- =============================================
CREATE TABLE IF NOT EXISTS actividades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    territorio_id UUID REFERENCES territorios(id),
    distancia_km DECIMAL(8, 2) NOT NULL CHECK (distancia_km > 0),
    duracion_segundos INTEGER,
    ritmo_promedio DECIMAL(5, 2),
    intento_conquista BOOLEAN DEFAULT false,
    conquista_exitosa BOOLEAN DEFAULT false,
    ruta JSONB,
    fuente VARCHAR(50),
    id_externo VARCHAR(255),
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_actividades_usuario ON actividades(usuario_id);
CREATE INDEX IF NOT EXISTS idx_actividades_territorio ON actividades(territorio_id);
CREATE INDEX IF NOT EXISTS idx_actividades_fecha ON actividades(fecha_creacion DESC);

-- =============================================
-- TABLA: desafios_vs
-- =============================================
CREATE TABLE IF NOT EXISTS desafios_vs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    retador_id UUID NOT NULL REFERENCES usuarios(id),
    oponente_id UUID NOT NULL REFERENCES usuarios(id),
    territorio_id UUID NOT NULL REFERENCES territorios(id),
    distancia_requerida DECIMAL(8, 2) NOT NULL CHECK (distancia_requerida >= 1),
    distancia_retador DECIMAL(8, 2),
    distancia_oponente DECIMAL(8, 2),
    ganador_id UUID REFERENCES usuarios(id),
    estado estado_desafio_vs DEFAULT 'PENDIENTE',
    expira_en TIMESTAMP WITH TIME ZONE,
    fecha_completado TIMESTAMP WITH TIME ZONE,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT diferentes_jugadores CHECK (retador_id != oponente_id)
);

CREATE INDEX IF NOT EXISTS idx_desafios_retador ON desafios_vs(retador_id);
CREATE INDEX IF NOT EXISTS idx_desafios_oponente ON desafios_vs(oponente_id);
CREATE INDEX IF NOT EXISTS idx_desafios_estado ON desafios_vs(estado);

-- =============================================
-- TABLA: historial_territorios
-- =============================================
CREATE TABLE IF NOT EXISTS historial_territorios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    territorio_id UUID NOT NULL REFERENCES territorios(id),
    equipo_anterior_id UUID REFERENCES equipos(id),
    equipo_nuevo_id UUID NOT NULL REFERENCES equipos(id),
    conquistado_por UUID NOT NULL REFERENCES usuarios(id),
    actividad_id UUID REFERENCES actividades(id),
    desafio_id UUID REFERENCES desafios_vs(id),
    distancia_km DECIMAL(8, 2) NOT NULL,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- FUNCIONES Y TRIGGERS
-- =============================================

CREATE OR REPLACE FUNCTION actualizar_fecha_actualizacion()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS actualizar_equipos ON equipos;
CREATE TRIGGER actualizar_equipos BEFORE UPDATE ON equipos FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

DROP TRIGGER IF EXISTS actualizar_usuarios ON usuarios;
CREATE TRIGGER actualizar_usuarios BEFORE UPDATE ON usuarios FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

DROP TRIGGER IF EXISTS actualizar_territorios ON territorios;
CREATE TRIGGER actualizar_territorios BEFORE UPDATE ON territorios FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

CREATE OR REPLACE FUNCTION actualizar_cantidad_miembros()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.equipo_id IS NOT NULL THEN
        UPDATE equipos SET cantidad_miembros = cantidad_miembros + 1 WHERE id = NEW.equipo_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' AND OLD.equipo_id IS NOT NULL THEN
        UPDATE equipos SET cantidad_miembros = cantidad_miembros - 1 WHERE id = OLD.equipo_id;
        RETURN OLD;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS actualizar_miembros_equipo ON usuarios;
CREATE TRIGGER actualizar_miembros_equipo AFTER INSERT OR DELETE ON usuarios FOR EACH ROW EXECUTE FUNCTION actualizar_cantidad_miembros();

CREATE OR REPLACE FUNCTION actualizar_km_despues_actividad()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE usuarios SET km_totales = km_totales + NEW.distancia_km WHERE id = NEW.usuario_id;
    UPDATE equipos SET km_totales = km_totales + NEW.distancia_km WHERE id = (SELECT equipo_id FROM usuarios WHERE id = NEW.usuario_id);
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS actualizar_km_actividad ON actividades;
CREATE TRIGGER actualizar_km_actividad AFTER INSERT ON actividades FOR EACH ROW EXECUTE FUNCTION actualizar_km_despues_actividad();

-- =============================================
-- VISTAS PARA RANKINGS
-- =============================================

CREATE OR REPLACE VIEW ranking_usuarios AS
SELECT 
    u.id, u.nombre_usuario, u.tipo_equipo, e.nombre as nombre_equipo, e.color as color_equipo,
    u.km_totales, COALESCE(tc.cantidad_territorios, 0) as territorios_controlados,
    RANK() OVER (ORDER BY u.km_totales DESC) as posicion
FROM usuarios u
JOIN equipos e ON u.equipo_id = e.id
LEFT JOIN (SELECT ultimo_conquistador_id, COUNT(*) as cantidad_territorios FROM territorios WHERE ultimo_conquistador_id IS NOT NULL GROUP BY ultimo_conquistador_id) tc ON u.id = tc.ultimo_conquistador_id
WHERE u.activo = true;

CREATE OR REPLACE VIEW ranking_equipos AS
SELECT e.id, e.nombre, e.tipo, e.color, e.km_totales, e.territorios_controlados, e.cantidad_miembros,
    RANK() OVER (ORDER BY e.territorios_controlados DESC, e.km_totales DESC) as posicion
FROM equipos e;

CREATE OR REPLACE VIEW ranking_semanal AS
SELECT u.id as usuario_id, u.nombre_usuario, u.tipo_equipo, e.nombre as nombre_equipo,
    COALESCE(SUM(a.distancia_km), 0) as km_periodo, COUNT(a.id) as cantidad_actividades,
    RANK() OVER (ORDER BY COALESCE(SUM(a.distancia_km), 0) DESC) as posicion
FROM usuarios u
JOIN equipos e ON u.equipo_id = e.id
LEFT JOIN actividades a ON u.id = a.usuario_id AND a.fecha_creacion >= date_trunc('week', CURRENT_DATE)
WHERE u.activo = true
GROUP BY u.id, u.nombre_usuario, u.tipo_equipo, e.nombre;

-- =============================================
-- DATOS INICIALES - EQUIPOS
-- =============================================

INSERT INTO equipos (id, nombre, descripcion, tipo, color) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Equipo Rojo', 'Equipo de corredores apasionados por el color rojo. Velocidad y energía en cada kilómetro.', 'ROJO', '#FF4444'),
    ('22222222-2222-2222-2222-222222222222', 'Equipo Blanco', 'Equipo neutro y versátil. Disciplina y resistencia para alcanzar tus metas.', 'BLANCO', '#FFFFFF'),
    ('33333333-3333-3333-3333-333333333333', 'Equipo Azul', 'Equipo de corredores tranquilos y estratégicos. Calma y precisión en cada carrera.', 'AZUL', '#4444FF')
ON CONFLICT (tipo) DO UPDATE SET descripcion = EXCLUDED.descripcion;

-- =============================================
-- DATOS INICIALES - TERRITORIOS DE PARAGUAY
-- =============================================

INSERT INTO territorios (id, nombre, descripcion, geometria, punto_central, min_lat, max_lat, min_lng, max_lng, ciudad, departamento, dificultad, puntos) VALUES
    ('py-asu-001', 'Plaza de Armas', 'Centro histórico de Asunción', '{"tipo": "Polygon", "coordenadas": [[[-57.6370, -25.2825], [-57.6350, -25.2825], [-57.6350, -25.2805], [-57.6370, -25.2805], [-57.6370, -25.2825]]]}', '{"tipo": "Point", "coordenadas": [-57.6360, -25.2815]}', -25.2825, -25.2805, -57.6370, -57.6350, 'Asunción', 'Central', 3, 30),
    ('py-asu-002', 'Costanera de Asunción', 'Paseo costero junto al río Paraguay', '{"tipo": "Polygon", "coordenadas": [[[-57.6500, -25.2780], [-57.6400, -25.2780], [-57.6400, -25.2720], [-57.6500, -25.2720], [-57.6500, -25.2780]]]}', '{"tipo": "Point", "coordenadas": [-57.6450, -25.2750]}', -25.2780, -25.2720, -57.6500, -57.6400, 'Asunción', 'Central', 2, 20),
    ('py-asu-003', 'Shopping del Sol', 'Principal centro comercial de Asunción', '{"tipo": "Polygon", "coordenadas": [[[-57.5780, -25.2970], [-57.5720, -25.2970], [-57.5720, -25.2920], [-57.5780, -25.2920], [-57.5780, -25.2970]]]}', '{"tipo": "Point", "coordenadas": [-57.5750, -25.2945]}', -25.2970, -25.2920, -57.5780, -57.5720, 'Asunción', 'Central', 2, 20),
    ('py-asu-004', 'Jardín Botánico', 'Reserva natural y zoológico de Asunción', '{"tipo": "Polygon", "coordenadas": [[[-57.5900, -25.2400], [-57.5750, -25.2400], [-57.5750, -25.2250], [-57.5900, -25.2250], [-57.5900, -25.2400]]]}', '{"tipo": "Point", "coordenadas": [-57.5825, -25.2325]}', -25.2400, -25.2250, -57.5900, -57.5750, 'Asunción', 'Central', 4, 40),
    ('py-asu-005', 'Paseo Carmelitas', 'Zona gastronómica y de entretenimiento', '{"tipo": "Polygon", "coordenadas": [[[-57.5970, -25.2900], [-57.5910, -25.2900], [-57.5910, -25.2850], [-57.5970, -25.2850], [-57.5970, -25.2900]]]}', '{"tipo": "Point", "coordenadas": [-57.5940, -25.2875]}', -25.2900, -25.2850, -57.5970, -57.5910, 'Asunción', 'Central', 2, 20),
    ('py-asu-006', 'Estadio Defensores del Chaco', 'Principal estadio de fútbol de Paraguay', '{"tipo": "Polygon", "coordenadas": [[[-57.6120, -25.2680], [-57.6050, -25.2680], [-57.6050, -25.2620], [-57.6120, -25.2620], [-57.6120, -25.2680]]]}', '{"tipo": "Point", "coordenadas": [-57.6085, -25.2650]}', -25.2680, -25.2620, -57.6120, -57.6050, 'Asunción', 'Central', 3, 30),
    ('py-luq-001', 'Parque Ñu Guazú', 'Gran parque urbano con senderos para correr', '{"tipo": "Polygon", "coordenadas": [[[-57.4900, -25.2700], [-57.4800, -25.2700], [-57.4800, -25.2600], [-57.4900, -25.2600], [-57.4900, -25.2700]]]}', '{"tipo": "Point", "coordenadas": [-57.4850, -25.2650]}', -25.2700, -25.2600, -57.4900, -57.4800, 'Luque', 'Central', 3, 30),
    ('py-luq-002', 'Aeropuerto Silvio Pettirossi', 'Zona del aeropuerto internacional', '{"tipo": "Polygon", "coordenadas": [[[-57.5200, -25.2450], [-57.5050, -25.2450], [-57.5050, -25.2350], [-57.5200, -25.2350], [-57.5200, -25.2450]]]}', '{"tipo": "Point", "coordenadas": [-57.5125, -25.2400]}', -25.2450, -25.2350, -57.5200, -57.5050, 'Luque', 'Central', 4, 40),
    ('py-lam-001', 'Cerro Lambaré', 'Mirador histórico con vista panorámica', '{"tipo": "Polygon", "coordenadas": [[[-57.6230, -25.3480], [-57.6170, -25.3480], [-57.6170, -25.3420], [-57.6230, -25.3420], [-57.6230, -25.3480]]]}', '{"tipo": "Point", "coordenadas": [-57.6200, -25.3450]}', -25.3480, -25.3420, -57.6230, -57.6170, 'Lambaré', 'Central', 3, 30),
    ('py-slo-001', 'Universidad Nacional de Asunción', 'Campus universitario', '{"tipo": "Polygon", "coordenadas": [[[-57.5350, -25.3350], [-57.5250, -25.3350], [-57.5250, -25.3250], [-57.5350, -25.3250], [-57.5350, -25.3350]]]}', '{"tipo": "Point", "coordenadas": [-57.5300, -25.3300]}', -25.3350, -25.3250, -57.5350, -57.5250, 'San Lorenzo', 'Central', 3, 30),
    ('py-enc-001', 'Costanera de Encarnación', 'Paseo costero junto al río Paraná', '{"tipo": "Polygon", "coordenadas": [[[-55.8700, -27.3400], [-55.8600, -27.3400], [-55.8600, -27.3300], [-55.8700, -27.3300], [-55.8700, -27.3400]]]}', '{"tipo": "Point", "coordenadas": [-55.8650, -27.3350]}', -27.3400, -27.3300, -55.8700, -55.8600, 'Encarnación', 'Itapúa', 4, 40),
    ('py-enc-002', 'Playa San José', 'Principal playa de Encarnación', '{"tipo": "Polygon", "coordenadas": [[[-55.8550, -27.3350], [-55.8450, -27.3350], [-55.8450, -27.3250], [-55.8550, -27.3250], [-55.8550, -27.3350]]]}', '{"tipo": "Point", "coordenadas": [-55.8500, -27.3300]}', -27.3350, -27.3250, -55.8550, -55.8450, 'Encarnación', 'Itapúa', 3, 30),
    ('py-cde-001', 'Shopping Paris', 'Centro comercial en Ciudad del Este', '{"tipo": "Polygon", "coordenadas": [[[-54.6200, -25.5150], [-54.6100, -25.5150], [-54.6100, -25.5050], [-54.6200, -25.5050], [-54.6200, -25.5150]]]}', '{"tipo": "Point", "coordenadas": [-54.6150, -25.5100]}', -25.5150, -25.5050, -54.6200, -54.6100, 'Ciudad del Este', 'Alto Paraná', 3, 30),
    ('py-cde-002', 'Puente de la Amistad', 'Zona del puente internacional Paraguay-Brasil', '{"tipo": "Polygon", "coordenadas": [[[-54.5900, -25.5100], [-54.5800, -25.5100], [-54.5800, -25.5000], [-54.5900, -25.5000], [-54.5900, -25.5100]]]}', '{"tipo": "Point", "coordenadas": [-54.5850, -25.5050]}', -25.5100, -25.5000, -54.5900, -54.5800, 'Ciudad del Este', 'Alto Paraná', 4, 40)
ON CONFLICT (id) DO NOTHING;

DO $$ BEGIN RAISE NOTICE '✅ Base de datos AvaRunners Paraguay (versión simple) inicializada correctamente'; END $$;
