# Development Notes

## Principles
- Server is the source of truth; the client renders and reconciles.
- Feature-based frontend, modular NestJS backend, clean architecture, dependency injection.
- TypeScript strict mode on both sides.
- No business logic in the foundation phase; use placeholders.

## Branching
- Trunk-based with short-lived feature branches; protected main; all merges reviewed and green.

## Adding a frontend feature
1. Create `Frontend/src/features/<feature>/` with `screens/`, `hooks/`, `services/`, `state/`.
2. Register screens in the relevant navigator under `Frontend/src/navigation/`.
3. Fetch through the API service layer and TanStack Query; keep screens thin.

## Adding a backend module
1. Implement `Backend/src/modules/<module>/<module>.module.ts` with controllers, services, DTOs, and repositories.
2. Import the module into `AppModule`.
3. Access the database through the shared `PrismaService`; validate input with DTOs and Class Validator.

## Realtime
- Rooms are per provider. On connect/reconnect the client requests a snapshot and reconciles.
- The realtime gateway foundation carries no business events yet.

## Verification
- Frontend: `npm run typecheck`, `npm run lint`.
- Backend: `npm run typecheck`, `npm run lint`, `npm run build`.
