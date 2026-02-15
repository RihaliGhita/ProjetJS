import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './Entities/user.entity';
import bcrypt from 'bcrypt';

import { BadRequestException } from '@nestjs/common';


@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  // 🔹 Créer un utilisateur
  /*async register(data: any) {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = this.userRepo.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: hashedPassword,
      phone: data.phone,
    });

    return this.userRepo.save(user);
  }*/
   async register(userData: Partial<User>): Promise<User> {
  const { email, password } = userData;

  const userExists = await this.userRepo.findOne({
    where: { email },
  });

  if (userExists) {
    throw new BadRequestException('Email déjà utilisé');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = this.userRepo.create({
    ...userData,
    password: hashedPassword,
  });

  return await this.userRepo.save(user);
}


  // 🔹 Trouver par email
  async findByEmail(email: string) {
    return this.userRepo.findOne({ where: { email } });
  }

  // 🔹 Vérifier login
  async validateUser(email: string, password: string) {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return null;

    return user;
  }
}
