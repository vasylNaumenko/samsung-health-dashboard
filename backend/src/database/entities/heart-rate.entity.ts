import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('heart_rate')
export class HeartRate {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'datetime' })
  timestamp!: Date;

  @Column({ type: 'float' })
  heartRate!: number;

  @Column({ type: 'float', nullable: true })
  min?: number;

  @Column({ type: 'float', nullable: true })
  max?: number;

  @Column({ nullable: true })
  deviceUuid?: string;

  @Index({ unique: true })
  @Column()
  datauuid!: string;
}
