import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevicesController } from './devices.controller';
import { DevicesService } from './devices.service';
import { Meter } from './entities/meter.entity';
import { Vehicle } from './entities/vehicle.entity';
import { MeterVehicleAssignment } from './entities/assignment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Meter, Vehicle, MeterVehicleAssignment])],
  controllers: [DevicesController],
  providers: [DevicesService],
  exports: [DevicesService, TypeOrmModule],
})
export class DevicesModule {}
