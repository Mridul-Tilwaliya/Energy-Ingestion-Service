import { Controller, Post, Body, Query } from '@nestjs/common';
import { SeederService } from './seeder.service';

@Controller('v1/seeder')
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Post('master')
  async seedMaster(@Query('count') count: string) {
    const deviceCount = count ? parseInt(count) : 100;
    await this.seederService.seedMasterData(deviceCount);
    return { status: 'success', message: `Seeded ${deviceCount} devices` };
  }

  @Post('historical')
  async seedHistorical(
    @Query('devices') devices: string,
    @Query('hours') hours: string,
  ) {
    const deviceCount = devices ? parseInt(devices) : 10;
    const hoursCount = hours ? parseInt(hours) : 24;
    await this.seederService.seedHistoricalData(deviceCount, hoursCount);
    return { status: 'success', message: `Seeded historical data for ${deviceCount} devices` };
  }

  @Post('live-simulate')
  async simulateLive(
    @Query('devices') devices: string,
    @Query('duration') duration: string,
  ) {
    const deviceCount = devices ? parseInt(devices) : 5;
    const durationMinutes = duration ? parseInt(duration) : 5;
    
    // We don't await this as it runs in the background
    this.seederService.simulateLiveStream(deviceCount, durationMinutes);
    
    return { 
      status: 'success', 
      message: `Started live simulation for ${deviceCount} devices for ${durationMinutes} minutes` 
    };
  }
}
