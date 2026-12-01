import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';

export class OpenCashSessionDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9999999999999)
  openingBalance!: number;
}
