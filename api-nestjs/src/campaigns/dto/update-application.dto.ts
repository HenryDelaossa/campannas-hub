import { IsNotEmpty, IsObject } from 'class-validator';

export class UpdateApplicationDto {
  @IsNotEmpty()
  @IsObject()
  formData: any;
}
