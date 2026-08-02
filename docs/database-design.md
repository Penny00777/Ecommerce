# Database Design Specification

We use PostgreSQL as our core relational database, managed via Prisma ORM for schema migration and type-safe query building.

## ERD Overview (Auth Module)

```mermaid
erDiagram
    User {
        string id PK
        string email UK
        string passwordHash
        string name
        enum role
        boolean isVerified
        string verificationToken
        string resetToken
        datetime resetTokenExpires
        datetime createdAt
        datetime updatedAt
    }
    RefreshToken {
        string id PK
        string token UK
        string userId FK
        datetime expiresAt
        datetime createdAt
    }
    
    User ||--o{ RefreshToken : "owns"
```

## Schema Definitions

### 1. User Table
Stores registered shoppers and administrators.
- `id` (UUID, Primary Key): Unique identifier.
- `email` (String, Unique): Indexed for O(1) query lookups during sign-in.
- `passwordHash` (String): Securely hashed via bcrypt (12 rounds). Plain text passwords are never stored.
- `role` (Enum: `USER`, `ADMIN`): Default is `USER`.
- `isVerified` (Boolean): Verification status of user account.
- `verificationToken` / `resetToken` (String, Optional): Token used for verification/reset flows.
- `resetTokenExpires` (DateTime, Optional): Expiration timestamp for reset token.

### 2. RefreshToken Table
Tracks active sessions for Refresh Token Rotation (RTR).
- `id` (UUID, Primary Key): Unique identifier.
- `token` (String, Unique): Secure cryptographically random JWT string stored in database.
- `userId` (UUID, Foreign Key): Cascade deletes refresh sessions if user account is deleted.
- `expiresAt` (DateTime): Ensures session invalidation.

## Performance & Optimization Indexes
- Implicit indexes are created on `User(email)` and `RefreshToken(token)` to ensure high-performance auth queries.
