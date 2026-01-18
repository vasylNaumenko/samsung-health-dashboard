import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('exercise')
export class Exercise {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  exerciseType!: number; // 1001=walking, etc.

  @Index()
  @Column({ type: 'datetime' })
  startTime!: Date;

  @Column({ type: 'datetime' })
  endTime!: Date;

  @Column({ type: 'int' })
  duration!: number; // in milliseconds

  @Column({ type: 'float', nullable: true })
  distance?: number; // in meters

  @Column({ type: 'float', nullable: true })
  calories?: number;

  @Column({ type: 'float', nullable: true })
  avgHeartRate?: number;

  @Column({ type: 'float', nullable: true })
  maxHeartRate?: number;

  @Column({ type: 'float', nullable: true })
  minHeartRate?: number;

  @Column({ type: 'float', nullable: true })
  avgSpeed?: number;

  @Column({ type: 'float', nullable: true })
  maxSpeed?: number;

  @Column({ nullable: true })
  deviceUuid?: string;

  @Index({ unique: true })
  @Column()
  datauuid!: string;
}
