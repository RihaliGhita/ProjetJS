import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { OrderItem } from 'src/Orders/Entities/order-item.entity';
import { CartItem } from 'src/cart/Entities/cart-item.entity';
import { LibraryItem } from 'src/Library/Entities/library-item.entity';

@Entity()
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  author: string;

  @Column()
  category: string;

  @Column('decimal')
  price: number;

 @Column()
cover: string; // image du livre

  @Column()
  pdf: string; // chemin du PDF

  @Column({ default: true })
  available: boolean;

  @OneToMany(() => CartItem, (cartItem) => cartItem.book)
  cartItems: CartItem[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.book)
  orderItems: OrderItem[];

@OneToMany(() => LibraryItem, (item) => item.book)
libraryItems: LibraryItem[];
}
