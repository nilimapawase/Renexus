# Codebase Migration Log

## Overview
This document tracks the migration of the codebase from the monorepo structure to the new organized structure.

## Migration Plan

### 1. Frontend Migration (apps/web → frontend/)

#### Directory Structure Changes
```
apps/web/                  → frontend/
├── src/                   → src/
│   ├── components/        → components/
│   ├── pages/            → pages/
│   ├── styles/           → (merge into components)
│   ├── lib/              → utils/
│   └── types/            → (merge into respective components)
├── public/               → public/
├── next.config.js        → (convert to vite.config.ts)
└── tailwind.config.js    → tailwind.config.js
```

#### Key Changes
1. Convert Next.js to Vite
2. Reorganize components by feature
3. Move API calls to services/
4. Create dedicated contexts/ directory
5. Update import paths

### 2. Backend Migration (apps/api → backend/)

#### Directory Structure Changes
```
apps/api/                 → backend/
├── src/                  → src/
│   ├── controllers/      → controllers/
│   ├── middleware/       → middlewares/
│   ├── models/          → models/
│   ├── routes/          → routes/
│   ├── services/        → services/
│   ├── utils/           → utils/
│   └── app.ts           → index.ts
├── prisma/              → (move to root level)
└── package.json         → package.json
```

#### Key Changes
1. Reorganize by feature
2. Move Prisma to root level
3. Update import paths
4. Consolidate configuration

## File Migration Log

### Frontend Files

| Original Path | New Path | Status | Notes |
|--------------|----------|--------|-------|
| apps/web/src/pages/* | frontend/src/pages/* | Pending | Convert from Next.js to React Router |
| apps/web/src/components/* | frontend/src/components/* | Pending | Reorganize by feature |
| apps/web/src/lib/* | frontend/src/utils/* | Pending | Consolidate utilities |
| apps/web/src/types/* | frontend/src/types/* | Pending | Move to respective components |

### Backend Files

| Original Path | New Path | Status | Notes |
|--------------|----------|--------|-------|
| apps/api/src/controllers/* | backend/src/controllers/* | Pending | Reorganize by feature |
| apps/api/src/middleware/* | backend/src/middlewares/* | Pending | Consolidate middleware |
| apps/api/src/models/* | backend/src/models/* | Pending | Update model structure |
| apps/api/src/routes/* | backend/src/routes/* | Pending | Reorganize routes |

## Next Steps

1. Create new directory structure
2. Move files to new locations
3. Update import paths
4. Convert Next.js to Vite
5. Update configuration files
6. Test the application
7. Clean up old directories

## Notes
- Keep track of all import path changes
- Test thoroughly after each major change
- Document any breaking changes
- Maintain git history where possible 