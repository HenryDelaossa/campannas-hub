import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { Campaign } from '../entities/campaign.entity';
import { FormTemplate } from '../entities/form-template.entity';
import { CreateFormTemplateDto } from './dto/create-form-template.dto';
import { UpdateFormTemplateDto } from './dto/update-form-template.dto';

@Injectable()
export class FormTemplatesService {
  constructor(
    @InjectRepository(FormTemplate)
    private readonly formTemplateRepository: Repository<FormTemplate>,
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
  ) {}

  async create(
    createFormTemplateDto: CreateFormTemplateDto,
    userId: string,
  ): Promise<FormTemplate> {
    const now = Date.now().toString();

    const template = this.formTemplateRepository.create({
      ...createFormTemplateDto,
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
    });

    return await this.formTemplateRepository.save(template);
  }

  async findAll(search?: string, page = 1, limit = 100) {
    const skip = (page - 1) * limit;

    const where: FindOptionsWhere<FormTemplate> = {};

    if (search) {
      where.name = Like(`%${search}%`);
    }

    const [templates, total] = await this.formTemplateRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      templates,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<FormTemplate> {
    const template = await this.formTemplateRepository.findOne({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(
        `Plantilla de formulario con ID ${id} no encontrada`,
      );
    }

    return template;
  }

  async update(
    id: string,
    updateFormTemplateDto: UpdateFormTemplateDto,
    userId: string,
    userRole: string,
  ): Promise<FormTemplate> {
    const template = await this.findOne(id);

    // Verificar que el usuario sea el creador o admin
    if (template.createdBy !== userId && userRole !== 'admin') {
      throw new ForbiddenException(
        'No tienes permisos para actualizar esta plantilla',
      );
    }

    const now = Date.now().toString();

    Object.assign(template, {
      ...updateFormTemplateDto,
      updatedAt: now,
    });

    return await this.formTemplateRepository.save(template);
  }

  async remove(
    id: string,
    userId: string,
    userRole: string,
  ): Promise<{ message: string }> {
    const template = await this.findOne(id);

    // Verificar que el usuario sea el creador o admin
    if (template.createdBy !== userId && userRole !== 'admin') {
      throw new ForbiddenException(
        'No tienes permisos para eliminar esta plantilla',
      );
    }

    // Verificar si la plantilla está siendo usada por alguna campaña
    const campaignsUsingTemplate = await this.campaignRepository.count({
      where: { formTemplateId: id },
    });

    if (campaignsUsingTemplate > 0) {
      throw new BadRequestException(
        `No se puede eliminar la plantilla porque está siendo usada por ${campaignsUsingTemplate} campaña${campaignsUsingTemplate > 1 ? 's' : ''}`,
      );
    }

    await this.formTemplateRepository.remove(template);
    return { message: 'Plantilla eliminada exitosamente' };
  }
}
