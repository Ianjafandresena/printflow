import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { AuthSession, AuthenticatedUser } from './auth.types.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/user-role.enum.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { PasswordResetMailerService } from './password-reset-mailer.service.js';
import { CompanyStatus, MembershipRole, MembershipStatus } from '../companies/company.enums.js';
import { Company } from '../companies/entities/company.entity.js';
import { CompanyMembership } from '../companies/entities/company-membership.entity.js';
import { Role } from '../rbac/entities/role.entity.js';
import { RoleScope } from '../rbac/role-scope.enum.js';

const BCRYPT_ROUNDS = 12;

interface JwtPayload {
  sub?: string;
  ver?: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly passwordResetMailer: PasswordResetMailerService,
    private readonly dataSource: DataSource,
  ) {}

  async register(input: RegisterDto): Promise<{ message: string }> {
    if (input.password !== input.passwordConfirmation) {
      throw new BadRequestException('Les deux mots de passe ne correspondent pas.');
    }
    if (!input.termsAccepted) {
      throw new BadRequestException('Vous devez accepter les conditions d’utilisation.');
    }
    if (Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new BadRequestException(
        'Le mot de passe ne peut pas dépasser 72 octets.',
      );
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

    try {
      await this.dataSource.transaction(async (manager) => {
        const ownerRole = await manager.getRepository(Role).findOneBy({
          code: 'OWNER',
          scope: RoleScope.COMPANY,
        });
        if (!ownerRole) {
          throw new Error('The required COMPANY OWNER role is not seeded.');
        }
        const user = await manager.getRepository(User).save(
          manager.getRepository(User).create({
            email: input.email,
            firstName: input.firstName,
            lastName: input.lastName,
            passwordHash,
            role: UserRole.EMPLOYEE,
            isActive: true,
            isApproved: true,
            requiresCompanyContext: true,
            termsAcceptedAt: new Date(),
          }),
        );
        const company = await manager.getRepository(Company).save(
          manager.getRepository(Company).create({
            name: input.companyName,
            status: CompanyStatus.ACTIVE,
            memberLimit: 2,
          }),
        );
        await manager.getRepository(CompanyMembership).save(
          manager.getRepository(CompanyMembership).create({
            companyId: company.id,
            userId: user.id,
            role: MembershipRole.OWNER,
            roleId: ownerRole.id,
            roleScope: RoleScope.COMPANY,
            status: MembershipStatus.ACTIVE,
          }),
        );
      });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException('Cette adresse e-mail est déjà utilisée.');
      }
      throw error;
    }

    return {
      message: 'Compte et entreprise créés. Vous pouvez vous connecter.',
    };
  }

  async login(input: LoginDto): Promise<AuthSession> {
    if (Buffer.byteLength(input.password, 'utf8') > 72) {
      throw new UnauthorizedException(
        'Adresse e-mail ou mot de passe invalide.',
      );
    }

    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: input.email })
      .getOne();

    if (
      !user ||
      !user.isActive ||
      !user.isApproved ||
      !(await bcrypt.compare(input.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Adresse e-mail ou mot de passe invalide.');
    }

    return this.createSession(user);
  }

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (!this.passwordResetMailer.isConfigured) {
      throw new ServiceUnavailableException(
        'Le service de récupération par e-mail n’est pas configuré.',
      );
    }

    const user = await this.users.findOneBy({
      email,
      isActive: true,
      isApproved: true,
    });
    const message =
      'Si un compte actif correspond à cette adresse, un e-mail de réinitialisation sera traité. En cas de non-réception, contactez l’administrateur.';
    if (!user) return { message };

    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    await this.users.update(user.id, {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });

    try {
      await this.passwordResetMailer.sendResetLink(email, token);
    } catch {
      await this.users.update(
        { id: user.id, passwordResetTokenHash: tokenHash },
        { passwordResetTokenHash: null, passwordResetExpiresAt: null },
      );
      this.logger.error('Password reset email delivery failed; token revoked.');
    }

    return { message };
  }

  async resetPassword(
    input: ResetPasswordDto,
  ): Promise<{ success: true }> {
    if (Buffer.byteLength(input.newPassword, 'utf8') > 72) {
      throw new BadRequestException(
        'Le mot de passe ne peut pas dépasser 72 octets.',
      );
    }

    const tokenHash = createHash('sha256').update(input.token).digest('hex');
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordResetTokenHash')
      .where('user.passwordResetTokenHash = :tokenHash', { tokenHash })
      .andWhere('user.passwordResetExpiresAt > :now', { now: new Date() })
      .getOne();
    if (!user) {
      throw new BadRequestException(
        'Ce lien de réinitialisation est invalide ou expiré.',
      );
    }

    const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
    const result = await this.users
      .createQueryBuilder()
      .update(User)
      .set({
        passwordHash,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        authVersion: user.authVersion + 1,
      })
      .where(
        '"id" = :userId AND "password_reset_token_hash" = :tokenHash AND "password_reset_expires_at" > NOW()',
        { userId: user.id, tokenHash },
      )
      .execute();
    if (result.affected !== 1) {
      throw new BadRequestException(
        'Ce lien de réinitialisation est invalide ou expiré.',
      );
    }

    return { success: true };
  }

  async getProfile(
    userId: string,
    expectedAuthVersion?: number,
  ): Promise<AuthenticatedUser> {
    const user = await this.users.findOneBy({
      id: userId,
      isActive: true,
      isApproved: true,
    });
    if (!user) {
      throw new UnauthorizedException('Compte introuvable ou désactivé.');
    }
    if (
      expectedAuthVersion !== undefined &&
      user.authVersion !== expectedAuthVersion
    ) {
      throw new UnauthorizedException('La session a été révoquée.');
    }
    return this.toAuthenticatedUser(user);
  }

  async logout(accessToken?: string): Promise<void> {
    if (!accessToken) return;

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(accessToken);
    } catch (error) {
      if (
        error instanceof Error &&
        ['JsonWebTokenError', 'NotBeforeError', 'TokenExpiredError'].includes(
          error.name,
        )
      ) {
        return;
      }
      throw error;
    }

    if (!payload.sub) return;
    const authVersion =
      typeof payload.ver === 'number' && Number.isInteger(payload.ver)
        ? payload.ver
        : 0;
    await this.users.increment(
      { id: payload.sub, authVersion },
      'authVersion',
      1,
    );
  }

  async changePassword(
    userId: string,
    input: ChangePasswordDto,
  ): Promise<AuthSession> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.id = :userId', { userId })
      .getOne();
    if (
      !user ||
      !user.isActive ||
      !user.isApproved ||
      !(await bcrypt.compare(input.currentPassword, user.passwordHash))
    ) {
      throw new UnauthorizedException('Le mot de passe actuel est incorrect.');
    }
    if (Buffer.byteLength(input.newPassword, 'utf8') > 72) {
      throw new BadRequestException(
        'Le nouveau mot de passe ne peut pas dépasser 72 octets.',
      );
    }
    user.passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    user.authVersion = (user.authVersion ?? 0) + 1;
    await this.users.save(user);
    return this.createSession(user);
  }

  private async createSession(user: User): Promise<AuthSession> {
    const safeUser = this.toAuthenticatedUser(user);
    const accessToken = await this.jwt.signAsync({
      sub: safeUser.id,
      ver: user.authVersion ?? 0,
    });
    return { user: safeUser, accessToken };
  }

  private toAuthenticatedUser(user: User): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarDataUrl: user.avatarDataUrl,
      role: user.role,
      requiresCompanyContext: user.requiresCompanyContext,
    };
  }
}
