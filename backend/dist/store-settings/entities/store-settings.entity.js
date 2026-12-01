var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';
let StoreSettings = class StoreSettings {
    id;
    logoDataUrl;
    updatedAt;
};
__decorate([
    PrimaryColumn({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], StoreSettings.prototype, "id", void 0);
__decorate([
    Column({ name: 'logo_data_url', type: 'text', nullable: true }),
    __metadata("design:type", Object)
], StoreSettings.prototype, "logoDataUrl", void 0);
__decorate([
    UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }),
    __metadata("design:type", Date)
], StoreSettings.prototype, "updatedAt", void 0);
StoreSettings = __decorate([
    Entity({ name: 'store_settings' })
], StoreSettings);
export { StoreSettings };
//# sourceMappingURL=store-settings.entity.js.map