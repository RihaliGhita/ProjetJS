import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Book } from './Entities/book.entity';
import { join } from 'path/win32';
import fs from 'fs';


@Injectable()
export class BooksService {
  constructor(@InjectRepository(Book) private readonly bookRepository: Repository<Book>) {}
  async create(bookData: any) {
    const newBook = this.bookRepository.create(bookData);
    return await this.bookRepository.save(newBook);
  }
  async remove(id: number) {
    const book = await this.bookRepository.findOne({ where: { id } });
    if (!book) throw new NotFoundException('Livre introuvable');// Supprimer de la base de données

    // Supprimer physiquement les fichiers
    const coverPath = join(process.cwd(), 'uploads', 'covers', book.cover);
    const pdfPath = join(process.cwd(), 'uploads', 'pdfs', book.pdf);

    if (fs.existsSync(coverPath)) fs.unlinkSync(coverPath);
    if (fs.existsSync(pdfPath)) fs.unlinkSync(pdfPath);

    return await this.bookRepository.remove(book);
  }
  // --- UPDATE ---
  async update(id: number, updateData: any, files?: { cover?: any[], pdf?: any[] }) {
    const book = await this.bookRepository.findOne({ where: { id } });
    if (!book) throw new NotFoundException('Livre introuvable');

    // Si de nouveaux fichiers sont uploadés, on remplace les anciens
    if (files?.cover) {
        const oldCoverPath = join(process.cwd(), 'uploads', 'covers', book.cover);
        if (fs.existsSync(oldCoverPath)) fs.unlinkSync(oldCoverPath);
        book.cover = files.cover[0].filename;
    }
    if (files?.pdf) {// Supprimer l'ancien PDF
        const oldPdfPath = join(process.cwd(), 'uploads', 'pdfs', book.pdf);
        if (fs.existsSync(oldPdfPath)) fs.unlinkSync(oldPdfPath);
        book.pdf = files.pdf[0].filename;
    }

    // Mise à jour des autres champs (titre, prix, etc.)
    Object.assign(book, updateData);

    return await this.bookRepository.save(book);
  }
  async findAll() {
    const books = await this.bookRepository.find();
    return books;
  }

  async findOne(id: number) {
    const book = await this.bookRepository.findOne({
      where: { id },
    });
    if (!book) {
      throw new Error('Livre introuvable');
    }
    return book;
  }

  search(keyword: string): Promise<Book[]> {
    return this.bookRepository.find({
      where: [
        { title: ILike(`%${keyword}%`) },
        { author: ILike(`%${keyword}%`) },
      ],
    });
  }
}
