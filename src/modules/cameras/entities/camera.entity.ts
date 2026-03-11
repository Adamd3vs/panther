import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('cameras')
export class CameraEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  channel: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  rtspUrl: string;

  @Column({ default: true })
  enabled: boolean;

  @Column({ default: 0 })
  displayOrder: number;

  /** Original response from Leopard CGI (for reference / re-sync) */
  @Column({ type: 'json', nullable: true })
  rawData: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
