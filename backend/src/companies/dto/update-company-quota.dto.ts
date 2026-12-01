import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class UpdateCompanyQuotaDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100000)
  memberLimit!: number;
}
