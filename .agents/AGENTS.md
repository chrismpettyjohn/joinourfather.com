# ParishHaven Development Guidelines & Rules

This project follows a strict set of architectural rules and design patterns for data transfer objects (DTOs), API response structures ("Wires"), database repositories, and type sharing. All future modifications must adhere to these guidelines.

---

## 1. Request Inputs & DTO Validation
- **Classes & Validation**: All incoming request bodies and inputs must use dedicated DTO classes (e.g., `AuthRegisterInputDTO`) decorated with validation decorators from `class-validator` and transformation decorators from `class-transformer`.
- **Interface Implementation**: Request DTO classes must implement the corresponding structural type/interface defined in the `@parishhaven/types` library (e.g., `export class AuthRegisterInputDTO implements AuthRegisterInput`).
- **User Injection**: Use the custom NestJS parameter decorator `@GetUser()` to inject the authenticated user directly into controller endpoints rather than parsing it from `@Req()`.

---

## 2. API Responses ("Wires") & Generic Pagination
- **Direct Wires**: Controller endpoints must return clean "Wire" DTOs (e.g., `UserWireDTO`, `ParishWireDTO`) or arrays of them (`UserWireDTO[]`). Do not wrap them in inconsistent custom wrapper objects.
- **DTO Mapping**: Conversion from database entities to wires must be handled via static `fromEntity(...)` methods defined directly on the respective Wire DTO classes (e.g., `ParishWireDTO.fromEntity(parish)`). Controllers must not contain manual entity-to-wire mapping code.
- **Generic Pagination**: All paginated responses must use the generic `PaginatedWire<T>` interface from `@parishhaven/types`. Do not define custom paginated wrapper DTO classes (such as `PaginatedParishWireDTO` or `PaginatedPostWireDTO`).
  - Example: `Promise<PaginatedWire<ParishWireDTO>>`

---

## 3. Database Layer & Custom Repositories
- **Base Repository**: All database access must go through custom repository classes extending the generic `BaseRepository` class (`apps/api/src/database/repositories/base.repository.ts`).
- **No Direct TypeORM Generic Injection**: Avoid injecting `@InjectRepository(Entity) Repository<Entity>` directly. Instead, register the custom repositories (e.g., `UserRepository`, `ParishRepository`) globally in the `DatabaseModule` and inject them directly by class type.
- **Service Simplification (No CRUD Services)**: Do not create separate Service classes that only perform basic CRUD operations.
  - Delete purely CRUD-based services (like `UserService` or `PostService`) and have their controllers call the custom repositories directly.
  - Custom queries and paginated retrievals (`getFeed`, `findAllPaginated`) must be implemented as methods directly inside the custom repository classes.


---

## 4. Typings & Shared Libraries
- **Types Library**: The shared package `libs/types` defines all the system's structural types (e.g., input models, Wires). Ensure all files inside the library are exported via the barrel file `libs/types/src/index.ts`.
- **SDK Library**: The client-side SDK (`libs/sdk`) must align precisely with the controller endpoints' return type signatures (consuming the correct Wire structures and generic `PaginatedWire` layouts).
- **Express Request Extensions**: Custom request interfaces (e.g., `RequestWithUser`, `AuthenticatedRequest`) must reside in the root declaration file of the API project: `apps/api/src/app.d.ts`. Do not place them in arbitrary module or types folders.
