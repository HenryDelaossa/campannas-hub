/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Application } from '../entities/application.entity';
import { Campaign } from '../entities/campaign.entity';
import { CreateApplicationDto } from './dto/create-application.dto';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
    @InjectRepository(Application)
    private readonly applicationRepository: Repository<Application>,
  ) {}

  async create(createCampaignDto: CreateCampaignDto, userId: string) {
    const now = Date.now();

    // Validar que startDate < endDate
    if (createCampaignDto.startDate >= createCampaignDto.endDate) {
      throw new BadRequestException(
        'La fecha de inicio debe ser menor a la fecha de fin',
      );
    }

    const campaign = this.campaignRepository.create({
      ...createCampaignDto,
      formFields: createCampaignDto.formFields || [],
      startDate: createCampaignDto.startDate.toString(),
      endDate: createCampaignDto.endDate.toString(),
      createdBy: userId,
      currentParticipants: 0,
      createdAt: now.toString(),
      updatedAt: now.toString(),
    });

    const saved = await this.campaignRepository.save(campaign);
    return this.serializeCampaign(saved);
  }

  async findAll(
    status?: string,
    enabled?: string,
    search?: string,
    page = 1,
    limit = 10,
  ) {
    const skip = (page - 1) * limit;
    const now = Date.now().toString();

    const where: FindOptionsWhere<Campaign> = {};

    if (enabled !== undefined) {
      where.enabled = enabled === 'true';
    }

    let queryBuilder = this.campaignRepository
      .createQueryBuilder('campaign')
      .skip(skip)
      .take(limit)
      .orderBy('campaign.createdAt', 'DESC');

    if (enabled !== undefined) {
      queryBuilder = queryBuilder.andWhere('campaign.enabled = :enabled', {
        enabled: enabled === 'true',
      });
    }

    // Búsqueda por texto en título, descripción y categoría
    if (search && search.trim()) {
      queryBuilder = queryBuilder.andWhere(
        '(LOWER(campaign.title) LIKE LOWER(:search) OR LOWER(campaign.description) LIKE LOWER(:search) OR LOWER(campaign.category) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    if (status) {
      switch (status) {
        case 'active':
          queryBuilder = queryBuilder
            .andWhere('campaign.startDate <= :now', { now })
            .andWhere('campaign.endDate >= :now', { now })
            .andWhere(
              'campaign.currentParticipants < campaign.participantLimit',
            );
          break;
        case 'full':
          queryBuilder = queryBuilder.andWhere(
            'campaign.currentParticipants >= campaign.participantLimit',
          );
          break;
        case 'expired':
          queryBuilder = queryBuilder.andWhere('campaign.endDate < :now', {
            now,
          });
          break;
        case 'upcoming':
          queryBuilder = queryBuilder.andWhere('campaign.startDate > :now', {
            now,
          });
          break;
      }
    }

    const [campaigns, total] = await queryBuilder.getManyAndCount();

    return {
      campaigns: campaigns.map((c) => this.serializeCampaign(c)),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string) {
    const campaign = await this.findOneEntity(id);
    return this.serializeCampaign(campaign);
  }

  private async findOneEntity(id: string): Promise<Campaign> {
    const campaign = await this.campaignRepository.findOne({
      where: { id },
      relations: ['creator', 'formTemplate'],
    });

    if (!campaign) {
      throw new NotFoundException('Campaña no encontrada');
    }

    return campaign;
  }

  async update(
    id: string,
    updateCampaignDto: UpdateCampaignDto,
    userId: string,
    userRole: string,
  ) {
    const campaign = await this.findOneEntity(id);

    if (campaign.createdBy !== userId && userRole !== 'admin') {
      throw new ForbiddenException(
        'No tienes permisos para editar esta campaña',
      );
    }

    const now = Date.now();

    // Obtener las fechas actualizadas o usar las existentes
    const startDate = updateCampaignDto.startDate
      ? updateCampaignDto.startDate
      : parseInt(campaign.startDate);
    const endDate = updateCampaignDto.endDate
      ? updateCampaignDto.endDate
      : parseInt(campaign.endDate);

    // Validar que startDate < endDate
    if (startDate >= endDate) {
      throw new BadRequestException(
        'La fecha de inicio debe ser menor a la fecha de fin',
      );
    }

    // Convertir las fechas a string si fueron actualizadas
    const updateData = {
      ...updateCampaignDto,
      ...(updateCampaignDto.startDate && {
        startDate: updateCampaignDto.startDate.toString(),
      }),
      ...(updateCampaignDto.endDate && {
        endDate: updateCampaignDto.endDate.toString(),
      }),
      // Asegurar que formFields siempre sea un array si se proporciona
      ...(updateCampaignDto.formFields !== undefined && {
        formFields: updateCampaignDto.formFields || [],
      }),
      updatedAt: now.toString(),
    };

    Object.assign(campaign, updateData);

    const saved = await this.campaignRepository.save(campaign);
    return this.serializeCampaign(saved);
  }

  async remove(id: string, userId: string, userRole: string) {
    const campaign = await this.findOneEntity(id);

    if (campaign.createdBy !== userId && userRole !== 'admin') {
      throw new ForbiddenException(
        'No tienes permisos para eliminar esta campaña',
      );
    }

    await this.campaignRepository.remove(campaign);
    return { message: 'Campaña eliminada exitosamente' };
  }

  async getParticipants(id: string) {
    const campaign = await this.findOneEntity(id);

    const applications = await this.applicationRepository.find({
      where: { campaignId: id },
      relations: ['user'],
      order: { appliedAt: 'DESC' },
    });

    return {
      campaign: campaign.title,
      total: applications.length,
      applications: applications.map((app) => ({
        id: app.id,
        user: {
          id: app.user.id,
          email: app.user.email,
          firstName: app.user.firstName,
          lastName: app.user.lastName,
        },
        formData: app.formData,
        appliedAt: parseInt(app.appliedAt),
      })),
    };
  }

  async exportParticipantsToCsv(id: string) {
    const campaign = await this.findOneEntity(id);

    const applications = await this.applicationRepository.find({
      where: { campaignId: id },
      relations: ['user'],
      order: { appliedAt: 'DESC' },
    });

    // Obtener solo los field IDs que están actualmente activos en la campaña
    const formDataKeys: string[] = [];
    const fieldLabels = new Map<string, string>();

    if (campaign.formFields && Array.isArray(campaign.formFields)) {
      campaign.formFields.forEach((field: any) => {
        if (field?.id) {
          const fieldId = String(field.id);
          formDataKeys.push(fieldId);
          fieldLabels.set(fieldId, String(field.label || fieldId));
        }
      });
    }

    // Construir encabezados CSV usando los labels de los campos activos
    const headers = [
      'ID',
      'Email',
      'Nombre',
      'Apellido',
      'Fecha de Aplicación',
      ...formDataKeys.map((key) => fieldLabels.get(key) || key),
    ];

    // Construir filas CSV
    const rows = applications.map((app) => {
      const baseData = [
        app.id,
        app.user.email,
        app.user.firstName || '',
        app.user.lastName || '',
        new Date(parseInt(app.appliedAt)).toISOString(),
      ];

      // Agregar datos del formulario solo para campos activos
      const formDataValues = formDataKeys.map((key) => {
        const value: unknown = app.formData?.[key];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        if (
          typeof value === 'string' ||
          typeof value === 'number' ||
          typeof value === 'boolean'
        ) {
          return String(value);
        }
        return '';
      });

      return [...baseData, ...formDataValues];
    });

    // Generar CSV con BOM UTF-8 para soporte de caracteres especiales
    const BOM = '\uFEFF';
    const csvContent =
      BOM +
      [
        headers.map((h) => this.escapeCsvValue(h)).join(','),
        ...rows.map((row) => row.map((v) => this.escapeCsvValue(v)).join(',')),
      ].join('\n');

    // Generar nombre de archivo: reporte_<nombre_campaña>_<timestamp>
    const timestamp = Date.now();
    const cleanCampaignName = campaign.title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/gi, '')
      .replace(/\s+/g, '_')
      .toLowerCase();
    const filename = `reporte_${cleanCampaignName}_${timestamp}.csv`;

    return {
      content: csvContent,
      filename,
      campaignTitle: campaign.title,
    };
  }

  async exportConsolidatedParticipants(
    startDateStr?: string,
    endDateStr?: string,
  ) {
    let campaignsQuery = this.campaignRepository.createQueryBuilder('campaign');

    // Aplicar filtros de fecha de vigencia si se proporcionan
    if (startDateStr) {
      const startDate = startDateStr;
      campaignsQuery = campaignsQuery.andWhere(
        'campaign.endDate >= :startDate',
        { startDate },
      );
    }

    if (endDateStr) {
      const endDate = endDateStr;
      campaignsQuery = campaignsQuery.andWhere(
        'campaign.startDate <= :endDate',
        { endDate },
      );
    }

    const campaigns = await campaignsQuery
      .orderBy('campaign.createdAt', 'DESC')
      .getMany();

    if (campaigns.length === 0) {
      // Si no hay campañas, retornar CSV vacío
      const BOM = '\uFEFF';
      const csvContent =
        BOM + 'No se encontraron campañas con los filtros especificados';
      const timestamp = Date.now();
      return {
        content: csvContent,
        filename: `consolidado_sin_resultados_${timestamp}.csv`,
      };
    }

    // Obtener todas las aplicaciones de las campañas filtradas
    const campaignIds = campaigns.map((c) => c.id);
    const applications = await this.applicationRepository.find({
      where: campaignIds.map((id) => ({ campaignId: id })),
      relations: ['user', 'campaign'],
      order: { appliedAt: 'DESC' },
    });

    // Obtener solo los field IDs que están actualmente activos en las campañas
    const formDataKeys = new Set<string>();
    const fieldLabels = new Map<string, string>();

    campaigns.forEach((campaign) => {
      if (campaign.formFields && Array.isArray(campaign.formFields)) {
        campaign.formFields.forEach((field: any) => {
          if (field?.id) {
            const fieldId = String(field.id);
            formDataKeys.add(fieldId);
            fieldLabels.set(fieldId, String(field.label || fieldId));
          }
        });
      }
    });

    // Construir encabezados CSV usando los labels de los campos activos
    const headers = [
      'Campaña',
      'Categoría',
      'ID Aplicación',
      'Email',
      'Nombre',
      'Apellido',
      'Fecha de Aplicación',
      'Fecha Inicio Campaña',
      'Fecha Fin Campaña',
      ...Array.from(formDataKeys).map((key) => fieldLabels.get(key) || key),
    ];

    // Construir filas CSV
    const rows = applications.map((app) => {
      const baseData = [
        app.campaign.title,
        app.campaign.category || '',
        app.id,
        app.user.email,
        app.user.firstName || '',
        app.user.lastName || '',
        new Date(parseInt(app.appliedAt)).toISOString(),
        new Date(parseInt(app.campaign.startDate)).toISOString(),
        new Date(parseInt(app.campaign.endDate)).toISOString(),
      ];

      // Agregar datos del formulario solo para campos activos en las campañas
      const formDataValues = Array.from(formDataKeys).map((key) => {
        const value: unknown = app.formData?.[key];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        if (
          typeof value === 'string' ||
          typeof value === 'number' ||
          typeof value === 'boolean'
        ) {
          return String(value);
        }
        return '';
      });

      return [...baseData, ...formDataValues];
    });

    // Generar CSV con BOM UTF-8
    const BOM = '\uFEFF';
    const csvContent =
      BOM +
      [
        headers.map((h) => this.escapeCsvValue(h)).join(','),
        ...rows.map((row) => row.map((v) => this.escapeCsvValue(v)).join(',')),
      ].join('\n');

    // Generar nombre de archivo
    const timestamp = Date.now();
    let filename: string;

    if (startDateStr && endDateStr) {
      // Si hay filtros de fecha, incluirlos en el nombre
      const formatDate = (dateStr: string) => {
        const date = new Date(parseInt(dateStr));
        return date.toISOString().split('T')[0];
      };
      const formattedStart = formatDate(startDateStr);
      const formattedEnd = formatDate(endDateStr);
      filename = `consolidado_${formattedStart}_${formattedEnd}_${timestamp}.csv`;
    } else if (startDateStr) {
      const formatDate = (dateStr: string) => {
        const date = new Date(parseInt(dateStr));
        return date.toISOString().split('T')[0];
      };
      const formattedStart = formatDate(startDateStr);
      filename = `consolidado_desde_${formattedStart}_${timestamp}.csv`;
    } else if (endDateStr) {
      const formatDate = (dateStr: string) => {
        const date = new Date(parseInt(dateStr));
        return date.toISOString().split('T')[0];
      };
      const formattedEnd = formatDate(endDateStr);
      filename = `consolidado_hasta_${formattedEnd}_${timestamp}.csv`;
    } else {
      filename = `consolidado_${timestamp}.csv`;
    }

    return {
      content: csvContent,
      filename,
    };
  }

  private escapeCsvValue(value: string | number): string {
    const stringValue = String(value);
    // Si contiene comas, saltos de línea o comillas, envolver en comillas
    if (
      stringValue.includes(',') ||
      stringValue.includes('\n') ||
      stringValue.includes('"')
    ) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  }

  // Applications methods
  async createApplication(
    createApplicationDto: CreateApplicationDto,
    userId: string,
  ) {
    const { campaignId, formData } = createApplicationDto;

    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
    });

    if (!campaign) {
      throw new NotFoundException('Campaña no encontrada');
    }

    if (!campaign.enabled) {
      throw new BadRequestException('La campaña no está activa');
    }

    const now = Date.now().toString();
    if (now < campaign.startDate || now > campaign.endDate) {
      throw new BadRequestException('La campaña no está disponible');
    }

    if (campaign.currentParticipants >= campaign.participantLimit) {
      throw new BadRequestException(
        'La campaña ha alcanzado el límite de participantes',
      );
    }

    const existingApplication = await this.applicationRepository.findOne({
      where: { campaignId, userId },
    });

    if (existingApplication) {
      throw new BadRequestException('Ya has postulado a esta campaña');
    }

    const application = this.applicationRepository.create({
      campaignId,
      userId,
      formData,
      appliedAt: now,
    });

    await this.applicationRepository.save(application);

    // Incrementar contador de participantes
    campaign.currentParticipants += 1;
    campaign.updatedAt = now;
    await this.campaignRepository.save(campaign);
    this.serializeApplication(application);
    return application;
  }

  async findAllApplications(userId?: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const where: FindOptionsWhere<Application> = {};
    if (userId) {
      where.userId = userId;
    }

    const [applications, total] = await this.applicationRepository.findAndCount(
      {
        where,
        skip,
        take: limit,
        relations: ['campaign', 'user'],
        order: { appliedAt: 'DESC' },
      },
    );

    return {
      applications: applications.map((app) => this.serializeApplication(app)),
      total,
      page,
      limit,
    };
  }

  async findApplicationsByCampaign(campaignId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [applications, total] = await this.applicationRepository.findAndCount(
      {
        where: { campaignId },
        skip,
        take: limit,
        relations: ['user'],
        order: { appliedAt: 'DESC' },
      },
    );

    return {
      applications: applications.map((app) => this.serializeApplication(app)),
      total,
      page,
      limit,
    };
  }

  async updateApplication(
    applicationId: string,
    formData: Record<string, any>,
    userId: string,
  ) {
    const application = await this.applicationRepository.findOne({
      where: { id: applicationId },
      relations: ['campaign'],
    });

    if (!application) {
      throw new NotFoundException('Aplicación no encontrada');
    }

    if (application.userId !== userId) {
      throw new ForbiddenException(
        'No tienes permisos para editar esta aplicación',
      );
    }

    const campaign = application.campaign;
    const now = Date.now().toString();

    // Verificar que la campaña aún esté vigente
    if (now > campaign.endDate) {
      throw new BadRequestException(
        'No puedes editar la aplicación porque la campaña ha finalizado',
      );
    }

    application.formData = formData;
    await this.applicationRepository.save(application);

    return this.serializeApplication(application);
  }

  async deleteApplication(applicationId: string, userId: string) {
    const application = await this.applicationRepository.findOne({
      where: { id: applicationId },
      relations: ['campaign'],
    });

    if (!application) {
      throw new NotFoundException('Aplicación no encontrada');
    }

    if (application.userId !== userId) {
      throw new ForbiddenException(
        'No tienes permisos para eliminar esta aplicación',
      );
    }

    const campaign = application.campaign;

    await this.applicationRepository.remove(application);

    // Decrementar contador de participantes
    const now = Date.now().toString();
    campaign.currentParticipants -= 1;
    campaign.updatedAt = now;
    await this.campaignRepository.save(campaign);

    return { message: 'Aplicación eliminada exitosamente' };
  }

  private serializeCampaign(campaign: Campaign) {
    // Asegurar que formFields siempre sea un array
    let formFields: any[] = [];
    if (campaign.formFields) {
      // Si es un string (no debería ser, pero por si acaso)
      if (typeof campaign.formFields === 'string') {
        try {
          formFields = JSON.parse(campaign.formFields) as any[];
        } catch {
          formFields = [];
        }
      } else if (Array.isArray(campaign.formFields)) {
        formFields = campaign.formFields;
      }
    }

    // Devolver solo campos escalares para evitar referencias circulares
    // que ocurren cuando se cargan relaciones (creator, formTemplate)
    return {
      id: campaign.id,
      title: campaign.title,
      description: campaign.description,
      category: campaign.category,
      startDate: parseInt(campaign.startDate),
      endDate: parseInt(campaign.endDate),
      participantLimit: campaign.participantLimit,
      currentParticipants: campaign.currentParticipants,
      formFields,
      formTemplateId: campaign.formTemplateId ?? null,
      enabled: campaign.enabled,
      createdBy: campaign.createdBy,
      createdAt: parseInt(campaign.createdAt),
      updatedAt: parseInt(campaign.updatedAt),
    };
  }

  private serializeApplication(application: Application): Omit<
    Application,
    'appliedAt' | 'campaign'
  > & {
    appliedAt: number;
    campaign?: ReturnType<typeof this.serializeCampaign>;
  } {
    const serialized: Omit<Application, 'appliedAt' | 'campaign'> & {
      appliedAt: number;
      campaign?: ReturnType<typeof this.serializeCampaign>;
    } = {
      ...application,
      appliedAt: parseInt(application.appliedAt),
    };

    if (application.campaign)
      serialized.campaign = this.serializeCampaign(application.campaign);

    return serialized;
  }
}
