# Size Chart Schema - Setup & Migration Guide

## Overview

The SizeChart model is designed for the MVP of the Size Chart Shopify App. It stores size chart data with flexible JSON table structure and condition-based visibility (ALL products or by TAG).

## Schema Design

### SizeChart Model

```prisma
model SizeChart {
  id            String   @id @default(cuid())      # Unique identifier
  shop          String                              # Shopify shop domain
  title         String                              # Chart title (e.g., "Men's Sizes")
  description   String?                             # Optional description
  table         Json                                # JSON table data
  conditionType String   @default("ALL")            # "ALL" | "TAG"
  tagValue      String?                             # Tag for TAG condition type
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([shop])
  @@index([shop, conditionType])
}
```

## Schema Field Details

| Field | Type | Default | Purpose |
|-------|------|---------|---------|
| `id` | String | CUID | Unique identifier (auto-generated) |
| `shop` | String | - | Shopify shop domain for multi-tenancy |
| `title` | String | - | Display name of the size chart |
| `description` | String? | null | Optional descriptive text |
| `table` | Json | - | Flexible JSON structure for chart data |
| `conditionType` | String | "ALL" | Visibility scope: "ALL" or "TAG" |
| `tagValue` | String? | null | Product tag (required when conditionType="TAG") |
| `createdAt` | DateTime | now() | Timestamp of creation |
| `updatedAt` | DateTime | now() | Auto-updated timestamp |

## Migration Steps

### Step 1: Generate Migration

```bash
npx prisma migrate dev --name add_size_chart
```

This will:
1. Create the migration file in `prisma/migrations/`
2. Apply the migration to dev.sqlite
3. Regenerate Prisma Client types

### Step 2: Verify Migration

```bash
npx prisma migrate status
```

### Step 3: Production Deployment

For production, use:

```bash
npx prisma migrate deploy
```

This is already included in the `setup` npm script:

```bash
npm run setup
```

Or manually:

```bash
prisma generate && prisma migrate deploy
```

## Running Migrations

### Development

```bash
# Create and apply new migration
npx prisma migrate dev --name <migration_name>

# View migration status
npx prisma migrate status

# Reset database (caution: destructive)
npx prisma migrate reset
```

### Production

```bash
# Apply pending migrations
npx prisma migrate deploy

# View migration history
npx prisma migrate status

# Resolve deployment failures
npx prisma migrate resolve --rolled-back <migration_name>
```

## Prisma Client Setup in Remix

The app already has a production-ready Prisma Client singleton in `app/db.server.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

declare global {
  var prismaGlobal: PrismaClient;
}

if (process.env.NODE_ENV !== "production") {
  if (!global.prismaGlobal) {
    global.prismaGlobal = new PrismaClient();
  }
}

const prisma = global.prismaGlobal ?? new PrismaClient();

export default prisma;
```

### Using in Route Handlers

```typescript
import prisma from "~/db.server";

export async function loader({ request }) {
  const sizeCharts = await prisma.sizeChart.findMany({
    where: { shop: "example.myshopify.com" }
  });
  return json(sizeCharts);
}

export async function action({ request }) {
  if (request.method === "POST") {
    const sizeChart = await prisma.sizeChart.create({
      data: {
        shop: "example.myshopify.com",
        title: "Men's Clothing",
        table: { /* table data */ },
      }
    });
    return json(sizeChart);
  }
}
```

### Using in Services

See `app/services/sizeChart.server.ts` for complete service layer with helper functions:

```typescript
import { createSizeChart, getSizeChartsByShop, updateSizeChart } from "~/services/sizeChart.server";

// Create
const chart = await createSizeChart({
  shop: "example.myshopify.com",
  title: "Women's Sizes",
  table: { headers: ["Size", "Bust"], rows: [] },
});

// Read
const charts = await getSizeChartsByShop("example.myshopify.com");

// Update
const updated = await updateSizeChart(chart.id, { title: "New Title" });
```

## Data Validation

### Validation Rules

1. **shop**: Required, non-empty string
2. **title**: Required, non-empty string
3. **table**: Required, non-empty JSON object
4. **conditionType**: Must be "ALL" or "TAG"
5. **tagValue**: 
   - Required if conditionType = "TAG"
   - Must be null if conditionType = "ALL"

### Example Table Structure

```json
{
  "headers": ["Size", "Chest", "Length", "Sleeve"],
  "rows": [
    { "size": "XS", "chest": "32-34", "length": "27.5", "sleeve": "31" },
    { "size": "S", "chest": "34-36", "length": "28", "sleeve": "31.5" },
    { "size": "M", "chest": "38-40", "length": "29", "sleeve": "32.5" }
  ]
}
```

## Types

TypeScript types are defined in `app/types/sizeChart.ts`:

```typescript
export type ConditionType = "ALL" | "TAG";

export interface CreateSizeChartInput {
  shop: string;
  title: string;
  description?: string;
  table: SizeChartTable;
  conditionType?: ConditionType;
  tagValue?: string | null;
}

export interface UpdateSizeChartInput {
  title?: string;
  description?: string | null;
  table?: SizeChartTable;
  conditionType?: ConditionType;
  tagValue?: string | null;
}
```

## Indexing Strategy

The schema includes two indexes for optimal query performance:

```prisma
@@index([shop])                    # For shop-specific queries
@@index([shop, conditionType])     # For filtered queries by condition
```

These enable efficient queries:
- `getSizeChartsByShop(shop)`
- `getSizeChartsByCondition(shop, conditionType)`

## Handling App Uninstall

When a merchant uninstalls the app, delete their size charts:

```typescript
import { deleteSizeChartsByShop } from "~/services/sizeChart.server";

// In webhooks.app.uninstalled.tsx or similar
export async function handleUninstall(shop: string) {
  const deletedCount = await deleteSizeChartsByShop(shop);
  console.log(`Deleted ${deletedCount} size charts for ${shop}`);
}
```

## Future Enhancements

For future versions (post-MVP):
- Add product/collection targeting (requires separate Product/Collection models)
- Add Theme App Extension for storefront display
- Implement version history/audit logging
- Add soft deletes for recovery
- Migrate from SQLite to PostgreSQL for production

## References

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Prisma SQLite Adapter](https://www.prisma.io/docs/orm/overview/databases/sqlite)
- [Remix Server-Only Code](https://remix.run/docs/en/main/guides/server-only-code)
- [Shopify App Session Storage with Prisma](https://github.com/Shopify/shopify-app-node/tree/main/packages/shopify-app-session-storage-prisma)
