-- Master Data
CREATE TABLE IF NOT EXISTS meters (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicles (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meter_vehicle_assignments (
    meter_id VARCHAR(50) REFERENCES meters(id),
    vehicle_id VARCHAR(50) REFERENCES vehicles(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (meter_id, vehicle_id)
);

-- Operational Data (Hot Store)
CREATE TABLE IF NOT EXISTS meter_status (
    meter_id VARCHAR(50) PRIMARY KEY REFERENCES meters(id),
    kwh_consumed_ac DECIMAL(18, 4),
    voltage DECIMAL(10, 2),
    last_reading_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_status (
    vehicle_id VARCHAR(50) PRIMARY KEY REFERENCES vehicles(id),
    soc DECIMAL(5, 2),
    kwh_delivered_dc DECIMAL(18, 4),
    battery_temp DECIMAL(5, 2),
    last_reading_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Historical Data (Cold Store) - Partitioned by Day
CREATE TABLE IF NOT EXISTS meter_telemetry (
    id BIGSERIAL,
    meter_id VARCHAR(50) NOT NULL,
    kwh_consumed_ac DECIMAL(18, 4) NOT NULL,
    voltage DECIMAL(10, 2) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, timestamp)
) PARTITION BY RANGE (timestamp);

CREATE TABLE IF NOT EXISTS vehicle_telemetry (
    id BIGSERIAL,
    vehicle_id VARCHAR(50) NOT NULL,
    soc DECIMAL(5, 2) NOT NULL,
    kwh_delivered_dc DECIMAL(18, 4) NOT NULL,
    battery_temp DECIMAL(5, 2) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, timestamp)
) PARTITION BY RANGE (timestamp);

-- Indexes for optimized range queries
CREATE INDEX idx_meter_telemetry_meter_id_timestamp ON meter_telemetry (meter_id, timestamp DESC);
CREATE INDEX idx_vehicle_telemetry_vehicle_id_timestamp ON vehicle_telemetry (vehicle_id, timestamp DESC);

-- Initial Partitions (Example for current day and next few days)
-- In a real system, these would be created dynamically via a worker or script.
CREATE TABLE meter_telemetry_y2026_m02_d11 PARTITION OF meter_telemetry
    FOR VALUES FROM ('2026-02-11 00:00:00') TO ('2026-02-12 00:00:00');

CREATE TABLE meter_telemetry_y2026_m02_d12 PARTITION OF meter_telemetry
    FOR VALUES FROM ('2026-02-12 00:00:00') TO ('2026-02-13 00:00:00');

CREATE TABLE vehicle_telemetry_y2026_m02_d11 PARTITION OF vehicle_telemetry
    FOR VALUES FROM ('2026-02-11 00:00:00') TO ('2026-02-12 00:00:00');

CREATE TABLE vehicle_telemetry_y2026_m02_d12 PARTITION OF vehicle_telemetry
    FOR VALUES FROM ('2026-02-12 00:00:00') TO ('2026-02-13 00:00:00');
