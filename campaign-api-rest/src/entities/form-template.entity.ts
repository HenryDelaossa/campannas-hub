import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Campaign } from './campaign.entity';

@Entity('form_templates')
export class FormTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  name: string;

  @Column()
  description: string;

  @Column({ type: 'jsonb' })
  fields: any;

  @Column({ name: 'created_by' })
  @Index()
  createdBy: string;

  @Column({ type: 'bigint', name: 'created_at' })
  createdAt: string;

  @Column({ type: 'bigint', name: 'updated_at' })
  updatedAt: string;

  @OneToMany(() => Campaign, (campaign) => campaign.formTemplate)
  campaigns: Campaign[];
}
