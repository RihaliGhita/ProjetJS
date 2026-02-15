import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './Entities/payment.entity';
import { Order } from '../Orders/Entities/order.entity';
import { LibraryService } from '../Library/library.service';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    private libraryService: LibraryService,
  ) {}

  async pay(orderId: number, cardNumber: string, cardType: string) {
    // 1. Charger la commande avec ses relations
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ['items', 'items.book', 'user'],
    });

    if (!order) throw new NotFoundException('Order not found');

    // 2. Créer le paiement
    const payment = this.paymentRepo.create({
      cardType,
      cardLast4Digits: cardNumber.slice(-4),
      amount: order.totalAmount,
      status: 'SUCCESS',
      order,
    });

    // 3. Ajouter les livres à la Library
    for (const item of order.items) {
      await this.libraryService.addBookToLibrary(order.user, item.book);
    }

    // 4. Update statut commande
    order.status = 'PAID';
    await this.orderRepo.save(order);

    return await this.paymentRepo.save(payment);
  }
}