import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParseIntPipe implements PipeTransform<string, number> {
  transform(value: any, metadata: ArgumentMetadata): number {
    if (value === null || value === undefined || value === '') {
      throw new BadRequestException('ID é obrigatório');
    }

    const stringValue = typeof value === 'string' ? value.trim() : String(value);
    
    if (stringValue === '') {
      throw new BadRequestException('ID é obrigatório');
    }

    const val = parseInt(stringValue, 10);
    
    if (isNaN(val) || !isFinite(val) || val <= 0) {
      throw new BadRequestException(`ID deve ser um número inteiro válido. Recebido: "${value}"`);
    }
    
    return val;
  }
}
