import { plainToInstance } from 'class-transformer';
import { IsNotEmpty, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsNotEmpty()
  DATABASE_URL: string;

  // HAPUS ini karena kita sudah pakai multiple keys:
  // @IsNotEmpty()
  // API_KEY: string;

  // Tambahkan validation untuk salah satu API key yang required
  @IsNotEmpty()
  API_KEY_WEB_APP: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig;
}
