import { validate } from 'class-validator';
import { IsMarcaValida, MarcaValidaConstraint } from './marca.validator';
import { CreateVeiculoDto } from '../dto/create-veiculo.dto';


class TestDto {
  @IsMarcaValida()
  marca: string;
}

describe('MarcaValidator', () => {
  let validator: MarcaValidaConstraint;

  beforeEach(() => {
    validator = new MarcaValidaConstraint();
  });

  describe('MarcaValidaConstraint', () => {
    it('should be defined', () => {
      expect(validator).toBeDefined();
    });

    describe('validate', () => {
      it('should return true for valid brands', () => {
        
        expect(validator.validate('Honda')).toBe(true);
        expect(validator.validate('Toyota')).toBe(true);
        expect(validator.validate('Ford')).toBe(true);
        expect(validator.validate('Volkswagen')).toBe(true);
        expect(validator.validate('Chevrolet')).toBe(true);
        expect(validator.validate('Nissan')).toBe(true);
        expect(validator.validate('Hyundai')).toBe(true);
        expect(validator.validate('Fiat')).toBe(true);
        expect(validator.validate('Renault')).toBe(true);
        expect(validator.validate('Peugeot')).toBe(true);
        expect(validator.validate('Citroën')).toBe(true);
        expect(validator.validate('BMW')).toBe(true);
        expect(validator.validate('Mercedes-Benz')).toBe(true);
        expect(validator.validate('Audi')).toBe(true);
        expect(validator.validate('Jeep')).toBe(true);
        expect(validator.validate('Mitsubishi')).toBe(true);
        expect(validator.validate('Subaru')).toBe(true);
        expect(validator.validate('Kia')).toBe(true);
        expect(validator.validate('Mazda')).toBe(true);
        expect(validator.validate('Volvo')).toBe(true);
      });

      it('should return false for invalid brands', () => {
        
        expect(validator.validate('Tesla')).toBe(false);
        expect(validator.validate('Lamborghini')).toBe(false);
        expect(validator.validate('Ferrari')).toBe(false);
        expect(validator.validate('Porsche')).toBe(false);
        expect(validator.validate('MarcaInexistente')).toBe(false);
        expect(validator.validate('InvalidBrand')).toBe(false);
      });

      it('should return false for empty or null values', () => {
        
        expect(validator.validate('')).toBe(false);
        expect(validator.validate(null as any)).toBe(false);
        expect(validator.validate(undefined as any)).toBe(false);
        expect(validator.validate('   ')).toBe(false); 
      });

      it('should be case sensitive', () => {
        
        expect(validator.validate('honda')).toBe(false); 
        expect(validator.validate('HONDA')).toBe(false); 
        expect(validator.validate('Honda')).toBe(true);  
        expect(validator.validate('HoNdA')).toBe(false); 
      });

      it('should handle special characters in brand names', () => {
        
        expect(validator.validate('Mercedes-Benz')).toBe(true);
        expect(validator.validate('Citroën')).toBe(true);
        expect(validator.validate('Mercedes Benz')).toBe(false); 
        expect(validator.validate('Citroen')).toBe(false); 
      });

      it('should handle brands with spaces correctly', () => {
        
        
        expect(validator.validate(' Honda')).toBe(true);
        expect(validator.validate('Honda ')).toBe(true);
        expect(validator.validate(' Honda ')).toBe(true);
        expect(validator.validate('Hon da')).toBe(false); 
      });

      it('should handle non-string values gracefully', () => {
        
        expect(validator.validate(123 as any)).toBe(false);
        expect(validator.validate({} as any)).toBe(false);
        expect(validator.validate([] as any)).toBe(false);
        expect(validator.validate(true as any)).toBe(false);
        expect(validator.validate(false as any)).toBe(false);
      });
    });

    describe('defaultMessage', () => {
      it('should return correct error message', () => {
        
        const args = {
          property: 'marca',
          value: 'InvalidBrand',
          targetName: 'TestDto',
          object: {},
          constraints: [],
        };

        
        const message = validator.defaultMessage(args);

        
        expect(message).toBe('Marca deve ter grafia correta e estar na lista de marcas aceitas');
      });

      it('should return consistent message regardless of input', () => {
        
        const args1 = {
          property: 'marca',
          value: 'Tesla',
          targetName: 'TestDto',
          object: {},
          constraints: [],
        };

        const args2 = {
          property: 'marca', 
          value: '',
          targetName: 'TestDto',
          object: {},
          constraints: [],
        };

        
        const message1 = validator.defaultMessage(args1);
        const message2 = validator.defaultMessage(args2);

        
        expect(message1).toBe(message2);
        expect(message1).toBe('Marca deve ter grafia correta e estar na lista de marcas aceitas');
      });
    });
  });

  describe('IsMarcaValida decorator integration', () => {
    it('should pass validation for valid brands', async () => {
      
      const testObj = new TestDto();
      testObj.marca = 'Honda';

      
      const errors = await validate(testObj);

      
      expect(errors).toHaveLength(0);
    });

    it('should fail validation for invalid brands', async () => {
      
      const testObj = new TestDto();
      testObj.marca = 'Tesla';

      
      const errors = await validate(testObj);

      
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('marca');
      expect(errors[0].constraints).toHaveProperty('isMarcaValida');
      expect(errors[0].constraints?.isMarcaValida).toContain('não é válida');
    });

    it('should fail validation for empty brands', async () => {
      
      const testObj = new TestDto();
      testObj.marca = '';

      
      const errors = await validate(testObj);

      
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints?.isMarcaValida).toContain('não é válida');
    });

    it('should work with CreateVeiculoDto', async () => {
      
      const createDto = new CreateVeiculoDto();
      createDto.veiculo = 'Civic';
      createDto.marca = 'Honda'; 
      createDto.ano = 2022;
      createDto.cor = 'Prata';

      
      const errors = await validate(createDto);

      
      
      const marcaErrors = errors.filter(error => 
        error.property === 'marca' && 
        error.constraints?.hasOwnProperty('isMarcaValida')
      );
      expect(marcaErrors).toHaveLength(0);
    });

    it('should fail validation in CreateVeiculoDto for invalid brand', async () => {
      
      const createDto = new CreateVeiculoDto();
      createDto.veiculo = 'Model S';
      createDto.marca = 'Tesla'; 
      createDto.ano = 2022;
      createDto.cor = 'Vermelho';

      
      const errors = await validate(createDto);

      
      const marcaErrors = errors.filter(error => 
        error.property === 'marca' && 
        error.constraints?.hasOwnProperty('isMarcaValida')
      );
      expect(marcaErrors).toHaveLength(1);
      expect(marcaErrors[0].constraints?.isMarcaValida).toBeDefined();
    });
  });

  describe('edge cases and security', () => {
    it('should handle very long strings', async () => {
      
      const testObj = new TestDto();
      testObj.marca = 'A'.repeat(1000);

      
      const errors = await validate(testObj);

      
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints?.isMarcaValida).toContain('não é válida');
    });

    it('should handle special characters and injection attempts', () => {
      
      expect(validator.validate('<script>alert("xss")</script>')).toBe(false);
      expect(validator.validate('DROP TABLE vehicles')).toBe(false);
      expect(validator.validate('${jndi:ldap:
      expect(validator.validate('../../../etc/passwd')).toBe(false);
      expect(validator.validate('Honda\'; DROP TABLE --')).toBe(false);
    });

    it('should handle unicode and emoji characters', () => {
      
      expect(validator.validate('Honda🚗')).toBe(false);
      expect(validator.validate('Hönda')).toBe(false);
      expect(validator.validate('Н𝗈𝗇𝖽𝖺')).toBe(false); 
    });

    it('should handle null bytes and control characters', () => {
      
      expect(validator.validate('Honda\0')).toBe(false); 
      
      expect(validator.validate('Honda\n')).toBe(true); 
      expect(validator.validate('Honda\t')).toBe(true); 
      expect(validator.validate('Honda\r')).toBe(true); 
    });
  });

  describe('performance tests', () => {
    it('should validate many brands efficiently', () => {
      
      const brands = [
        'Honda', 'Toyota', 'Ford', 'Volkswagen', 'Chevrolet',
        'Tesla', 'InvalidBrand', 'AnotherInvalid', 'Honda', 'Toyota'
      ];

      
      const start = performance.now();
      const results = brands.map(brand => validator.validate(brand));
      const end = performance.now();

      
      expect(results).toEqual([
        true, true, true, true, true,
        false, false, false, true, true
      ]);
      expect(end - start).toBeLessThan(10); 
    });

    it('should handle repeated validations consistently', () => {
      
      const brand = 'Honda';

      
      for (let i = 0; i < 100; i++) {
        expect(validator.validate(brand)).toBe(true);
      }

      for (let i = 0; i < 100; i++) {
        expect(validator.validate('InvalidBrand')).toBe(false);
      }
    });
  });

  describe('brand list completeness', () => {
    it('should include all expected Brazilian market brands', () => {
      
      const brazilianBrands = [
        'Honda', 'Toyota', 'Ford', 'Volkswagen', 'Chevrolet',
        'Fiat', 'Renault', 'Nissan', 'Hyundai', 'Peugeot'
      ];

      brazilianBrands.forEach(brand => {
        expect(validator.validate(brand)).toBe(true);
      });
    });

    it('should include premium brands', () => {
      
      const premiumBrands = ['BMW', 'Mercedes-Benz', 'Audi', 'Volvo'];

      premiumBrands.forEach(brand => {
        expect(validator.validate(brand)).toBe(true);
      });
    });

    it('should include Asian brands', () => {
      
      const asianBrands = ['Honda', 'Toyota', 'Nissan', 'Hyundai', 'Kia', 'Mazda', 'Mitsubishi', 'Subaru'];

      asianBrands.forEach(brand => {
        expect(validator.validate(brand)).toBe(true);
      });
    });

    it('should exclude brands not in the allowed list', () => {
      
      const excludedBrands = [
        'Tesla', 'Lamborghini', 'Ferrari', 'Porsche', 'Maserati',
        'Bugatti', 'McLaren', 'Koenigsegg', 'Pagani'
      ];

      excludedBrands.forEach(brand => {
        expect(validator.validate(brand)).toBe(false);
      });
    });
  });
});
