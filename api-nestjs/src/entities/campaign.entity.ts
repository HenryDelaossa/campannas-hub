import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Application } from './application.entity';
import { FormTemplate } from './form-template.entity';
import { User } from './user.entity';

@Entity('campaigns')
@Index(['enabled', 'startDate', 'endDate'])
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  category: string;

  @Column({ type: 'bigint', name: 'start_date' })
  startDate: string;

  @Column({ type: 'bigint', name: 'end_date' })
  endDate: string;

  @Column({ name: 'participant_limit' })
  participantLimit: number;

  @Column({ name: 'current_participants', default: 0 })
  currentParticipants: number;

  @Column({ type: 'jsonb', name: 'form_fields' })
  formFields: any;

  @Column({ name: 'form_template_id', nullable: true })
  @Index()
  formTemplateId: string;

  @Column({ default: true })
  enabled: boolean;

  @Column({ name: 'created_by' })
  @Index()
  createdBy: string;

  @Column({ type: 'bigint', name: 'created_at' })
  createdAt: string;

  @Column({ type: 'bigint', name: 'updated_at' })
  updatedAt: string;

  @ManyToOne(() => User, (user) => user.campaigns)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @ManyToOne(() => FormTemplate, (template) => template.campaigns, {
    nullable: true,
  })
  @JoinColumn({ name: 'form_template_id' })
  formTemplate: FormTemplate;

  @OneToMany(() => Application, (application) => application.campaign)
  applications: Application[];
}
