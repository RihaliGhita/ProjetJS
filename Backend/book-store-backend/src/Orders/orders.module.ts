import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './Entities/order.entity';
import { OrderItem } from './Entities/order-item.entity';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Cart } from '../cart/Entities/cart.entity';
import { User } from '../Users/Entities/user.entity';
import { LibraryModule } from 'src/Library/library.module';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Cart, User]) ,LibraryModule],
  providers: [OrdersService],
  controllers: [OrdersController],
})
export class OrdersModule {}
