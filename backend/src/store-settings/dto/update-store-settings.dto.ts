import { IsString, Matches, MaxLength } from 'class-validator';

export class UpdateStoreSettingsDto {
  @IsString()
  @MaxLength(1_400_000)
  @Matches(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/)
  logoDataUrl!: string;
}
