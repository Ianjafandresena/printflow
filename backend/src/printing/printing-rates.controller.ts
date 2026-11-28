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
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../users/user-role.enum.js';
import { CreatePrintingRateDto } from './dto/create-printing-rate.dto.js';
import { UpdatePrintingRateDto } from './dto/update-printing-rate.dto.js';
import { PrintingRate } from './entities/printing-rate.entity.js';
import { PrintingRatesService } from './printing-rates.service.js';

@Controller('printing-rates')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PrintingRatesController {
  constructor(private readonly rates: PrintingRatesService) {}

  @Get()
  findAll(
    @Query('includeInactive') includeInactive: string | undefined,
    @Req() request: AuthenticatedRequest,
  ): Promise<PrintingRate[]> {
    return this.rates.findAll(
      request.user.role === UserRole.ADMIN && includeInactive === 'true',
    );
  }

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() input: CreatePrintingRateDto): Promise<PrintingRate> {
    return this.rates.create(input);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdatePrintingRateDto,
  ): Promise<PrintingRate> {
    return this.rates.update(id, input);
  }
}
