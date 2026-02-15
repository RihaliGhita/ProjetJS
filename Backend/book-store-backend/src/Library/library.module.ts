
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Library } from './Entities/library.entity';
import { LibraryItem } from './Entities/library-item.entity';
import { Book } from 'src/Books/Entities/book.entity';
import { LibraryService } from './library.service';
import { LibraryController } from './library.controller';
import { BooksModule } from '../Books/books.module';
import { UsersModule } from '../Users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Library, LibraryItem, Book]),UsersModule,
    BooksModule,
  ],
  providers: [LibraryService],
  controllers: [LibraryController],
  exports: [LibraryService],
})
export class LibraryModule {}
