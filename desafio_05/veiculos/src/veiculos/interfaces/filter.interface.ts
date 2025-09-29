export interface IFilterService {
  buildWhereCondition(filters: VehicleFilters): any;
  parseQueryFilters(queryFilters: QueryFilters): VehicleFilters;
}

export class VehicleFilters {
  constructor(
    public readonly marca?: string,
    public readonly ano?: number,
    public readonly cor?: string,
  ) {}

  static empty(): VehicleFilters {
    return new VehicleFilters();
  }

  static create(marca?: string, ano?: number, cor?: string): VehicleFilters {
    return new VehicleFilters(
      marca?.trim() || undefined,
      ano && ano > 0 ? ano : undefined,
      cor?.trim() || undefined,
    );
  }

  hasFilters(): boolean {
    return !!(this.marca || this.ano || this.cor);
  }
}

export interface QueryFilters {
  marca?: string;
  ano?: string;
  cor?: string;
}
