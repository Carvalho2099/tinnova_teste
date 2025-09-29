import { Veiculo } from '../entities/veiculo.entity';

export interface IStatisticsService {
  calculateVehicleStatistics(veiculos: Veiculo[]): VehicleStatistics;
  getRecentRegistrations(veiculos: Veiculo[], days: number): RecentRegistration[];
}

export interface VehicleStatistics {
  total: number;
  naoVendidos: number;
  distribuicaoPorDecada: Record<string, number>;
  distribuicaoPorFabricante: Record<string, number>;
}

export interface RecentRegistration {
  id: number;
  veiculo: string;
  marca: string;
  created: Date;
}
