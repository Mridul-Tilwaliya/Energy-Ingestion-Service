import { Entity, Column, PrimaryColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { MeterVehicleAssignment } from './assignment.entity';

@Entity('vehicles')
export class Vehicle {
  @PrimaryColumn()
  id: string;

  @Column({ nullable: true })
  name: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => MeterVehicleAssignment, (assignment) => assignment.vehicle)
  assignments: MeterVehicleAssignment[];
}
