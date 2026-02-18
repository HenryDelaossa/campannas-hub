import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { User, UserRole } from '../entities/user.entity';
import { CampaignsService } from './campaigns.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';

@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  create(@Body() createCampaignDto: CreateCampaignDto, @GetUser() user: User) {
    return this.campaignsService.create(createCampaignDto, user.id);
  }

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('enabled') enabled?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.campaignsService.findAll(
      status,
      enabled,
      search,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.campaignsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updateCampaignDto: UpdateCampaignDto,
    @GetUser() user: User,
  ) {
    return this.campaignsService.update(
      id,
      updateCampaignDto,
      user.id,
      user.role,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string, @GetUser() user: User) {
    return this.campaignsService.remove(id, user.id, user.role);
  }

  @Get('export/consolidated')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Header('Content-Type', 'text/csv; charset=utf-8')
  async exportConsolidated(
    @Res({ passthrough: true }) res: Response,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const { content, filename } =
      await this.campaignsService.exportConsolidatedParticipants(
        startDate,
        endDate,
      );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(content);
  }

  @Get(':id/participants')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getParticipants(@Param('id') id: string) {
    return this.campaignsService.getParticipants(id);
  }

  @Get(':id/participants/export')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Header('Content-Type', 'text/csv; charset=utf-8')
  async exportParticipants(
    @Param('id') id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { content, filename } =
      await this.campaignsService.exportParticipantsToCsv(id);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(content);
  }
}

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Body() createApplicationDto: CreateApplicationDto,
    @GetUser() user: User,
  ) {
    return this.campaignsService.createApplication(
      createApplicationDto,
      user.id,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(
    @GetUser() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const isAdmin = user.role === UserRole.ADMIN;
    return this.campaignsService.findAllApplications(
      isAdmin ? undefined : user.id,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
    );
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  findMine(
    @GetUser() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.campaignsService.findAllApplications(
      user.id,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
    );
  }

  @Get('campaign/:campaignId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findByCampaign(
    @Param('campaignId') campaignId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.campaignsService.findApplicationsByCampaign(
      campaignId,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 10,
    );
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateApplicationDto: UpdateApplicationDto,
    @GetUser() user: User,
  ) {
    return this.campaignsService.updateApplication(
      id,
      updateApplicationDto.formData as Record<string, any>,
      user.id,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @GetUser() user: User) {
    return this.campaignsService.deleteApplication(id, user.id);
  }
}
