import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../Users/users.service';
import  bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  async register(email: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);

    // UsersService exposes `register(data)` — forward with minimal fields.
    return this.usersService.register({
      firstName: '',
      lastName: '',
      email,
      password: hashedPassword,
      phone: '',
    });
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Mot de passe incorrect');
    }

    return user;
  }
}
