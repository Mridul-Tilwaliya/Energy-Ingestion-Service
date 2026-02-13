import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PerformanceAnalyticsDto } from './dto/performance-analytics.dto';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private dataSource: DataSource) {}

  async getVehiclePerformance24h(vehicleId: string): Promise<PerformanceAnalyticsDto> {
    const endTime = new Date();
    const startTime = new Date(endTime.getTime() - 24 * 60 * 60 * 1000);

    // 1. Get the assigned meter
    const assignment = await this.dataSource.query(
      'SELECT meter_id FROM meter_vehicle_assignments WHERE vehicle_id = $1 LIMIT 1',
      [vehicleId],
    );

    if (!assignment || assignment.length === 0) {
      throw new NotFoundException(`No meter assigned to vehicle ${vehicleId}`);
    }

    const meterId = assignment[0].meter_id;

    // 2. Optimized Correlation Query using CTEs
    const query = `
      WITH meter_stats AS (
        SELECT 
          SUM(kwh_consumed_ac) as total_ac,
          COUNT(*) as meter_count
        FROM meter_telemetry
        WHERE meter_id = $1
          AND timestamp >= $3
          AND timestamp <= $4
      ),
      vehicle_stats AS (
        SELECT 
          SUM(kwh_delivered_dc) as total_dc,
          AVG(battery_temp) as avg_temp,
          COUNT(*) as vehicle_count
        FROM vehicle_telemetry
        WHERE vehicle_id = $2
          AND timestamp >= $3
          AND timestamp <= $4
      )
      SELECT * FROM meter_stats, vehicle_stats;
    `;

    const results = await this.dataSource.query(query, [
      meterId,
      vehicleId,
      startTime,
      endTime,
    ]);

    const stats = results[0];
    const totalAc = parseFloat(stats.total_ac || 0);
    const totalDc = parseFloat(stats.total_dc || 0);
    const efficiencyRatio = totalAc > 0 ? (totalDc / totalAc) * 100 : 0;

    return {
      vehicleId,
      meterId,
      totalKwhConsumedAc: totalAc,
      totalKwhDeliveredDc: totalDc,
      efficiencyRatio: parseFloat(efficiencyRatio.toFixed(2)),
      averageBatteryTemp: parseFloat(parseFloat(stats.avg_temp || 0).toFixed(2)),
      dataPointsCount: {
        meter: parseInt(stats.meter_count || 0),
        vehicle: parseInt(stats.vehicle_count || 0),
      },
      timeWindow: {
        start: startTime.toISOString(),
        end: endTime.toISOString(),
      },
    };
  }

  async runExplainAnalyze(vehicleId: string): Promise<any> {
    // This is for documentation/proof of optimization
    const endTime = new Date();
    const startTime = new Date(endTime.getTime() - 24 * 60 * 60 * 1000);
    
    // We'll just run it for the vehicle part as an example
    const query = `
      EXPLAIN ANALYZE
      SELECT SUM(kwh_delivered_dc), AVG(battery_temp)
      FROM vehicle_telemetry
      WHERE vehicle_id = $1
        AND timestamp >= $2
        AND timestamp <= $3;
    `;
    
    return await this.dataSource.query(query, [vehicleId, startTime, endTime]);
  }
}
