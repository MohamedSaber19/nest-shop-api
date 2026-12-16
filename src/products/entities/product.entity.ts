import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  // MySQL returns decimals as text ("3.50"), so turn them back into numbers.
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: { to: (value: number) => value, from: Number },
  })
  price!: number;

  /** How many are left to sell. */
  @Column({ type: 'int', unsigned: true })
  stock!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
