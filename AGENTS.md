# AGENTS.md — Euphoria Underwear

## Project Overview

E-commerce de lencería femenina con dos componentes:
- **Frontend**: Next.js 14 (App Router), React 19, TypeScript, Zustand, Tailwind CSS
- **Backend**: Spring Boot 3.3.5, Java 21, MySQL, JWT, MercadoPago

---

## Build & Test Commands

### Backend (Java/Spring)

```bash
cd euphoria-backend

# Build
mvn clean package -DskipTests

# Run application
mvn spring-boot:run

# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=AuthIntegrationTest

# Run specific test method
mvn test -Dtest=AuthIntegrationTest#testAdminLoginSuccess

# Run tests with coverage
mvn test -Djacoco.skip=false
```

### Frontend (Next.js)

```bash
cd euphoria-frontend

# Development
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Run linter on specific file
npm run lint -- --fix path/to/file.ts

# Type check
npx tsc --noEmit
```

---

## Code Style Guidelines

### General Conventions

- **Language**: Spanish comments and user-facing messages, English code
- **Line length**: Max 120 characters
- **Indentation**: 4 spaces (no tabs)
- **EOF**: Always with newline

---

### Frontend (TypeScript/Next.js)

#### Naming Conventions

```typescript
// Variables, functions: camelCase
const userName = 'John';
function getUserById(id: number) {}

// Components: PascalCase
function ProductCard() {}
function CartButton() {}

// Constants: UPPER_SNAKE_CASE
const API_BASE_URL = '/api';
const MAX_ITEMS = 100;

// Interfaces/Types: PascalCase, with "I" prefix optional
interface Product {
  id: number;
  name: string;
}

type CartItem = {
  product: Product;
  quantity: number;
};

// Enums: PascalCase, values UPPER_SNAKE
enum OrderStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
}
```

#### Imports

```typescript
// Absolute imports with @ alias (preferred)
import { Product } from '@/types';
import { useCartStore } from '@/store/useCartStore';

// Relative imports for sibling modules
import { formatPrice } from '../utils/format';
import { Button } from './Button';

// Group imports: external → alias → relative
import { useState, useEffect } from 'react';
import axios from 'axios';
import type { Product } from '@/types';
import { Button } from './components';
```

#### Components

```typescript
// Use function components with explicit props
interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  // Hooks first, then logic, then render
  const [isLoading, setIsLoading] = useState(false);
  
  const handleAdd = () => {
    setIsLoading(true);
    onAddToCart?.(product);
  };
  
  return (
    <div className="card">
      <h2>{product.name}</h2>
    </div>
  );
}
```

#### State Management (Zustand)

```typescript
interface CartStore {
  items: CartItem[];
  addItem: (product: Product, quantity: number) => void;
  removeItem: (productId: number) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity) => {
        const { items } = get();
        // ... implementation
      },
    }),
    { name: 'cart-storage' }
  )
);
```

#### Error Handling

```typescript
// Use try/catch with async/await
async function fetchProducts() {
  try {
    const response = await api.getProducts();
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error; // Re-throw for caller to handle
  }
}

// Handle in UI
const handleSubmit = async () => {
  try {
    await fetchProducts();
    toast.success('Productos cargados');
  } catch (error) {
    toast.error('Error al cargar productos');
  }
};
```

---

### Backend (Java/Spring)

#### Naming Conventions

```java
// Classes: PascalCase
public class ProductService { }
public class AuthController { }

// Methods: camelCase
public ProductDTO getProductById(Long id) { }
public void deleteProduct(Long id) { }

// Variables: camelCase
private ProductRepository productRepository;
private final ObjectMapper objectMapper;

// Constants: UPPER_SNAKE_CASE
private static final String DEFAULT_SORT = "createdAt";
public static final int DEFAULT_PAGE_SIZE = 20;

// Enums: PascalCase
public enum OrderStatus {
    PENDING, COMPLETED, CANCELLED
}
```

#### Project Structure

```
src/main/java/com/euphoria/
├── controller/    # REST endpoints
├── service/       # Business logic
├── repository/    # Data access (JPA)
├── entity/        # Domain models
├── dto/           # Data transfer objects
├── exception/     # Custom exceptions
├── security/      # JWT, filters
├── config/        # Spring configuration
└── bootstrap/     # Data initialization
```

#### Imports

```java
// Group order: java → javax → spring → lombok → other
import java.math.BigDecimal;
import java.util.List;

import javax.persistence.EntityNotFoundException;

import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import com.euphoria.dto.ProductDTO;
import com.euphoria.entity.Product;
```

#### Annotations

```java
@Service
@RequiredArgsConstructor  // Lombok: constructor injection
@Slf4j                      // Lombok: logging
public class ProductService {
    
    private final ProductRepository productRepository;
    
    @Transactional(readOnly = true)  // Always specify readOnly
    public ProductDTO getProductById(Long id) {
        return productRepository.findById(id)
            .map(this::convertToDTO)
            .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
    }
    
    @Transactional
    public ProductDTO createProduct(CreateProductDTO dto) {
        // ... implementation
    }
}
```

#### Builder Pattern

```java
// Use builder for object construction
Product product = Product.builder()
    .name(dto.getName())
    .slug(generateSlug(dto.getName()))
    .price(dto.getPrice())
    .stock(dto.getStock())
    .active(true)
    .build();

// DTOs also use builder
return ProductDTO.builder()
    .id(product.getId())
    .name(product.getName())
    .price(product.getPrice())
    .build();
```

#### Exception Handling

```java
// Custom exceptions in exception/ package
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}

public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}

// Global exception handler
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleNotFound(NotFoundException e) {
        return ResponseEntity.notFound().build();
    }
    
    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadRequest(BadRequestException e) {
        return ResponseEntity.badRequest().build();
    }
}
```

#### Logging

```java
// Use SLF4J with structured logging
log.info("✅ Producto creado: {} (ID: {})", product.getName(), product.getId());
log.warn("⚠️  Error al parsear JSON para producto {}: {}", product.getId(), e.getMessage());
log.error("❌ Error al procesar orden: {}", e.getMessage(), e);
```

---

## Testing Patterns

### Backend (JUnit 5 + Spring Test)

```java
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthIntegrationTest {
    
    @Autowired
    private MockMvc mockMvc;
    
    @Test
    void testAdminLoginSuccess() throws Exception {
        // Given
        User admin = User.builder()
            .email("admin@test.com")
            .password(passwordEncoder.encode("Admin123!"))
            .role(UserRole.ADMIN)
            .build();
        
        // When & Then
        mockMvc.perform(post(LOGIN_ENDPOINT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.token").isNotEmpty());
    }
}
```

---

## Database

- **Engine**: MySQL 8
- **Migrations**: Flyway (db/migration/)
- **Soft deletes**: Use `active` boolean field, never physically delete

---

## Docker

```bash
# Run full stack
docker-compose up -d

# Run only database
docker-compose up -d mysql

# View logs
docker-compose logs -f backend
```