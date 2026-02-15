import { Controller, Get, Param, Post, Body, ParseIntPipe } from '@nestjs/common';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // 🔹 Récupérer panier d’un utilisateur
@Get(':userId')
getCart(@Param('userId', ParseIntPipe) userId: number) {
  return this.cartService.getCartByUser(userId);
}
  // 🔹 Ajouter au panier
  @Post('add')
  addToCart(@Body() body: any) {
    return this.cartService.addToCart(body.userId, body.bookId);
  }
}
