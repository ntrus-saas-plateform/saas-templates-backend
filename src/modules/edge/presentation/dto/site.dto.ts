import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsObject, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateSiteLeadDto {
  @ApiPropertyOptional({ default: 'general' })
  @IsOptional()
  @IsString()
  intent?: string;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  company?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  message?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  verticalSlug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  industrySlug?: string;

  @ApiPropertyOptional({ default: 'en' })
  @IsOptional()
  @IsString()
  locale?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourcePath?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  consent?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}

export class SiteTransitionDto {
  @ApiProperty({ description: 'Target publication status' })
  @IsString()
  @MinLength(1)
  status!: string;
}

export class UpdateSiteLeadStatusDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  status!: string;
}

export class SubscribeSiteNewsletterDto {
  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ default: 'en' })
  @IsOptional()
  @IsString()
  locale?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  consent?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourcePath?: string;
}

export class UnsubscribeSiteNewsletterDto {
  @ApiProperty()
  @IsEmail()
  email!: string;
}

export class UpdateSiteNewsletterSubscriberStatusDto {
  @ApiProperty({ enum: ['active', 'unsubscribed', 'bounced'] })
  @IsString()
  @MinLength(1)
  status!: string;
}

export class CreateSiteNewsletterCampaignDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  code!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  subject!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  htmlBody?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  textBody?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fromAddress?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class UploadSiteMediaDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  code!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  filename!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  mimeType!: string;

  @ApiProperty({ description: 'Base64-encoded file contents' })
  @IsString()
  @MinLength(1)
  base64!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  alt?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  verticalSlug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  slot?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  folder?: string;
}

export class UploadSitePartnerLogoDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  filename!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  mimeType!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  base64!: string;
}