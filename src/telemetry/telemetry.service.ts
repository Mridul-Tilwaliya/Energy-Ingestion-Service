import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';
import { MeterTelemetryDto } from './dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from './dto/vehicle-telemetry.dto';
import { MeterStatus } from './entities/meter-status.entity';
import { VehicleStatus } from './entities/vehicle-status.entity';
import { MeterTelemetry } from './entities/meter-telemetry.entity';
import { VehicleTelemetry } from './entities/vehicle-telemetry.entity';

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);

  constructor(private dataSource: DataSource) {}

  async ingestMeterTelemetry(dto: MeterTelemetryDto): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Insert into history (Append-only)
      await queryRunner.manager.insert(MeterTelemetry, {
        meterId: dto.meterId,
        kwhConsumedAc: dto.kwhConsumedAc,
        voltage: dto.voltage,
        timestamp: new Date(dto.timestamp),
      });

      // 2. Upsert into latest status (Operational)
      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into(MeterStatus)
        .values({
          meterId: dto.meterId,
          kwhConsumedAc: dto.kwhConsumedAc,
          voltage: dto.voltage,
          lastReadingAt: new Date(dto.timestamp),
        })
        .orUpdate(
          ['kwh_consumed_ac', 'voltage', 'last_reading_at', 'updated_at'],
          ['meter_id'],
        )
        .execute();

      await queryRunner.commitTransaction();
      this.logger.log(`Ingested meter telemetry for ${dto.meterId}`);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Failed to ingest meter telemetry for ${dto.meterId}`, error.stack);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async ingestVehicleTelemetry(dto: VehicleTelemetryDto): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Insert into history (Append-only)
      await queryRunner.manager.insert(VehicleTelemetry, {
        vehicleId: dto.vehicleId,
        soc: dto.soc,
        kwhDeliveredDc: dto.kwhDeliveredDc,
        batteryTemp: dto.batteryTemp,
        timestamp: new Date(dto.timestamp),
      });

      // 2. Upsert into latest status (Operational)
      await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into(VehicleStatus)
        .values({
          vehicleId: dto.vehicleId,
          soc: dto.soc,
          kwhDeliveredDc: dto.kwhDeliveredDc,
          batteryTemp: dto.batteryTemp,
          lastReadingAt: new Date(dto.timestamp),
        })
        .orUpdate(
          ['soc', 'kwh_delivered_dc', 'battery_temp', 'last_reading_at', 'updated_at'],
          ['vehicle_id'],
        )
        .execute();

      await queryRunner.commitTransaction();
      this.logger.log(`Ingested vehicle telemetry for ${dto.vehicleId}`);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`Failed to ingest vehicle telemetry for ${dto.vehicleId}`, error.stack);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async ingestMeterBatch(dtos: MeterTelemetryDto[]): Promise<void> {
    // For large batches, we might want to optimize further, but for now, transactions per batch
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const dto of dtos) {
        // Same logic as above but within one transaction for the batch
        await queryRunner.manager.insert(MeterTelemetry, {
          meterId: dto.meterId,
          kwhConsumedAc: dto.kwhConsumedAc,
          voltage: dto.voltage,
          timestamp: new Date(dto.timestamp),
        });

        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into(MeterStatus)
          .values({
            meterId: dto.meterId,
            kwhConsumedAc: dto.kwhConsumedAc,
            voltage: dto.voltage,
            lastReadingAt: new Date(dto.timestamp),
          })
          .orUpdate(
            ['kwh_consumed_ac', 'voltage', 'last_reading_at', 'updated_at'],
            ['meter_id'],
          )
          .execute();
      }
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
