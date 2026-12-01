import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';

export class CloseCashSessionDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9999999999999)
  countedBalance!: number;
}
