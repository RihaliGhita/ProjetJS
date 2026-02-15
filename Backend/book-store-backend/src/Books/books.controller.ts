import { Controller, Get, Post, Param, Query, UseInterceptors, UploadedFiles, Body, BadRequestException, Patch, Delete } from '@nestjs/common';
import { BooksService } from './books.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}
  @Post('upload')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'cover', maxCount: 1 },
      { name: 'pdf', maxCount: 1 },
    ], {
      storage: diskStorage({
        destination: (req, file, cb) => {
          // Dossier différent selon le type de fichier
          const dest = file.fieldname === 'pdf' ? './uploads/pdfs' : './uploads/covers';
          cb(null, dest);
        },
        filename: (req, file, cb) => {
          // Générer un nom unique : titre-timestamp.extension
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      }),
  )
  async uploadBook(
    @UploadedFiles() files: { cover?: Express.Multer.File[], pdf?: Express.Multer.File[] },
    @Body() body: any,
  ) {
    if (!files.cover || !files.pdf) {
    throw new BadRequestException('La couverture et le PDF sont requis');
  }
    const bookData = {
      ...body,
    cover: files.cover[0].filename, // On stocke juste le nom du fichier
    pdf: files.pdf[0].filename,
    price: parseFloat(body.price), // Conversion car FormData envoie du texte
      };
    return this.booksService.create(bookData);
  }

  @Get()
  getAllBooks() {
    return this.booksService.findAll();
  }

  @Get(':id')
  getBookById(@Param('id') id: number) {
    return this.booksService.findOne(+id);
  }

  @Get('search/query')
  searchBooks(@Query('q') keyword: string) {
    return this.booksService.search(keyword);
  }
  @Delete(':id')
remove(@Param('id') id: string) {
  return this.booksService.remove(+id);
}

@Patch(':id')
@UseInterceptors(FileFieldsInterceptor([{ name: 'cover', maxCount: 1 }, { name: 'pdf', maxCount: 1 }], /* ... config storage ... */))
update(@Param('id') id: string, @Body() updateData: any, @UploadedFiles() files: any) {
  // Logique pour mettre à jour les fichiers si présents
  return this.booksService.update(+id, updateData, files);
}
}
