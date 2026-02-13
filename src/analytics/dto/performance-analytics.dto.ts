export class PerformanceAnalyticsDto {
  vehicleId: string;
  meterId: string;
  totalKwhConsumedAc: number;
  totalKwhDeliveredDc: number;
  efficiencyRatio: number;
  averageBatteryTemp: number;
  dataPointsCount: {
    meter: number;
    vehicle: number;
  };
  timeWindow: {
    start: string;
    end: string;
  };
}
