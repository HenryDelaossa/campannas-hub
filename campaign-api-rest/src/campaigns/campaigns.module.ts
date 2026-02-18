import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Application } from '../entities/application.entity';
import { Campaign } from '../entities/campaign.entity';
import {
  ApplicationsController,
  CampaignsController,
} from './campaigns.controller';
import { CampaignsService } from './campaigns.service';

@Module({
  imports: [TypeOrmModule.forFeature([Campaign, Application]), AuthModule],
  controllers: [CampaignsController, ApplicationsController],
  providers: [CampaignsService],
  exports: [CampaignsService],
})
export class CampaignsModule {}
