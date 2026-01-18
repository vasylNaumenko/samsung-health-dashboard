import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Sleep } from './sleep.entity';

// Stage codes from Samsung Health:
// 40001 = awake
// 40002 = light
// 40003 = deep
// 40004 = rem

@Entity('sleep_stage')
export class SleepStage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sleepId: string;

  @Index()
  @Column({ type: 'datetime' })
  startTime: Date;

  @Column({ type: 'datetime' })
  endTime: Date;

  @Column({ type: 'int' })
  stage: number; // 40001=awake, 40002=light, 40003=deep, 40004=rem

  @Column({ nullable: true })
  deviceUuid?: string;

  @Index({ unique: true })
  @Column()
  datauuid: string;

  @ManyToOne(() => Sleep, (sleep) => sleep.stages, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'sleepId', referencedColumnName: 'datauuid' })
  sleep?: Sleep;
}
