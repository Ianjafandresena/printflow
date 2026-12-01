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
import {
  CreateStockCountDto,
  CreateStockEntryDto,
  CreateStockExitDto,
  CreateStockLocationDto,
  CreateStockTransferDto,
  ReverseStockExitDto,
  UpdateStockCountDto,
} from './dto/stock-operation.dto.js';
import { StockService } from './stock.service.js';

interface StockRequest extends AuthenticatedRequest {
  company?: CompanyRequestContext;
}

@Controller('stock')
@UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard)
export class StockController {
  constructor(private readonly stock: StockService) {}

  @Get('locations')
  @RequirePermissions(PermissionCode.stockStateRead)
  locations(@Req() request: StockRequest) {
    return this.stock.findLocations(request.user, request.company);
  }

  @Post('locations')
  @RequirePermissions(PermissionCode.stockLocationsManage)
  createLocation(
    @Body() input: CreateStockLocationDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.createLocation(input, request.user, request.company);
  }

  @Get('dashboard')
  @RequirePermissions(PermissionCode.stockDashboardRead)
  dashboard(
    @Query() query: { from?: string; to?: string; locationId?: string },
    @Req() request: StockRequest,
  ) {
    return this.stock.getDashboard(query, request.user, request.company);
  }

  @Get('state')
  @RequirePermissions(PermissionCode.stockStateRead)
  state(
    @Query()
    query: {
      page?: string;
      pageSize?: string;
      locationId?: string;
      search?: string;
      category?: string;
      status?: 'available' | 'low' | 'out' | 'alerts';
      sort?: string;
      direction?: string;
    },
    @Req() request: StockRequest,
  ) {
    return this.stock.getState(query, request.user, request.company);
  }

  @Get('alerts')
  @RequirePermissions(PermissionCode.stockAlertsRead)
  alerts(
    @Query() query: { page?: string; pageSize?: string; locationId?: string; search?: string },
    @Req() request: StockRequest,
  ) {
    return this.stock.getAlerts(query, request.user, request.company);
  }

  @Get('movements')
  @RequirePermissions(PermissionCode.stockMovementsRead)
  movements(
    @Query()
    query: {
      page?: string;
      pageSize?: string;
      from?: string;
      to?: string;
      productId?: string;
      type?: string;
      locationId?: string;
      userId?: string;
      origin?: string;
      search?: string;
    },
    @Req() request: StockRequest,
  ) {
    return this.stock.getMovements(query, request.user, request.company);
  }

  @Get('movement-users')
  @RequirePermissions(PermissionCode.stockMovementsRead)
  movementUsers(@Req() request: StockRequest) {
    return this.stock.getMovementUsers(request.user, request.company);
  }

  @Get('movements/:id')
  @RequirePermissions(PermissionCode.stockMovementsRead)
  movement(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.getMovement(id, request.user, request.company);
  }

  @Get('products/:productId')
  @RequirePermissions(PermissionCode.stockStateRead)
  productStock(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.getProductStock(productId, request.user, request.company);
  }

  @Post('entries')
  @RequirePermissions(PermissionCode.stockEntriesCreate)
  entry(
    @Body() input: CreateStockEntryDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.createEntry(input, request.user, request.company);
  }

  @Post('exits')
  @RequirePermissions(PermissionCode.stockExitsCreate)
  exit(
    @Body() input: CreateStockExitDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.createExit(input, request.user, request.company);
  }

  @Get('exits')
  @RequirePermissions(PermissionCode.stockExitsCreate)
  exitDrafts(
    @Query() query: { page?: string; pageSize?: string },
    @Req() request: StockRequest,
  ) {
    return this.stock.getExitDrafts(query, request.user, request.company);
  }

  @Patch('exits/:id')
  @RequirePermissions(PermissionCode.stockExitsCreate)
  updateExitDraft(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CreateStockExitDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.updateExitDraft(id, input, request.user, request.company);
  }

  @Post('exits/:id/validate')
  @RequirePermissions(PermissionCode.stockExitsCreate)
  validateExit(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.validateExit(id, request.user, request.company);
  }

  @Post('exits/:id/cancel')
  @RequirePermissions(PermissionCode.stockExitsCreate)
  cancelExit(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.cancelExit(id, request.user, request.company);
  }

  @Post('exits/:id/reverse')
  @RequirePermissions(PermissionCode.stockExitsCreate)
  reverseExit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: ReverseStockExitDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.reverseExit(id, input, request.user, request.company);
  }

  @Get('supplier-return-sources')
  @RequirePermissions(PermissionCode.stockExitsCreate)
  supplierReturnSources(
    @Query('supplierId', ParseUUIDPipe) supplierId: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.getSupplierReturnSources(supplierId, request.user, request.company);
  }

  @Get('transfers')
  @RequirePermissions(PermissionCode.stockTransfersManage)
  transfers(
    @Query() query: { page?: string; pageSize?: string },
    @Req() request: StockRequest,
  ) {
    return this.stock.getTransfers(query, request.user, request.company);
  }

  @Post('transfers')
  @RequirePermissions(PermissionCode.stockTransfersManage)
  transfer(
    @Body() input: CreateStockTransferDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.createTransfer(input, request.user, request.company);
  }

  @Get('transfers/:id')
  @RequirePermissions(PermissionCode.stockTransfersManage)
  transferDetails(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.getTransfersPage(id, request.user, request.company);
  }

  @Get('counts')
  @RequirePermissions(PermissionCode.stockInventoriesManage)
  counts(
    @Query() query: { page?: string; pageSize?: string },
    @Req() request: StockRequest,
  ) {
    return this.stock.getCounts(query, request.user, request.company);
  }

  @Post('counts')
  @RequirePermissions(PermissionCode.stockInventoriesManage)
  createCount(
    @Body() input: CreateStockCountDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.createCount(input, request.user, request.company);
  }

  @Get('counts/:id')
  @RequirePermissions(PermissionCode.stockInventoriesManage)
  count(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.getCount(id, request.user, request.company);
  }

  @Patch('counts/:id/items')
  @RequirePermissions(PermissionCode.stockInventoriesManage)
  updateCount(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: UpdateStockCountDto,
    @Req() request: StockRequest,
  ) {
    return this.stock.updateCount(id, input.items, request.user, request.company);
  }

  @Post('counts/:id/validate')
  @RequirePermissions(PermissionCode.stockInventoriesManage)
  validateCount(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.validateCount(id, request.user, request.company);
  }

  @Post('counts/:id/cancel')
  @RequirePermissions(PermissionCode.stockInventoriesManage)
  cancelCount(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: StockRequest,
  ) {
    return this.stock.cancelCount(id, request.user, request.company);
  }
}
