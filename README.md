# Energy Ingestion Service

A high-performance NestJS-based telemetry ingestion system designed to handle large-scale energy data from meters and electric vehicles (EVs).

## **Overview**

This service provides a production-grade solution for ingesting, storing, and analyzing telemetry data. It is optimized for high throughput, data integrity, and efficient querying.

### **Core Features**
- **Dual Telemetry Ingestion**: Atomic ingestion for Meter and Vehicle telemetry.
- **Append-Only Historical Data**: Optimized for time-series storage using PostgreSQL partitioning.
- **Real-time Status Tracking**: UPSERT-based status tables for instant device health checks.
- **Performance Analytics**: CTE-based queries for correlated performance metrics (efficiency, SoC, consumption).
- **Data Simulation**: Built-in seeder for generating millions of historical records and live stream simulation.
- **Production-Ready**: Dockerized setup with PostgreSQL 15, health checks, and environment-based configuration.

---

## **Architecture**

The system follows a modular NestJS architecture:

- **Telemetry Module**: Handles incoming data streams. Uses TypeORM transactions to ensure data consistency between historical and status tables.
- **Analytics Module**: Provides high-performance aggregation queries using Common Table Expressions (CTEs) and PostgreSQL window functions.
- **Devices Module**: Manages master data (Meters, Vehicles, and their assignments).
- **Seeder Module**: Handles data generation for testing and performance benchmarking.

---

## **Database Schema**

The database is designed with a "Hot/Cold" storage pattern:

### **1. Master Data (Metadata)**
- `meters`: Metadata for energy meters.
- `vehicles`: Metadata for electric vehicles.
- `device_assignments`: Links meters to vehicles for correlated analytics.

### **2. Hot Storage (Status)**
- `meter_status`: Current state of each meter (UPSERT on every reading).
- `vehicle_status`: Current state of each vehicle (UPSERT on every reading).

### **3. Cold Storage (Telemetry - Partitioned)**
- `meter_telemetry`: Historical append-only logs (Daily Range Partitioning).
- `vehicle_telemetry`: Historical append-only logs (Daily Range Partitioning).

---

## **Performance Optimization**

### **How It Handles 14.4M Records Daily**
- **Partitioning**: Telemetry tables are partitioned by day. This keeps index sizes manageable and allows for efficient data retention (dropping old partitions).
- **Batch Ingestion**: The system supports batch inserts to reduce I/O overhead.
- **CTE Analytics**: Analytics queries use CTEs to pre-filter data before joining, significantly reducing the working set size.
- **Indexing**: 
  - B-Tree indexes on `meter_id` and `vehicle_id` for fast lookups.
  - Brin/B-Tree indexes on `timestamp` for range queries.
  - Composite indexes on status tables for efficient UPSERTs.

---

## **Quick Start**

### **Prerequisites**
- Docker & Docker Compose
- Node.js 18+ (for local development)

### **Run with Docker**
```bash
# Clone the repository
git clone <repo-url>
cd energy-ingestion-service

# Start the services
docker-compose up -d
```

### **Seeding Data**
Once the service is running, you can seed the database:
```bash
# 1. Seed Master Data (10,000 devices)
curl -X POST "http://localhost:3000/v1/seeder/master?count=10000"

# 2. Seed Historical Data (24 hours for 100 devices)
curl -X POST "http://localhost:3000/v1/seeder/historical?devices=100&hours=24"

# 3. Start Live Simulation (5 devices for 10 minutes)
curl -X POST "http://localhost:3000/v1/seeder/live-simulate?devices=5&duration=10"
```

---

## **API Documentation**

### **Telemetry Ingestion**
- `POST /v1/telemetry/meter`: Ingest meter data.
- `POST /v1/telemetry/vehicle`: Ingest vehicle data.

### **Analytics**
- `GET /v1/analytics/performance`: Get correlated performance metrics for a vehicle over the last 24h.

### **Devices**
- `GET /v1/devices/assignments`: List all meter-vehicle assignments.

---

## **Design Decisions**
1. **PostgreSQL over NoSQL**: Chosen for strong consistency, advanced indexing (BRIN/GIN), and native partitioning support which is crucial for financial-grade energy data.
2. **NestJS**: Provides a structured, scalable framework with excellent TypeORM integration.
3. **Daily Partitioning**: Balances partition count with performance, allowing for easy data archiving.
4. **Append-Only + Status Table**: Avoids expensive `MAX(timestamp)` queries by maintaining a separate current status table.

---

## **License**
MIT
