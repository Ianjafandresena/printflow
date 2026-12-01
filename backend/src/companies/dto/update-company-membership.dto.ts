import { IsEnum, IsOptional } from 'class-validator';
import { MembershipRole, MembershipStatus } from '../company.enums.js';

export class UpdateCompanyMembershipDto {
  @IsOptional()
  @IsEnum(MembershipRole)
  role?: MembershipRole;

  @IsOptional()
  @IsEnum(MembershipStatus)
  status?: MembershipStatus;
}
