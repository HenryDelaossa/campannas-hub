import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsNumber()
  @IsNotEmpty()
  startDate: number;

  @IsNumber()
  @IsNotEmpty()
  endDate: number;

  @IsNumber()
  @IsNotEmpty()
  participantLimit: number;

  @IsArray()
  @IsOptional()
  formFields?: any[];

  @IsString()
  @IsOptional()
  formTemplateId?: string;

  @IsBoolean()
  @IsOptional()
  enabled?: boolean;
}
