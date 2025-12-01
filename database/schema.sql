-- PostGIS Extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Kullanıcılar
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Kuryeler
CREATE TABLE couriers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    vehicle_type VARCHAR(50),
    vehicle_plate VARCHAR(20),
    max_capacity DECIMAL(10,2),
    current_location GEOGRAPHY(POINT, 4326),
    status VARCHAR(50) DEFAULT 'offline',
    rating DECIMAL(3,2) DEFAULT 5.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Adresler
CREATE TABLE addresses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    title VARCHAR(100),
    full_address TEXT NOT NULL,
    city VARCHAR(100),
    district VARCHAR(100),
    postal_code VARCHAR(10),
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Kargolar
CREATE TABLE parcels (
    id SERIAL PRIMARY KEY,
    tracking_code VARCHAR(50) UNIQUE NOT NULL,
    sender_id INTEGER REFERENCES users(id),
    receiver_id INTEGER REFERENCES users(id),
    pickup_address_id INTEGER REFERENCES addresses(id),
    delivery_address_id INTEGER REFERENCES addresses(id),
    status VARCHAR(50) DEFAULT 'created',
    priority VARCHAR(20) DEFAULT 'standard',
    weight DECIMAL(10,2),
    dimensions VARCHAR(50),
    declared_value DECIMAL(10,2),
    delivery_fee DECIMAL(10,2),
    payment_status VARCHAR(50),
    estimated_delivery TIMESTAMP,
    actual_delivery TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rotalar
CREATE TABLE routes (
    id SERIAL PRIMARY KEY,
    courier_id INTEGER REFERENCES couriers(id),
    route_date DATE NOT NULL,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    status VARCHAR(50) DEFAULT 'planned',
    total_distance DECIMAL(10,2),
    total_duration INTEGER,
    estimated_cost DECIMAL(10,2),
    waypoints JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rota Teslimatları
CREATE TABLE route_deliveries (
    id SERIAL PRIMARY KEY,
    route_id INTEGER REFERENCES routes(id) ON DELETE CASCADE,
    parcel_id INTEGER REFERENCES parcels(id),
    sequence_order INTEGER NOT NULL,
    estimated_arrival TIMESTAMP,
    actual_arrival TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending',
    delivery_proof TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Konum Geçmişi
CREATE TABLE location_history (
    id SERIAL PRIMARY KEY,
    courier_id INTEGER REFERENCES couriers(id),
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    speed DECIMAL(10,2),
    accuracy DECIMAL(10,2),
    battery_level INTEGER,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bildirimler
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    parcel_id INTEGER REFERENCES parcels(id),
    type VARCHAR(50),
    title VARCHAR(255),
    message TEXT,
    is_read BOOLEAN DEFAULT false,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- İndeksler
CREATE INDEX idx_parcels_tracking ON parcels(tracking_code);
CREATE INDEX idx_parcels_status ON parcels(status);
CREATE INDEX idx_routes_courier ON routes(courier_id);
CREATE INDEX idx_routes_date ON routes(route_date);
CREATE INDEX idx_location_courier ON location_history(courier_id);

-- Başarılı mesajı
SELECT 'Database schema created successfully!' as message;