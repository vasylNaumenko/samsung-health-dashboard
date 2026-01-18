import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('steps')
export class Steps {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'datetime' })
  date!: Date;

  @Column({ type: 'int' })
  stepCount!: number;

  @Column({ type: 'float', nullable: true })
  distance?: number; // in meters

  @Column({ type: 'float', nullable: true })
  calories?: number;

  @Column({ type: 'int', nullable: true })
  activeTime?: number; // in milliseconds

  @Column({ type: 'int', nullable: true })
  runSteps?: number;

  @Column({ type: 'int', nullable: true })
  walkSteps?: number;

  @Column({ nullable: true })
  deviceUuid?: string;

  @Index({ unique: true })
  @Column()
  datauuid!: string;
}
