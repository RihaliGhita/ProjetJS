import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Order } from '../../Orders/Entities/order.entity';
import { Cart } from 'src/cart/Entities/cart.entity';
import { Library } from 'src/Library/Entities/library.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string; // mot de passe hashé

  @Column()
  phone: string;

  @Column({ default: 'user' })
  role: string; // 'user' ou 'admin'

  @Column({ default: true })
  active: boolean;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];
  @OneToOne(() => Cart, (cart) => cart.user)
  cart: Cart;

  @OneToOne(() => Library, (library) => library.user, { cascade: true })
  library: Library;
}
