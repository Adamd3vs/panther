import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('server_config')
export class ServerConfigEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'server_base_url', default: 'http://192.168.1.5' })
  serverBaseUrl: string;

  @Column({ name: 'server_username', default: 'admin' })
  serverUsername: string;

  @Column({ name: 'server_password', default: 'admin' })
  serverPassword: string;

  @Column({ default: 554 })
  rtspPort: number;

  @Column({ default: 80 })
  webPort: number;
}
