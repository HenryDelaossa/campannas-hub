import { IsNotEmpty, IsObject, IsString } from 'class-validator';

export class CreateApplicationDto {
  @IsString()
  @IsNotEmpty()
  campaignId: string;

  @IsObject()
  @IsNotEmpty()
  formData: Record<string, any>;
}
