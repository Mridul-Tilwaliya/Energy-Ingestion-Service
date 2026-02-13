import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelemetryController } from './telemetry.controller';
import { TelemetryService } from './telemetry.service';
import { MeterStatus } from './entities/meter-status.entity';
import { VehicleStatus } from './entities/vehicle-status.entity';
import { MeterTelemetry } from './entities/meter-telemetry.entity';
import { VehicleTelemetry } from './entities/vehicle-telemetry.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MeterStatus,
      VehicleStatus,
      MeterTelemetry,
      VehicleTelemetry,
    ]),
  ],
  controllers: [TelemetryController],
  providers: [TelemetryService],
  exports: [TelemetryService, TypeOrmModule],
})
export class TelemetryModule {}
