import { Entity, PrimaryColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Meter } from './meter.entity';
import { Vehicle } from './vehicle.entity';

@Entity('meter_vehicle_assignments')
export class MeterVehicleAssignment {
  @PrimaryColumn({ name: 'meter_id' })
  meterId: string;

  @PrimaryColumn({ name: 'vehicle_id' })
  vehicleId: string;

  @ManyToOne(() => Meter)
  @JoinColumn({ name: 'meter_id' })
  meter: Meter;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt: Date;
}
