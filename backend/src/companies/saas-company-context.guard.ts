import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SaasCompanyContextGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(_context: ExecutionContext): boolean {
    if (this.config.get('SAAS_COMPANY_CONTEXT_ENABLED') !== 'true') {
      throw new ServiceUnavailableException(
        'Le contexte entreprise reste désactivé tant que les modules métier ne sont pas isolés.',
      );
    }
    return true;
  }
}
