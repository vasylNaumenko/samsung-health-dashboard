import { Entity, PrimaryGeneratedColumn, Column, Index, OneToMany } from 'typeorm';
import { SleepStage } from './sleep-stage.entity';

@Entity('sleep')
export class Sleep {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'datetime' })
  startTime: Date;

  @Column({ type: 'datetime' })
  endTime: Date;

  @Column({ type: 'int' })
  duration: number; // in minutes

  @Column({ type: 'int', nullable: true })
  sleepScore?: number;

  @Column({ type: 'float', nullable: true })
  efficiency?: number;

  @Column({ type: 'int', nullable: true })
  lightDuration?: number;

  @Column({ type: 'int', nullable: true })
  deepDuration?: number;

  @Column({ type: 'int', nullable: true })
  remDuration?: number;

  @Column({ type: 'int', nullable: true })
  awakeDuration?: number;

  @Column({ nullable: true })
  deviceUuid?: string;

  @Index({ unique: true })
  @Column()
  datauuid: string;

  @OneToMany(() => SleepStage, (stage) => stage.sleep)
  stages: SleepStage[];
}
