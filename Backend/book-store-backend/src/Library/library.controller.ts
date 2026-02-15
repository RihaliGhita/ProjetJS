import { Controller, Get, Param, Req, Res, UnauthorizedException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { LibraryService } from './library.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from 'src/Books/Entities/book.entity';
import { join } from 'path'; // Utilise join standard
import type { Response } from 'express'

@Controller('library')
export class LibraryController {
  constructor(
    private libraryService: LibraryService,
    @InjectRepository(Book) private bookRepo: Repository<Book>,
  ) {}

  @Get("biblio")
  async getMyLibrary(@Req() req) {
    // Vérification de la session
    if (!req.session || !req.session.user) {
      throw new UnauthorizedException('Session expirée ou utilisateur non connecté');
    }
    return this.libraryService.getUserLibrary(req.session.user.id);
  }

  @Get('download/:bookId')
  async downloadBook(@Param('bookId') bookId: number, @Req() req, @Res() res: Response) {
    // 1. Vérifier la session
    if (!req.session || !req.session.user) {
      throw new UnauthorizedException();
    }

    // 2. Vérifier si l'utilisateur possède le livre
    const hasBook = await this.libraryService.userHasBook(req.session.user.id, bookId);
    if (!hasBook) {
      throw new ForbiddenException('Vous ne possédez pas ce livre');
    }

    // 3. Récupérer le nom exact du fichier PDF en base de données
    const book = await this.bookRepo.findOne({ where: { id: bookId } });
    if (!book || !book.pdf) {
      throw new NotFoundException('Fichier PDF introuvable');
    }

    const filePath = join(process.cwd(), 'uploads', 'pdfs', book.pdf);
    
    // 4. Envoyer le fichier
    return res.download(filePath, `${book.title}.pdf`);
  }
}