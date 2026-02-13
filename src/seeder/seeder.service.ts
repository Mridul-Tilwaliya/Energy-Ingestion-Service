import { Injectable, Logger } from '@nestjs/common';
import { DevicesService } from '../devices/devices.service';
import { TelemetryService } from '../telemetry/telemetry.service';

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    private devicesService: DevicesService,
    private telemetryService: TelemetryService,
  ) {}

  async seedMasterData(count: number = 100): Promise<void> {
    this.logger.log(`Seeding ${count} devices...`);
    await this.devicesService.clearAll();

    for (let i = 1; i <= count; i++) {
      const meterId = `METER-${i.toString().padStart(6, '0')}`;
      const vehicleId = `VEH-${i.toString().padStart(6, '0')}`;

      await this.devicesService.createMeter(meterId, `Meter ${i}`);
      await this.devicesService.createVehicle(vehicleId, `Vehicle ${i}`);
      await this.devicesService.assignMeterToVehicle(meterId, vehicleId);
    }
    this.logger.log(`Successfully seeded ${count} devices.`);
  }

  async seedHistoricalData(deviceCount: number = 10, hours: number = 24): Promise<void> {
    this.logger.log(`Seeding ${hours} hours of historical data for ${deviceCount} devices...`);
    const assignments = await this.devicesService.getAllAssignments();
    const testAssignments = assignments.slice(0, deviceCount);

    const now = new Date();
    const intervalMinutes = 1;

    for (const assignment of testAssignments) {
      this.logger.log(`Seeding data for ${assignment.vehicleId}...`);
      for (let i = 0; i < hours * 60; i += intervalMinutes) {
        const timestamp = new Date(now.getTime() - i * 60 * 1000);
        
        const acConsumed = 10 + Math.random() * 5;
        const efficiency = 0.85 + Math.random() * 0.1;
        const dcDelivered = acConsumed * efficiency;
        const soc = Math.max(0, Math.min(100, 50 + Math.sin(i / 10) * 40));
        const temp = 20 + Math.random() * 10;

        await this.telemetryService.ingestMeterTelemetry({
          meterId: assignment.meterId,
          kwhConsumedAc: acConsumed,
          voltage: 230 + Math.random() * 10,
          timestamp: timestamp.toISOString(),
        });
        await this.telemetryService.ingestVehicleTelemetry({
          vehicleId: assignment.vehicleId,
          soc: soc,
          kwhDeliveredDc: dcDelivered,
          batteryTemp: temp,
          timestamp: timestamp.toISOString(),
        });
      }
    }
    this.logger.log('Historical data seeding completed.');
  }

  async simulateLiveStream(deviceCount: number = 5, durationMinutes: number = 5): Promise<void> {
    this.logger.log(`Starting live simulation for ${deviceCount} devices for ${durationMinutes} minutes...`);
    const assignments = await this.devicesService.getAllAssignments();
    const testAssignments = assignments.slice(0, deviceCount);

    const startTime = Date.now();
    const endTime = startTime + durationMinutes * 60 * 1000;

    const interval = setInterval(async () => {
      if (Date.now() > endTime) {
        clearInterval(interval);
        this.logger.log('Live simulation completed.');
        return;
      }

      for (const assignment of testAssignments) {
        const timestamp = new Date().toISOString();
        const acConsumed = 10 + Math.random() * 5;
        const efficiency = 0.85 + Math.random() * 0.1;
        const dcDelivered = acConsumed * efficiency;

        await this.telemetryService.ingestMeterTelemetry({
          meterId: assignment.meterId,
          kwhConsumedAc: acConsumed,
          voltage: 230 + Math.random() * 10,
          timestamp,
        });
        await this.telemetryService.ingestVehicleTelemetry({
          vehicleId: assignment.vehicleId,
          soc: 50 + Math.random() * 20,
          kwhDeliveredDc: dcDelivered,
          batteryTemp: 25 + Math.random() * 5,
          timestamp,
        });
      }
    }, 60000); // Send every 60 seconds
  }
}
