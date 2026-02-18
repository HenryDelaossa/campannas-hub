import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Campaign } from './campaign.entity';
import { User } from './user.entity';

@Entity('applications')
@Unique(['campaignId', 'userId'])
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'campaign_id' })
  @Index()
  campaignId: string;

  @Column({ name: 'user_id' })
  @Index()
  userId: string;

  @Column({ type: 'jsonb', name: 'form_data' })
  formData: Record<string, any>;

  @Column({ type: 'bigint', name: 'applied_at' })
  appliedAt: string;

  @ManyToOne(() => Campaign, (campaign) => campaign.applications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'campaign_id' })
  campaign: Campaign;

  @ManyToOne(() => User, (user) => user.applications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
