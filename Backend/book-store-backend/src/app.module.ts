import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BooksModule } from './Books/books.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersModule } from './Orders/orders.module';
import { UsersModule } from './Users/users.module';
import { AuthModule } from './auth/auth.module';
import { CartModule } from './cart/cart.module';
import { LibraryModule } from './Library/library.module';
import { PaymentModule } from './payment/payment.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'BookStore',
      autoLoadEntities: true,
      synchronize: true, //seulement pour le dev, à désactiver en prod
    }),
    BooksModule,
    UsersModule,
    AuthModule,
    OrdersModule,
    CartModule,
    LibraryModule,
    PaymentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
