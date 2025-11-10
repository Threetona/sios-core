import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParseCuidPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    // CUID pattern: selalu dimulai dengan 'c', panjang 25 karakter
    if (!value || !value.startsWith('c') || value.length !== 25) {
      throw new BadRequestException('Validation failed (cuid is expected)');
    }
    return value;
  }
}
