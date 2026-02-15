import { Entity, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Library } from './library.entity';
import { Book } from 'src/Books/Entities/book.entity';

@Entity()
export class LibraryItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Library, (library) => library.items)
  library: Library;

  @ManyToOne(() => Book)
  book: Book;
}
