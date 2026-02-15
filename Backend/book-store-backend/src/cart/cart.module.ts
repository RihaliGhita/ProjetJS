import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart } from './Entities/cart.entity';
import { CartItem } from './Entities/cart-item.entity';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { Book } from 'src/Books/Entities/book.entity';
import { User } from '../Users/Entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cart, CartItem, Book, User])],
  providers: [CartService],
  controllers: [CartController],
})
export class CartModule {}
