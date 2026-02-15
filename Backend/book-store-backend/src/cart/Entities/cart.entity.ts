import {
  Entity,
  PrimaryGeneratedColumn,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from 'src/Users/Entities/user.entity';
import { CartItem } from './cart-item.entity';

@Entity()
export class Cart {
  @PrimaryGeneratedColumn()
  id: number;

  // 🔗 Un panier appartient à un user
  @OneToOne(() => User, (user) => user.cart)
  @JoinColumn()
  user: User;

  // 🔗 Un panier contient plusieurs livres
  @OneToMany(() => CartItem, (item) => item.cart, { cascade: true })
  items: CartItem[];
}
