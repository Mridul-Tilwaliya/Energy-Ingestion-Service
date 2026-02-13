import { Entity, Column, PrimaryColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { MeterVehicleAssignment } from './assignment.entity';

@Entity('meters')
export class Meter {
  @PrimaryColumn()
  id: string;

  @Column({ nullable: true })
  name: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => MeterVehicleAssignment, (assignment) => assignment.meter)
  assignments: MeterVehicleAssignment[];
}
