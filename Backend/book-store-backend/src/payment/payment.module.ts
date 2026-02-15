import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from './Entities/payment.entity';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { Order } from '../Orders/Entities/order.entity';
import { LibraryModule } from '../Library/library.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Order]),
    LibraryModule, // Nécessaire pour injecter LibraryService
  ],
  providers: [PaymentService],
  controllers: [PaymentController],
})
export class PaymentModule {}