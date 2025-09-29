import { Injectable } from '@nestjs/common';
import { Like } from 'typeorm';
import { IFilterService, VehicleFilters, QueryFilters } from '../interfaces/filter.interface';

@Injectable()
export class FilterService implements IFilterService {

  buildWhereCondition(filters: VehicleFilters): any {
    const whereCondition: any = {};

    if (filters.marca) {
      whereCondition.marca = this.createLikeCondition(filters.marca);
    }

    if (filters.ano) {
      whereCondition.ano = this.createExactCondition(filters.ano);
    }

    if (filters.cor) {
      whereCondition.cor = this.createLikeCondition(filters.cor);
    }

    return whereCondition;
  }

  parseQueryFilters(queryFilters: QueryFilters): VehicleFilters {
    return VehicleFilters.create(
      queryFilters.marca,
      this.parseYear(queryFilters.ano),
      queryFilters.cor,
    );
  }

  private createLikeCondition(value: string) {
    return Like(`%${value}%`);
  }

  private createExactCondition<T>(value: T): T {
    return value;
  }

  private parseYear(yearString?: string): number | undefined {
    if (!yearString) return undefined;
    
    const year = parseInt(yearString, 10);
    return this.isValidYear(year) ? year : undefined;
  }

  private isValidYear(year: number): boolean {
    const currentYear = new Date().getFullYear();
    return year >= 1900 && year <= currentYear + 10;
  }
}
