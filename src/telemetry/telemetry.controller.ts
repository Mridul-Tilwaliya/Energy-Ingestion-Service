import { Controller, Post, Body, HttpCode, HttpStatus, UsePipes, ValidationPipe } from '@nestjs/common';
import { TelemetryService } from './telemetry.service';
import { MeterTelemetryDto } from './dto/meter-telemetry.dto';
import { VehicleTelemetryDto } from './dto/vehicle-telemetry.dto';

@Controller('v1/telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post('meter')
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async ingestMeter(@Body() dto: MeterTelemetryDto) {
    await this.telemetryService.ingestMeterTelemetry(dto);
    return { status: 'accepted', message: 'Meter telemetry ingestion started' };
  }

  @Post('vehicle')
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async ingestVehicle(@Body() dto: VehicleTelemetryDto) {
    await this.telemetryService.ingestVehicleTelemetry(dto);
    return { status: 'accepted', message: 'Vehicle telemetry ingestion started' };
  }

  @Post('meter/batch')
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ValidationPipe({ transform: true }))
  async ingestMeterBatch(@Body() dtos: MeterTelemetryDto[]) {
    await this.telemetryService.ingestMeterBatch(dtos);
    return { status: 'accepted', message: 'Batch meter telemetry ingestion started' };
  }
}
