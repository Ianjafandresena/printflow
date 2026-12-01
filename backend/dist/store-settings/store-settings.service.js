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
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { validateImageDataUrl } from '../common/utils/image-data-url.js';
import { StoreSettings } from './entities/store-settings.entity.js';
const SETTINGS_ID = 'store';
const MAX_LOGO_BYTES = 1024 * 1024;
let StoreSettingsService = class StoreSettingsService {
    settings;
    constructor(settings) {
        this.settings = settings;
    }
    async getLogo() {
        const settings = await this.settings.findOneBy({ id: SETTINGS_ID });
        return { logoDataUrl: settings?.logoDataUrl ?? null };
    }
    async updateLogo(input) {
        validateImageDataUrl(input.logoDataUrl, MAX_LOGO_BYTES, 'Le logo doit être une image PNG, JPEG ou WebP valide de 1 Mo maximum.');
        await this.settings.upsert({ id: SETTINGS_ID, logoDataUrl: input.logoDataUrl }, ['id']);
        return { logoDataUrl: input.logoDataUrl };
    }
    async removeLogo() {
        await this.settings.delete({ id: SETTINGS_ID });
        return { logoDataUrl: null };
    }
};
StoreSettingsService = __decorate([
    Injectable(),
    __param(0, InjectRepository(StoreSettings)),
    __metadata("design:paramtypes", [Repository])
], StoreSettingsService);
export { StoreSettingsService };
//# sourceMappingURL=store-settings.service.js.map