import { Controller, Post, Body, Get, Req, Request } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 🔹 Register
  @Post('register')
  async register(@Body() body: any, @Request() req) {
    const user = await this.usersService.register(body);
      // Optionnel : connecter automatiquement après inscription
    req.session.user = { id: user.id, email: user.email };
   return {
       success: true,
       message: 'Utilisateur créé',
       user: req.session.user
      };
  }

  // 🔹 Login
  @Post('login')
  async login(@Body() body: any, @Request() req) {
    const user = await this.usersService.validateUser(
      body.email,
      body.password,
    );

    if (!user) {
      return { 
        error: 'Email ou mot de passe incorrect' 
      };
    }

    req.session.user = { id: user.id, email: user.email };
    return { 
      message: 'Connexion réussie', 
      user: req.session.user
     };
  }

  // 🔹 Vérifier session
  @Get('me')
  me(@Request() req) {
    if (req.session && req.session.user) {
      return {
         loggedIn: true, 
         user: req.session.user
         };
    }
    return { 
      loggedIn: false 
    };
  }

  // 🔹 Logout
  @Post('logout')
  logout(@Request() req) {
    req.session.destroy();
    return { message: 'Déconnexion réussie' };
  }
}
