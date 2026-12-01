var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { StoreSettings } from './entities/store-settings.entity.js';
import { StoreSettingsController } from './store-settings.controller.js';
import { StoreSettingsService } from './store-settings.service.js';
let StoreSettingsModule = class StoreSettingsModule {
};
StoreSettingsModule = __decorate([
    Module({
        imports: [TypeOrmModule.forFeature([StoreSettings]), AuthModule],
        controllers: [StoreSettingsController],
        providers: [StoreSettingsService],
    })
], StoreSettingsModule);
export { StoreSettingsModule };
//# sourceMappingURL=store-settings.module.js.map