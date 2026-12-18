export interface SensorData {
  temperature: number;
  humidity: number;
  air_quality_ppm: number;
  updated_at: string;
}

export interface SensorResponse {
  data: SensorData;
}

export type Level = "good" | "warn" | "bad";
