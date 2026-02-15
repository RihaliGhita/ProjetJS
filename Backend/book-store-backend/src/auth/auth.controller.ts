import { Controller, Post, Body, Get, Req, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
// Ce contrôleur gère les endpoints d'authentification : inscription, connexion, vérification de session et déconnexion
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}
// Endpoint pour s'inscrire
  @Post('register')
  async register(@Body() body: any) {
    return this.authService.register(body.email, body.password);
  }
// Endpoint pour se connecter
  @Post('login')
  async login(@Body() body: any, @Request() req) {
    const user = await this.authService.login(body.email, body.password);
    req.session.user = { 
    id: user.id, 
    email: user.email, 
    role: user.role // <-- Ajout ici
  }; // stocker les infos utiles
    return { 
    success: true, 
    user: {
      id: user.id,
      email: user.email,
      role: user.role // <-- Ajout ici
    }
   };
  }
  // Endpoint pour vérifier si l'utilisateur est connecté et obtenir ses informations
  @Get('me')
  me(@Request() req) {
    if (req.session && req.session.user) {
      return { connected: true, user: req.session.user };
    }
    return { connected: false };
  }
// Endpoint pour se déconnecter
  @Post('logout')
  logout(@Request() req) {
    req.session.destroy();
    return { success: true };
  }
}
