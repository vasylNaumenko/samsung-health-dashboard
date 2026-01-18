import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('blood_pressure')
export class BloodPressure {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'datetime' })
  timestamp!: Date;

  @Column({ type: 'float' })
  systolic!: number;

  @Column({ type: 'float' })
  diastolic!: number;

  @Column({ type: 'int', nullable: true })
  pulse?: number;

  @Column({ nullable: true })
  deviceUuid?: string;

  @Index({ unique: true })
  @Column()
  datauuid!: string;
}
