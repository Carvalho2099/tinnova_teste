import { Injectable } from '@nestjs/common';
import { Veiculo } from '../entities/veiculo.entity';
import { IStatisticsService, VehicleStatistics, RecentRegistration } from '../interfaces/statistics.interface';

@Injectable()
export class StatisticsService implements IStatisticsService {
  
  calculateVehicleStatistics(veiculos: Veiculo[]): VehicleStatistics {
    return {
      total: veiculos.length,
      naoVendidos: this.countUnsoldVehicles(veiculos),
      distribuicaoPorDecada: this.calculateDecadeDistribution(veiculos),
      distribuicaoPorFabricante: this.calculateBrandDistribution(veiculos),
    };
  }

  getRecentRegistrations(veiculos: Veiculo[], days: number = 7): RecentRegistration[] {
    const cutoffDate = this.calculateCutoffDate(days);
    
    return veiculos
      .filter(veiculo => new Date(veiculo.created) >= cutoffDate)
      .map(veiculo => ({
        id: veiculo.id,
        veiculo: veiculo.veiculo,
        marca: veiculo.marca,
        created: veiculo.created
      }));
  }

  private countUnsoldVehicles(veiculos: Veiculo[]): number {
    return veiculos.filter(v => !v.vendido).length;
  }

  private calculateDecadeDistribution(veiculos: Veiculo[]): Record<string, number> {
    return veiculos.reduce((acc, veiculo) => {
      const decade = this.getDecadeFromYear(veiculo.ano);
      const decadeKey = `${decade}`;
      acc[decadeKey] = (acc[decadeKey] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private calculateBrandDistribution(veiculos: Veiculo[]): Record<string, number> {
    return veiculos.reduce((acc, veiculo) => {
      const marca = veiculo.marca;
      acc[marca] = (acc[marca] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private getDecadeFromYear(year: number): number {
    return Math.floor(year / 10) * 10;
  }

  private calculateCutoffDate(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  }
}
