import { Controller, Post, Body } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  async processPayment(@Body() body: { 
    orderId: number; cardNumber: string; cardType: string 
  }) {
    return this.paymentService.pay(body.orderId, body.cardNumber, body.cardType);
  }
}

