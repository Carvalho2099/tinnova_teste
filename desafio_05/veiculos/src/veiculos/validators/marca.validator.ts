import { registerDecorator, ValidationOptions, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

const MARCAS_VALIDAS = [
  'Honda',
  'Ford', 
  'Toyota',
  'Volkswagen',
  'Chevrolet',
  'Nissan',
  'Hyundai',
  'Fiat',
  'Renault',
  'Peugeot',
  'Citroën',
  'BMW',
  'Mercedes-Benz',
  'Audi',
  'Jeep',
  'Mitsubishi',
  'Subaru',
  'Kia',
  'Mazda',
  'Volvo'
];

const CORRECOES_MARCA: Record<string, string> = {
  'volks': 'Volkswagen',
  'vw': 'Volkswagen', 
  'volkswagon': 'Volkswagen',
  'honda': 'Honda',
  'ford': 'Ford',
  'toyota': 'Toyota',
  'chevrolet': 'Chevrolet',
  'chevy': 'Chevrolet',
  'gm': 'Chevrolet',
  'general motors': 'Chevrolet',
  'nissan': 'Nissan',
  'hyundai': 'Hyundai',
  'fiat': 'Fiat',
  'renault': 'Renault',
  'peugeot': 'Peugeot',
  'citroen': 'Citroën',
  'bmw': 'BMW',
  'mercedes': 'Mercedes-Benz',
  'mercedes benz': 'Mercedes-Benz',
  'audi': 'Audi',
  'jeep': 'Jeep',
  'mitsubishi': 'Mitsubishi',
  'subaru': 'Subaru',
  'kia': 'Kia',
  'mazda': 'Mazda',
  'volvo': 'Volvo'
};

@ValidatorConstraint({ name: 'IsMarcaValida' })
export class MarcaValidaConstraint implements ValidatorConstraintInterface {
  validate(value: any): boolean {
    if (typeof value !== 'string' || !value.trim()) {
      return false;
    }

    return MARCAS_VALIDAS.includes(value.trim());
  }

  defaultMessage(args: ValidationArguments): string {
    return 'Marca deve ter grafia correta e estar na lista de marcas aceitas';
  }
}

export function IsMarcaValida(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isMarcaValida',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'string') {
            return false;
          }

          const marcaLowerCase = value.toLowerCase().trim();
          
          if (MARCAS_VALIDAS.includes(value)) {
            return true;
          }

          return CORRECOES_MARCA.hasOwnProperty(marcaLowerCase);
        },
        defaultMessage(args: ValidationArguments) {
          const value = args.value;
          const marcaLowerCase = value?.toLowerCase().trim();
          
          if (CORRECOES_MARCA.hasOwnProperty(marcaLowerCase)) {
            const marcaCorreta = CORRECOES_MARCA[marcaLowerCase];
            return `A marca "${value}" deve ser escrita como "${marcaCorreta}"`;
          }
          
          return `Marca "${value}" não é válida. Marcas aceitas: ${MARCAS_VALIDAS.join(', ')}`;
        },
      },
    });
  };
}

export { MARCAS_VALIDAS, CORRECOES_MARCA };
