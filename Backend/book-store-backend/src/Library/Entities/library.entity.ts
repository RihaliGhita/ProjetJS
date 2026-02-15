import {
  Entity,
  PrimaryGeneratedColumn,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from 'src/Users/Entities/user.entity';
import { LibraryItem } from '../Entities/library-item.entity';

@Entity()
export class Library {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => User)
  @JoinColumn()
  user: User;

  @OneToMany(() => LibraryItem, (item) => item.library, { cascade: true })
  items: LibraryItem[];
}


