var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { CompanyOrLegacyAuthGuard } from '../companies/company-or-legacy-auth.guard.js';
import { PermissionsGuard } from '../rbac/permissions.guard.js';
import { GlobalSearchService } from './global-search.service.js';
let GlobalSearchController = class GlobalSearchController {
    searchService;
    constructor(searchService) {
        this.searchService = searchService;
    }
    search(query, request) {
        return this.searchService.search(query, request.user, request.company);
    }
};
__decorate([
    Get(),
    __param(0, Query('q')),
    __param(1, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], GlobalSearchController.prototype, "search", null);
GlobalSearchController = __decorate([
    Controller('search'),
    UseGuards(CompanyOrLegacyAuthGuard, PermissionsGuard),
    __metadata("design:paramtypes", [GlobalSearchService])
], GlobalSearchController);
export { GlobalSearchController };
//# sourceMappingURL=global-search.controller.js.map