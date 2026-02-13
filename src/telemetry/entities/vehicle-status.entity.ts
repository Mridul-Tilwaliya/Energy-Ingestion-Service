import { Entity, Column, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('vehicle_status')
export class VehicleStatus {
  @PrimaryColumn({ name: 'vehicle_id' })
  vehicleId: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  soc: number;

  @Column({ name: 'kwh_delivered_dc', type: 'decimal', precision: 18, scale: 4 })
  kwhDeliveredDc: number;

  @Column({ name: 'battery_temp', type: 'decimal', precision: 5, scale: 2 })
  batteryTemp: number;

  @Column({ name: 'last_reading_at', type: 'timestamp with time zone' })
  lastReadingAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
