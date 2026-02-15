import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import session from 'express-session'; // Utilise cette syntaxe d'import
import * as express from 'express';
import { join } from 'path'; // Import standard, pas win32

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. SESSION EN PREMIER
  app.use(
    session({
      secret: 'votre_secret_session',
      resave: false,
      saveUninitialized: false,
      cookie: { 
        secure: false, // false car tu es en HTTP (localhost)
        httpOnly: true, 
        maxAge: 3600000 
      },
    }),
  );

  // 2. CORS CONFIGURÉ CORRECTEMENT
  app.enableCors({
   origin: 'http://127.0.0.1:5501',
    methods:'GET,POST, PUT,DELETE,OPTIONS',
  allowedHeaders:'Content-Type,Authorization',
    credentials: true, // INDISPENSABLE pour accepter les cookies de session
  });

  // 3. FICHIERS STATIQUES (Utilise process.cwd() pour pointer la racine réelle)
  app.use('/uploads/covers', express.static(join(process.cwd(), 'uploads/covers')));
  app.use('/uploads/pdfs', express.static(join(process.cwd(), 'uploads/pdfs')));

  await app.listen(3000);
}
bootstrap(); // Pas de "void" devant