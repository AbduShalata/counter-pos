# Counter POS

A full-stack **Point of Sale (POS) & Inventory Management** web application built with **ASP.NET Core 8**, **Entity Framework Core (SQLite)**, and **React 18 + TypeScript + Vite**.

Designed as a clean, plug-and-play portfolio project with zero external database setup and no authentication barrier—clone, run two commands, and test the full retail checkout, stock control, and sales history workflow immediately.

---

## Key Features

### 1. POS Checkout Screen
- **Fast Product Catalog:** Responsive card grid with live search (name, SKU, description) and category filter pills with item counts.
- **Interactive Shopping Cart:** Add/remove items, adjust quantities via steppers, select payment method (`Card` or `Cash`), and view real-time Subtotal, Tax (`8%`), and Total calculations.
- **Stock Limit Validation:** Out-of-stock products are disabled automatically, and cart quantities cannot exceed available stock (enforced on both client and server).
- **Transactional Checkout & Printable Receipt:** Completing a sale persists the order inside a database transaction, atomically decrements product inventory, and opens a clean print-ready receipt modal (`@media print` formatted).

### 2. Inventory Management Screen
- **Live Stock Overview:** Summary metrics (Total Products, In Stock, Low Stock, Out of Stock) plus a filterable product table showing Name, SKU, Category, Price, Stock Quantity, Low-Stock Threshold, and semantic status badges.
- **Full CRUD with Validation:** Create and edit products via a validated modal form with unique SKU enforcement and real-time updates to the Checkout catalog.
- **Safe Product Deletion:** Delete products with confirmation while preserving historical sales receipts (order line items snapshot product name, SKU, and unit price at checkout).

### 3. Sales History & Overview Screen
- **KPI Summary Cards:** Live **Today's Sales**, **Total Orders** (with gross revenue & average order value), and **Low Stock Items** (with one-click jump into filtered Inventory).
- **Order History & Receipt Lookup:** View all completed orders chronologically and open the full itemized printable receipt for any past sale.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend (`/api`)** | ASP.NET Core 8 Web API, C#, Entity Framework Core 8, SQLite, Swagger / Swashbuckle |
| **Frontend (`/web`)** | React 18, TypeScript 5, Vite 6, Modern CSS (custom design tokens & print stylesheet), Lucide Icons |

---

## Project Structure

```text
counter-pos/
├── api/                          # ASP.NET Core 8 Web API
│   ├── Controllers/              # ProductsController, OrdersController, DashboardController
│   ├── Data/                     # AppDbContext & automatic DbSeeder (12 products, 4 orders)
│   ├── DTOs/                     # Request/response records, validation attributes, error models
│   ├── Middleware/               # Global ExceptionHandlingMiddleware (400 / 404 / 409 / 500)
│   ├── Models/                   # Product, Order, OrderItem entities
│   ├── Services/                 # Business logic & transactional checkout services
│   ├── appsettings.json          # SQLite connection string, TaxRate, CORS origins
│   └── Program.cs                # DI registration, CORS, Swagger, startup DB seeding
├── web/                          # React 18 + TypeScript + Vite SPA
│   ├── src/
│   │   ├── api/                  # Typed fetch client & ApiError handling
│   │   ├── components/           # Sidebar, PosCheckoutView, InventoryView, SalesHistoryView, Modals
│   │   ├── types/                # Shared TypeScript interfaces matching API DTOs
│   │   ├── utils/                # Currency, date/time, and rounding helpers
│   │   ├── App.tsx               # State orchestration & real-time data synchronization
│   │   └── index.css             # High-contrast POS design system + responsive & print styles
│   └── .env.example              # Optional VITE_API_BASE_URL override
├── .gitignore
└── README.md
```

---

## Architecture Notes

- **Layered API Design:** Controllers remain thin HTTP adapters; validation, stock transitions, and calculations live in `Services` (`ProductService`, `OrderService`, `DashboardService`).
- **Atomic Checkout Transactions:** `OrderService.CreateOrderAsync` verifies stock availability and decrements quantities inside an EF Core database transaction before committing the order.
- **Immutable Receipt Snapshots:** `OrderItem` stores `ProductName`, `ProductSku`, and `UnitPrice` at the time of sale with `DeleteBehavior.SetNull` on `ProductId`, ensuring catalog price edits or product deletions never corrupt historical receipts.
- **Automatic Startup Seeding:** On first launch, `DbSeeder.SeedAsync` creates `counterpos.db` and populates 12 cafe/retail products (including In Stock, Low Stock, and Out of Stock examples) and 4 past orders so every screen is immediately populated.
- **Consistent Error Handling:** `ExceptionHandlingMiddleware` maps domain exceptions (`NotFoundException`, `BusinessValidationException`, `ConflictException`) and model validation errors to structured JSON responses.

---

## Screenshots

> Add screenshots of your local instance to `docs/screenshots/` and link them below before publishing.

| POS Checkout & Cart | Printable Receipt Modal |
| :---: | :---: |
| ![POS Checkout Screen](docs/screenshots/pos-checkout.png) | ![Printable Receipt Modal](docs/screenshots/receipt-modal.png) |

| Inventory Management | Sales History & KPIs |
| :---: | :---: |
| ![Inventory Management Screen](docs/screenshots/inventory-management.png) | ![Sales History Screen](docs/screenshots/sales-history.png) |

---

## Getting Started Locally

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/) (v20 or v22 LTS recommended)

### 1. Run the Backend API (`/api`)

```bash
cd api
dotnet restore
dotnet run
```

- The API starts on **`http://localhost:5150`**.
- Interactive Swagger documentation is available at **`http://localhost:5150/swagger`**.
- `counterpos.db` is created and seeded automatically on first startup.

### 2. Run the Frontend Web App (`/web`)

Open a second terminal:

```bash
cd web
npm install
npm run dev
```

- The Vite dev server starts on **`http://localhost:5173`**.
- Open **`http://localhost:5173`** in your browser to start using Counter POS immediately.
- *(Optional)* Copy `web/.env.example` to `web/.env` if you want to point the frontend to a custom API URL.

---

## Switching from SQLite to SQL Server

Counter POS uses **SQLite** by default so anyone can run the repository locally without installing a database engine. All EF Core entity configurations (including explicit `decimal(18, 2)` precision) are already SQL Server–compatible.

To switch to **SQL Server**:

1. Replace the EF Core SQLite package in `/api` with SQL Server:
   ```bash
   cd api
   dotnet remove package Microsoft.EntityFrameworkCore.Sqlite
   dotnet add package Microsoft.EntityFrameworkCore.SqlServer --version 8.0.11
   ```
2. Update `api/Program.cs`:
   ```csharp
   builder.Services.AddDbContext<AppDbContext>(options =>
       options.UseSqlServer(connectionString));
   ```
3. Update `ConnectionStrings:DefaultConnection` in `api/appsettings.json`:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=localhost;Database=CounterPosDb;Trusted_Connection=True;TrustServerCertificate=True;"
   }
   ```
4. *(Recommended for production)* Generate and apply EF Core migrations (`dotnet ef migrations add InitialCreate && dotnet ef database update`) instead of `EnsureCreatedAsync()`.

---

## API Reference Summary

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products` | List products (supports `?search=`, `?category=`, `?stockStatus=`) |
| `GET` | `/api/products/{id}` | Fetch a single product by ID |
| `POST` | `/api/products` | Create a new product (enforces unique SKU) |
| `PUT` | `/api/products/{id}` | Update product details, price, stock, or threshold |
| `DELETE` | `/api/products/{id}` | Delete a product (preserves past order receipts) |
| `GET` | `/api/orders` | List all completed orders (newest first) with line items |
| `GET` | `/api/orders/{id}` | Fetch a single order receipt by ID |
| `POST` | `/api/orders` | Complete a sale, validate & decrement stock transactionally |
| `GET` | `/api/dashboard/summary` | Retrieve Today's Sales, Total Orders, Low Stock count, and Tax Rate |
| `GET` | `/api/health` | Health check endpoint |

---

## License

MIT — free to use, extend, and customize for portfolio or demonstration purposes.
