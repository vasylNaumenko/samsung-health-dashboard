import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('weight')
export class Weight {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ type: 'datetime' })
  timestamp!: Date;

  @Column({ type: 'float' })
  weight!: number;

  @Column({ type: 'float', nullable: true })
  bodyFat?: number;

  @Column({ type: 'float', nullable: true })
  muscleMass?: number;

  @Column({ type: 'float', nullable: true })
  skeletalMuscle?: number;

  @Column({ type: 'float', nullable: true })
  height?: number;

  @Column({ nullable: true })
  deviceUuid?: string;

  @Index({ unique: true })
  @Column()
  datauuid!: string;
}
