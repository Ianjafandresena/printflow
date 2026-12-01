var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Transform } from 'class-transformer';
import { IsEmail, IsEnum, IsOptional, IsString, MaxLength, MinLength, } from 'class-validator';
import { MembershipRole } from '../company.enums.js';
export class CreateCompanyMemberDto {
    firstName;
    lastName;
    email;
    password;
    role;
}
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MinLength(1),
    MaxLength(80),
    __metadata("design:type", String)
], CreateCompanyMemberDto.prototype, "firstName", void 0);
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)),
    IsString(),
    MinLength(1),
    MaxLength(80),
    __metadata("design:type", String)
], CreateCompanyMemberDto.prototype, "lastName", void 0);
__decorate([
    Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value),
    IsEmail(),
    MaxLength(254),
    __metadata("design:type", String)
], CreateCompanyMemberDto.prototype, "email", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MinLength(10),
    MaxLength(72),
    __metadata("design:type", String)
], CreateCompanyMemberDto.prototype, "password", void 0);
__decorate([
    IsEnum(MembershipRole),
    __metadata("design:type", String)
], CreateCompanyMemberDto.prototype, "role", void 0);
//# sourceMappingURL=create-company-member.dto.js.map