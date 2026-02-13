import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Meter } from './entities/meter.entity';
import { Vehicle } from './entities/vehicle.entity';
import { MeterVehicleAssignment } from './entities/assignment.entity';

@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);

  constructor(
    @InjectRepository(Meter)
    private meterRepo: Repository<Meter>,
    @InjectRepository(Vehicle)
    private vehicleRepo: Repository<Vehicle>,
    @InjectRepository(MeterVehicleAssignment)
    private assignmentRepo: Repository<MeterVehicleAssignment>,
  ) {}

  async createMeter(id: string, name?: string): Promise<Meter> {
    const meter = this.meterRepo.create({ id, name });
    return await this.meterRepo.save(meter);
  }

  async createVehicle(id: string, name?: string): Promise<Vehicle> {
    const vehicle = this.vehicleRepo.create({ id, name });
    return await this.vehicleRepo.save(vehicle);
  }

  async assignMeterToVehicle(meterId: string, vehicleId: string): Promise<MeterVehicleAssignment> {
    const assignment = this.assignmentRepo.create({ meterId, vehicleId });
    return await this.assignmentRepo.save(assignment);
  }

  async getAllAssignments(): Promise<MeterVehicleAssignment[]> {
    return await this.assignmentRepo.find();
  }

  async clearAll(): Promise<void> {
    // Dangerous, use for seeding/dev only
    await this.assignmentRepo.delete({});
    await this.meterRepo.delete({});
    await this.vehicleRepo.delete({});
  }
}
