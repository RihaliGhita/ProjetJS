import { Controller, Post, Body, Get, Param, Req } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}
  @Post('create')
createOrder(@Body() body: any) {
  return this.ordersService.createOrder(body.userId);
}

  // 💳 POST /orders/checkout

  @Post('checkout')
   checkout(@Body() body: any, @Req() req: any) {
     return this.ordersService.checkout(req.session.user.id, body.cardNumber);
   }


  // 📚 GET /orders/user/1
  @Get('user/:id')
  getOrders(@Param('id') id: number) {
    return this.ordersService.getOrdersByUser(id);
  }
}
