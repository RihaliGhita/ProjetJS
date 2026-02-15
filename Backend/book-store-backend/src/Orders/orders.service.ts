import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './Entities/order.entity';
import { OrderItem } from './Entities/order-item.entity';
import { Cart } from '../cart/Entities/cart.entity';
import { User } from '../Users/Entities/user.entity';
import { LibraryService } from 'src/Library/library.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private itemRepo: Repository<OrderItem>,
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
   @InjectRepository(User) private userRepo: Repository<User>,
    private libraryService: LibraryService,
  ) {}
  async createOrder(userId: number) {

  const user = await this.userRepo.findOne({ where: { id: userId } });

  if (!user) {
    throw new BadRequestException('Utilisateur introuvable');
  }

  const cart = await this.cartRepo.findOne({
    where: { user: { id: userId } },
    relations: ['items', 'items.book'],
  });

  if (!cart || !cart.items || cart.items.length === 0) {
    throw new BadRequestException('Panier vide');
  }

  // calcul total (prendre en compte la quantité)
  let total = 0;
  cart.items.forEach(i => {
    const qty = (i as any).quantity || 1;
    total += i.book.price * qty;
  });

  // création commande
  const order = this.orderRepo.create({
    user: user,
    totalAmount: total,
    status: 'PENDING',
    items: cart.items.map(i =>
      this.itemRepo.create({
        book: i.book,
        price: i.book.price,
      }),
    ),
  });

  await this.orderRepo.save(order);
  //ÉTAPE À AJOUTER : Transférer les livres vers la bibliothèque
    for (const item of cart.items) {
      await this.libraryService.addBookToLibrary(user, item.book);
    }
  // Vider seulement les items du panier (éviter de supprimer l'entité Cart liée à l'utilisateur)
  await this.itemRepo.manager.delete('CartItem', { cart: { id: cart.id } });

  return {
    message: 'Commande créée',
    orderId: order.id,
  };
}

  async checkout(userId: number, cardNumber: string) {
    // 1️⃣ vérifier user
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('Utilisateur introuvable');
    }

    // 2️⃣ récupérer panier
    const cart = await this.cartRepo.findOne({
      where: { user: { id: userId } },
      relations: ['items', 'items.book'],
    });

    if (!cart || cart.items.length === 0) {
      throw new Error('Panier vide');
    }

    // 3️⃣ calcul total
    let total = 0;
    cart.items.forEach((i) => {
      total += i.book.price;
    });

    // 4️⃣ créer commande
    const order = this.orderRepo.create({
      totalAmount: total,
      user: user,
      items: cart.items.map((i) =>
        this.itemRepo.create({
          book: i.book,
          price: i.book.price,
        }),
      ),
    });

   const savedOrder = await this.orderRepo.save(order);

    //ÉTAPE À AJOUTER : Transférer les livres vers la bibliothèque
    for (const item of cart.items) {
      await this.libraryService.addBookToLibrary(user, item.book);
    }

   // 5️⃣ Vider le panier proprement
// Au lieu de supprimer l'entité Cart (qui appartient au User), 
// on supprime seulement les articles à l'intérieur.
await this.itemRepo.manager.delete('CartItem', { cart: { id: cart.id } }); 

return {
  message: 'Paiement réussi et livres ajoutés à votre bibliothèque',
  orderId: savedOrder.id,
  cardLast4:cardNumber.slice(-4),
};


  }
  

  async getOrdersByUser(userId: number) {
    return this.orderRepo.find({
      where: { user: { id: userId } },
      relations: ['items', 'items.book'],
    });
  }
}
