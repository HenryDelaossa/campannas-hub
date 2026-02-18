import { Exclude } from 'class-transformer';
import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Application } from './application.entity';
import { Campaign } from './campaign.entity';
import { Session } from './session.entity';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  @Exclude()
  passwordHash: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column()
  phone: string;

  @Column({ name: 'phone_country_code' })
  phoneCountryCode: string;

  @Column()
  address: string;

  @Column({ name: 'address_country' })
  addressCountry: string;

  @Column({ name: 'document_type' })
  documentType: string;

  @Column({ name: 'document_number' })
  @Index()
  documentNumber: string;

  @Column({ name: 'birth_country' })
  birthCountry: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  @Index()
  role: UserRole;

  @Column({ type: 'bigint', name: 'terms_accepted_at' })
  termsAcceptedAt: string;

  @Column({ type: 'bigint', name: 'password_created_at' })
  passwordCreatedAt: string;

  @Column({ type: 'bigint', name: 'created_at' })
  createdAt: string;

  @OneToMany(() => Session, (session) => session.user)
  sessions: Session[];

  @OneToMany(() => Application, (application) => application.user)
  applications: Application[];

  @OneToMany(() => Campaign, (campaign) => campaign.creator)
  campaigns: Campaign[];
}
