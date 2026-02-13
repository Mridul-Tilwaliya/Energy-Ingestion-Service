import { Entity, Column, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('meter_status')
export class MeterStatus {
  @PrimaryColumn({ name: 'meter_id' })
  meterId: string;

  @Column({ name: 'kwh_consumed_ac', type: 'decimal', precision: 18, scale: 4 })
  kwhConsumedAc: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  voltage: number;

  @Column({ name: 'last_reading_at', type: 'timestamp with time zone' })
  lastReadingAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
