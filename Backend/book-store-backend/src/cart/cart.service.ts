import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './Entities/cart.entity';
import { CartItem } from './Entities/cart-item.entity';
import { Book } from '../Books/Entities/book.entity';
import { User } from '../Users/Entities/user.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private itemRepo: Repository<CartItem>,
    @InjectRepository(Book) private bookRepo: Repository<Book>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}
   
  async addToCart(userId: number, bookId: number) {

  const user = await this.userRepo.findOne({
    where: { id: userId },
  });

  const book = await this.bookRepo.findOne({
    where: { id: bookId },
  });

  if (!user || !book) {
    throw new NotFoundException('User or Book not found');
  }

  let cart = await this.cartRepo.findOne({
    where: { user: { id: userId } },
    relations: ['items'],
  });

  if (!cart) {
    cart = this.cartRepo.create({ user });
    cart = await this.cartRepo.save(cart);
  }

  let item = await this.itemRepo.findOne({
    where: {
      cart: { id: cart.id },
      book: { id: bookId },
    },
  });

  if (item) {
    item.quantity += 1;
  } else {
    item = this.itemRepo.create({
      cart,
      book,
      quantity: 1,
    });
  }

  await this.itemRepo.save(item);

  return this.getCartByUser(userId);
}

   async getCartByUser(userId: number) {
  const cart = await this.cartRepo.findOne({
    where: { user: { id: userId } },
    relations: ['items', 'items.book'],
  });

  return cart;
}

  async clearCart(userId: number) {
    const cart = await this.getCartByUser(userId);
    if (cart) {
      await this.cartRepo.remove(cart);
    }
  }
}
