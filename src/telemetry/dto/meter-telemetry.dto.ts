import { IsString, IsNotEmpty, IsNumber, Min, IsDateString } from 'class-validator';

export class MeterTelemetryDto {
  @IsString()
  @IsNotEmpty()
  meterId: string;

  @IsNumber()
  @Min(0)
  kwhConsumedAc: number;

  @IsNumber()
  @Min(0.01) // Voltage must be positive
  voltage: number;

  @IsDateString()
  timestamp: string;
}
