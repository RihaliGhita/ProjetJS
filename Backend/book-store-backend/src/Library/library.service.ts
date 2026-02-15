import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Library } from './Entities/library.entity';
import { LibraryItem } from './Entities/library-item.entity';
import { User } from 'src/Users/Entities/user.entity';
import { Book } from 'src/Books/Entities/book.entity';

@Injectable()
export class LibraryService {
  constructor(
    @InjectRepository(Library)
    private libraryRepo: Repository<Library>,

    @InjectRepository(LibraryItem)
    private itemRepo: Repository<LibraryItem>,
  ) {}

  // 🔹 Une seule library par user
  async getOrCreateLibrary(user: User) {
    let library = await this.libraryRepo.findOne({
      where: { user: { id: user.id } },
      relations: ['items', 'items.book'],
    });

    if (!library) {
      library = this.libraryRepo.create({ user });
      library = await this.libraryRepo.save(library);
    }

    return library;
  }

  // 🔹 Ajouter livre après paiement
  async addBookToLibrary(user: User, book: Book) {
    const library = await this.getOrCreateLibrary(user);

    const exists = await this.itemRepo.findOne({
      where: {
        library: { id: library.id },
        book: { id: book.id },
      },
    });

    if (exists) return;

    const item = this.itemRepo.create({ library, book });
    await this.itemRepo.save(item);
  }

  // 🔹 Récupérer la bibliothèque
  async getUserLibrary(userId: number) {
    return this.libraryRepo.findOne({
      where: { user: { id: userId } },
      relations: ['items', 'items.book'],
    });
  }

  // 🔐 Vérifier accès au PDF Ta fonction userHasBook récupère la bibliothèque complète et vérifie si le livre est dedans.
  async userHasBook(userId: number, bookId: number) {
    const library = await this.getUserLibrary(userId);

    if (!library) return false;

    return library.items.some(item => item.book.id === bookId);
  }
}

