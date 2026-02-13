import { Module } from '@nestjs/common';
import { SeederController } from './seeder.controller';
import { SeederService } from './seeder.service';
import { DevicesModule } from '../devices/devices.module';
import { TelemetryModule } from '../telemetry/telemetry.module';

@Module({
  imports: [DevicesModule, TelemetryModule],
  controllers: [SeederController],
  providers: [SeederService]
})
export class SeederModule {}
