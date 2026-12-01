import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import type { CompanyRequestContext } from '../companies/company-auth.guard.js';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { RequirePermissions } from '../rbac/require-permissions.decorator.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { PermissionCode } from '../rbac/permission-codes.js';
import { hasPermission } from '../rbac/legacy-permissions.js';
import { CreatePrintingRateDto } from './dto/create-printing-rate.dto.js';
import { UpdatePrintingRateDto } from './dto/update-printing-rate.dto.js';
import { PrintingRate } from './entities/printing-rate.entity.js';
import { PrintingRatesService } from './printing-rates.service.js';

interface CompanyAwareRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('printing-rates')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class PrintingRatesController {
  constructor(private readonly rates: PrintingRatesService) {}

  @Get()
  @RequirePermissions(PermissionCode.printingRatesRead)
  findAll(
    @Query('includeInactive') includeInactive: string | undefined,
    @Req() request: CompanyAwareRequest,
  ): Promise<PrintingRate[]> {
    return this.rates.findAll(
      hasPermission(
        request.user.role,
        request.company,
        PermissionCode.printingRatesReadInactive,
      ) && includeInactive === 'true',
      request.company,
    );
  }

  @Post()
  @RequirePermissions(PermissionCode.printingRatesManage)
  create(
    @Body() input: CreatePrintingRateDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<PrintingRate> {
    return this.rates.create(input, request.company);
  }

  @Patch(':id')
  @RequirePermissions(PermissionCode.printingRatesManage)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePrintingRateDto,
    @Req() request: CompanyAwareRequest,
  ): Promise<PrintingRate> {
    return this.rates.update(id, input, request.company);
  }
}
