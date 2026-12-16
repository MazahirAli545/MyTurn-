# Configuration

Developer notes and environment templates for the MyTurn project foundation. This folder holds documentation and templates only — no runtime configuration or secrets.

- `development-notes.md` - conventions, workflows, and how the pieces fit together.
- `environment-templates.md` - the canonical environment variables for the Backend, Frontend, and Admin Panel.

Copy the real values into `Backend/.env`, `Frontend/.env`, and `AdminPanel/.env` (all git-ignored). Never commit secrets. For end-to-end setup (database, Prisma migrate/seed, startup, mobile builds), see the [root README](../README.md).
