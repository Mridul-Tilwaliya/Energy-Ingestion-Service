import { Entity, Column, PrimaryColumn, CreateDateColumn } from 'typeorm';

@Entity('meter_telemetry')
export class MeterTelemetry {
  @PrimaryColumn({ type: 'bigint' })
  id: number;

  @Column({ name: 'meter_id' })
  meterId: string;

  @Column({ name: 'kwh_consumed_ac', type: 'decimal', precision: 18, scale: 4 })
  kwhConsumedAc: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  voltage: number;

  @PrimaryColumn({ type: 'timestamp with time zone' })
  timestamp: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
