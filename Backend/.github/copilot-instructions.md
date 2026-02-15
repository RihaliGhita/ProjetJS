# Copilot / AI Agent Instructions for BookStore

**Purpose**: Guide AI coding agents to be immediately productive in this full-stack e-book store application.

## Quick Repository Summary

This is a **two-part full-stack project**:
- **Backend** (`Backend/book-store-backend/`): NestJS + TypeORM + PostgreSQL REST API
- **Frontend** (`BookStore_Frontend/`): Vanilla JavaScript (no build system, static HTML/CSS/JS)

The backend provides REST endpoints for books, users, authentication, cart, orders, and payments. The frontend consumes these APIs and manages shopping cart state with `localStorage`.

---

## High-Level Architecture

### Backend (NestJS Modular Structure)

The backend follows NestJS best practices with **feature modules**. Each domain has its own folder with:
- `*.module.ts` — Module definition (imports TypeOrmModule for entities)
- `*.controller.ts` — HTTP endpoints (@Get, @Post, etc.)
- `*.service.ts` — Business logic (@Injectable)
- `Entities/` — TypeORM entity definitions

**Key modules** (in `src/`):
- **Books** — Book catalog (GET `/books`, search, filter)
- **Users** — User registration & profile (uses bcrypt for password hashing)
- **Auth** — Login/register with bcrypt + email validation
- **Cart** — Shopping cart items (linked to Books via TypeORM relations)
- **Orders** — Order creation and history (OrderItem references both Book and Order)
- **Checkout** — Payment processing (Payment entity with OneToOne relationship to Order)
- **Library** — User's purchased books (LibraryItem links User to Book)

**Database**: PostgreSQL (configured in [src/app.module.ts](src/app.module.ts#L18) with hardcoded credentials — change before production):
- Host: `localhost`, Port: `5432`, User: `postgres`, DB: `BookStore`
- `synchronize: true` enables auto-schema sync in dev (disable in production)

### Entity Relationships

```
Book (entity: title, author, category, price, coverImage, pdfUrl, available)
  ├─ OneToMany → CartItem
  ├─ OneToMany → OrderItem
  └─ OneToMany → LibraryItem

User (entity: firstName, lastName, email, password, phone)
  ├─ OneToMany → Order
  └─ OneToMany → LibraryItem

Order (entity: userId, totalAmount, status, createdAt)
  ├─ OneToMany → OrderItem
  └─ OneToOne → Payment

OrderItem (entity: orderId, bookId, quantity, price)

Payment (entity: cardType, cardLast4Digits, amount, status)
  └─ OneToOne → Order

Cart (entity: userId)
  └─ OneToMany → CartItem

CartItem (entity: cartId, bookId, quantity)

Library (entity: userId)
  └─ OneToMany → LibraryItem

LibraryItem (entity: libraryId, bookId, purchaseDate)
```

### Frontend (Vanilla JS)

- **No build system** — files are served directly; use `Live Server` or `python -m http.server` for local dev
- **State management**: Cart stored in `localStorage` (key: `"cart"`)
- **DOM-driven**: Controllers directly manipulate HTML elements by ID
- **Service layer**: [BookService.js](src/Sevices/BookService.js) fetches from backend API (hardcoded `API_URL = "http://localhost:3000"`)
- **Pages**:
  - `Dashboard.html` — Main catalog with search, category filters, cart sidebar
  - `auth.html` — Login form
  - `register.html` — Registration form
  - `chekout.html` — Cart review and payment (note: filename typo "chekout")
  - `Orders.html` — Order history
  - `Profil.html` — User profile
  - `panier.html` — Dedicated cart page

---

## Critical Developer Workflows

### Backend

**Install & Setup**
```bash
cd Backend/book-store-backend
npm install
# Ensure PostgreSQL is running on localhost:5432 with BookStore database
```

**Start Development**
```bash
npm run start:dev  # Watches for changes (recommended)
# Or: npm run start (one-time run)
```

**Testing**
```bash
npm run test            # Unit tests
npm run test:e2e        # End-to-end tests (configured in test/jest-e2e.json)
npm run test:cov        # Coverage report
```

**Build & Deploy**
```bash
npm run build           # Compiles TypeScript to dist/
npm run start:prod      # Runs compiled dist/main.js (use after build)
```

**Linting & Formatting**
```bash
npm run lint            # ESLint with auto-fix
npm run format          # Prettier formatting
```

### Frontend

**Start Development**
```bash
# Option 1: Use VS Code Live Server extension (right-click HTML file → Open with Live Server)
# Option 2: Python server
python -m http.server 5500  # Then open http://localhost:5500/BookStore_Frontend/src/view/Dashboard.html
# Option 3: Node serve
npx serve BookStore_Frontend/src/view/
```

**No build step required** — edit files in `src/` and refresh browser to see changes.

---

## Project-Specific Conventions & Patterns

### 1. **NestJS Module Pattern**
Every feature module follows:
```typescript
// *.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Entity } from './Entities/entity.ts';
import { ServiceClass } from './service.ts';
import { ControllerClass } from './controller.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Entity])],
  providers: [ServiceClass],
  controllers: [ControllerClass],
})
export class FeatureModule {}
```

### 2. **Service Dependency Injection**
Always inject repositories in service constructors:
```typescript
constructor(
  @InjectRepository(Book)
  private readonly bookRepository: Repository<Book>,
) {}
```

### 3. **Entity Definitions**
Use decorators for columns and relationships:
```typescript
@Entity()
export class MyEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => RelatedEntity, rel => rel.myEntity)
  relations: RelatedEntity[];
}
```

### 4. **Controller Patterns**
- Use `@Controller('path')` at class level
- Methods map to HTTP verbs: `@Get()`, `@Post()`, `@Put()`, `@Delete()`
- Inject service in constructor for business logic

```typescript
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  getAllBooks() { return this.booksService.findAll(); }

  @Get(':id')
  getBookById(@Param('id') id: number) { return this.booksService.findOne(+id); }

  @Get('search/query')
  searchBooks(@Query('q') keyword: string) { return this.booksService.search(keyword); }
}
```

### 5. **Error Handling (Backend)**
- Throw `UnauthorizedException`, `NotFoundException`, `BadRequestException` from `@nestjs/common`
- Services typically throw `Error` or `UnauthorizedException` with descriptive messages (French preferred for user-facing text)

### 6. **Authentication & Security**
- **Password hashing**: Always use `bcrypt` (imported in auth.service.ts and users.service.ts)
  ```typescript
  const hashedPassword = await bcrypt.hash(password, 10);
  const isMatch = await bcrypt.compare(password, hashedPassword);
  ```
- **Email validation**: Simple regex in frontend; backend should validate
- **Frontend auth stub**: [auth.js](../BookStore_Frontend/src/controller/auth.js) currently hardcodes credentials — will be replaced with API calls

### 7. **Frontend Cart State**
- Cart lives in `localStorage` under key `"cart"` as JSON array of objects: `[{ id, title, author, price, cover, quantity }]`
- When items are added/removed, always call `localStorage.setItem("cart", JSON.stringify(cart))`
- Always parse on load: `const cart = JSON.parse(localStorage.getItem("cart")) || []`

### 8. **Frontend DOM ID Conventions**
Key selectors in dashboard and checkout pages (do not rename without updating controllers):
- `#booksGrid` — Main books container
- `#cartBtn` — Open cart sidebar
- `#cartSidebar` — Sliding cart panel
- `#cartItems` — Cart items list
- `#cartTotal` — Total price display
- `#cartCount` — Item count badge
- `#searchInput` — Search input field
- Category filter buttons use `data-category` attribute

### 9. **Naming Conventions**
- **Backend**: PascalCase for classes/entities (e.g., `BooksService`, `User`), camelCase for methods/properties
- **Frontend**: camelCase for JS (e.g., `addToCart`), kebab-case for CSS classes (e.g., `cart-item`, `btn-primary`)
- **Database columns**: Prefer camelCase (e.g., `cardLast4Digits`, `coverImage`)
- **UI text**: French labels (livre, auteur, prix, panier, etc.) — keep consistent

### 10. **API Endpoint Conventions**
All backend endpoints are prefixed with `/api/` route prefix (implicitly through controller routes):
- `GET /books` — Fetch all books
- `GET /books/:id` — Fetch single book
- `GET /books/search/query?q=keyword` — Search books
- `POST /auth/register` — Register user
- `POST /auth/login` — Login user
- `POST /cart` — Add to cart
- `POST /orders` — Create order
- `POST /checkout/pay` — Process payment

---

## Integration Points & External Dependencies

### Backend Dependencies
- **NestJS 11**: Core framework (`@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`)
- **TypeORM 0.3**: ORM for PostgreSQL
- **PostgreSQL** (pg driver): Database
- **bcrypt**: Password hashing
- **Jest**: Testing framework
- **ESLint + Prettier**: Code quality

### Frontend Dependencies
- **No npm dependencies** — pure HTML/CSS/JavaScript
- **API endpoint**: `http://localhost:3000` (hardcoded in [BookService.js](../BookStore_Frontend/src/Sevices/BookService.js))

### CORS & Development
- Backend must allow CORS for frontend requests from `http://localhost:*`
- (Not explicitly configured in AppModule — may need to add if testing across origins)

---

## Common Debugging Tips

### Backend Issues
1. **"Cannot find module" errors**: Check `tsconfig.json` for path aliases; NestJS uses `@nestjs/*` convention
2. **Database connection fails**: Verify PostgreSQL is running; check credentials in [app.module.ts](src/app.module.ts)
3. **Entity not found**: Ensure `@Entity()` decorator is applied and entity is registered in TypeOrmModule imports
4. **Middleware/pipe issues**: Check decorator order (@Controller, @Get, @Param, etc.)

### Frontend Issues
1. **404 on fetch**: Verify backend is running on `http://localhost:3000`; check CORS headers
2. **Cart not persisting**: Check browser DevTools → Application → localStorage for `"cart"` key
3. **DOM element not found**: Verify element IDs match selectors in controller files (case-sensitive)
4. **Module import errors**: This project has no bundler; use `import ... from './path.js'` (include `.js` extension)

---

## Examples of AI Agent Prompts for This Codebase

1. **"Implement a `search()` method in [BooksService](src/Books/books.service.ts) that filters books by title, author, or category using TypeORM's ILike operator."**
2. **"Add a `PUT /books/:id` endpoint in [BooksController](src/Books/books.controller.ts) to update book details (title, price, availability)."**
3. **"Create a [Cart entity and CartService](src/cart/) to manage cart operations with database persistence (not just localStorage)."**
4. **"Implement user registration validation in [AuthService](src/auth/auth.service.ts): email uniqueness check, password strength requirements."**
5. **"Fix the frontend Dashboard to load books from the backend API instead of hardcoded data; update [dashboard.js](../BookStore_Frontend/src/controller/dashboard.js) to fetch from [BookService](../BookStore_Frontend/src/Sevices/BookService.js)."**
6. **"Add role-based access control (RBAC) to backend: create an `@IsAdmin()` guard and restrict Order and User endpoints to admin users."**

---

## Production Checklist

- [ ] Remove hardcoded PostgreSQL credentials from [app.module.ts](src/app.module.ts); use environment variables
- [ ] Set `synchronize: false` in TypeORM config (use migrations instead)
- [ ] Add CORS configuration to AppModule for frontend domain
- [ ] Replace frontend auth stub with real API calls
- [ ] Implement JWT tokens for authenticated endpoints
- [ ] Add input validation using NestJS pipes (e.g., @IsEmail, @MinLength)
- [ ] Configure error handling middleware for user-friendly error responses
- [ ] Set up CI/CD (GitHub Actions) to run tests on push
- [ ] Add database backups and monitoring

---

## Additional Notes

- **File structure note**: Frontend has a typo in folder name `Sevices/` (should be `Services/`)
- **Entity relations**: Ensure all OneToMany/OneToOne decorators have back-references (e.g., `cartItem => cartItem.book`)
- **Test files**: Every feature has `.spec.ts` files; extend these when adding endpoints
- **Database schema**: Schema auto-generates in dev mode; review generated tables in PostgreSQL after first run
