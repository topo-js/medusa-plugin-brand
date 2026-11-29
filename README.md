# @topo-js/medusa-plugin-brand

Brands for [Medusa](https://medusajs.com) 2.23+: a brand module, one brand per product, a translatable description, and admin and store API routes.

## Install

```bash
npm install @topo-js/medusa-plugin-brand
```

```ts
// medusa-config.ts
module.exports = defineConfig({
  // ...
  plugins: [{ resolve: "@topo-js/medusa-plugin-brand", options: {} }],
});
```

```bash
npx medusa db:migrate
```

## Data model

Table `topojs_brand` (prefixed so it never clashes with your own tables); the entity is `brand`.

| Field         | Type           | Notes                                                                   |
| ------------- | -------------- | ----------------------------------------------------------------------- |
| `id`          | `brand_...`    |                                                                         |
| `title`       | text           | searchable (`q`)                                                        |
| `handle`      | text, unique   | defaults to the title as a slug; lowercase letters, numbers and hyphens |
| `description` | text, nullable | **translatable**: Settings > Translations in the admin                  |
| `logo_url`    | text, nullable |                                                                         |
| `metadata`    | JSON, nullable |                                                                         |

A product has at most one brand; a brand has many products (`product.brand`, `brand.products`), stored in the link table `topojs_product_brand`.

## API

| Route                              | Description                                                                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /admin/brands`                | List. `q`, `id`, `handle`, `limit`, `offset`, `order`, `fields`                                                                              |
| `POST /admin/brands`               | Create `{ title, handle?, description?, logo_url?, metadata? }`                                                                              |
| `GET /admin/brands/:id`            | Retrieve                                                                                                                                     |
| `POST /admin/brands/:id`           | Update (same fields, all optional)                                                                                                           |
| `DELETE /admin/brands/:id`         | Soft delete; also removes its product links                                                                                                  |
| `GET /admin/brands/:id/products`   | The brand's products, paginated (`limit`, `offset`)                                                                                          |
| `POST /admin/brands/:id/products`  | `{ add?: string[], remove?: string[] }`, like `/admin/collections/:id/products`; a product with another brand moves to this one              |
| `GET /admin/products/:id/brand`    | The product's brand (or `null`)                                                                                                              |
| `POST /admin/products/:id/brand`   | `{ brand_id }` sets it, `{ brand_id: null }` removes it                                                                                      |
| `GET /store/brands`                | List, e.g. `?handle=acme` for a brand page                                                                                                   |
| `GET /store/brands/:id`            | Retrieve                                                                                                                                     |
| `GET /store/products?brand_id=...` | Medusa's product list filtered by one or more brands (`brand_id[]=a&brand_id[]=b`); combines with `q`, `category_id`, `order`, pagination... |

Store routes return translated fields in the request locale: `?locale=es-ES` or the `x-medusa-locale` header.
`/store/products` accepts `?fields=+brand.title,+brand.handle,+brand.logo_url`.

## Admin

- **Products > Brands** (`/app/brands`): list with search and pagination; create in a focus modal (title, handle, logo upload, description), built with `Form` from `@medusajs/dashboard/components` and validated with Zod.
- **Brand detail** (`/app/brands/:id`): the dashboard's detail layout with a general section (edit drawer at `/edit`, delete), **Products** (add from a product picker at `/products`, remove one or many), **Metadata** (key/value drawer at `/metadata/edit`, as on products) and **JSON**.
- **Product page widget** (`product.details.side.after`): pick or remove the product's brand.
- **Settings > Translations**: the brand's description, per locale.
- UI texts in English and Spanish (`src/admin/i18n`), keys under `topojsBrand.*`.

## Workflows

Exported from `@topo-js/medusa-plugin-brand/workflows`: `createBrandsWorkflow`, `updateBrandsWorkflow`, `deleteBrandsWorkflow`, `setProductBrandWorkflow`, `batchLinkProductsToBrandWorkflow`. Each step compensates on failure.

| Workflow               | Hook            | Hook input                    |
| ---------------------- | --------------- | ----------------------------- |
| `createBrandsWorkflow` | `brandsCreated` | `{ brands, additional_data }` |
| `updateBrandsWorkflow` | `brandsUpdated` | `{ brands, additional_data }` |

## Extend brands

Add your own fields without forking the plugin, the way Medusa extends products: a module of your own, a [module link](https://docs.medusajs.com/learn/fundamentals/module-links) to `brand`, [`additional_data`](https://docs.medusajs.com/learn/fundamentals/api-routes/additional-data) in `POST /admin/brands` and `POST /admin/brands/:id`, and a [workflow hook](https://docs.medusajs.com/learn/fundamentals/workflows/workflow-hooks) that saves it.

For example, an ERP id on each brand, with an `erp` module of yours that has an `erp_brand` model:

```ts
// src/links/brand-erp.ts
import { defineLink } from "@medusajs/framework/utils";
import BrandModule from "@topo-js/medusa-plugin-brand/modules/brand";
import ErpModule from "../modules/erp";

export default defineLink(
  BrandModule.linkable.brand,
  ErpModule.linkable.erpBrand,
);
```

```ts
// src/api/middlewares.ts
import { defineMiddlewares } from "@medusajs/framework/http";
import { z } from "@medusajs/framework/zod";

export default defineMiddlewares({
  routes: [
    {
      matcher: "/admin/brands",
      methods: ["POST"],
      additionalDataValidator: { erp_id: z.string().optional() },
    },
    {
      matcher: "/admin/brands/:id",
      methods: ["POST"],
      additionalDataValidator: { erp_id: z.string().optional() },
    },
  ],
});
```

```ts
// src/workflows/hooks/brand-created.ts
import { createBrandsWorkflow } from "@topo-js/medusa-plugin-brand/workflows";
import { StepResponse } from "@medusajs/framework/workflows-sdk";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { BRAND_MODULE } from "@topo-js/medusa-plugin-brand/modules/brand";
import { ERP_MODULE } from "../../modules/erp";

createBrandsWorkflow.hooks.brandsCreated(
  async ({ brands, additional_data }, { container }) => {
    if (!additional_data?.erp_id) {
      return new StepResponse(undefined, undefined);
    }

    const erp = container.resolve(ERP_MODULE);
    const link = container.resolve(ContainerRegistrationKeys.LINK);
    const erpBrand = await erp.createErpBrands({
      erp_id: additional_data.erp_id as string,
    });

    await link.create({
      [BRAND_MODULE]: { brand_id: brands[0].id },
      [ERP_MODULE]: { erp_brand_id: erpBrand.id },
    });

    return new StepResponse(undefined, erpBrand.id);
  },
  async (erpBrandId, { container }) => {
    if (erpBrandId) {
      await container.resolve(ERP_MODULE).deleteErpBrands(erpBrandId);
    }
  },
);
```

Do the same for edits with `updateBrandsWorkflow.hooks.brandsUpdated`, and read the field back with `fields=+erp_brand.*` on the brand routes. Without `additionalDataValidator`, `additional_data` accepts any object.

## Development

```bash
npm install
npm run build                    # medusa plugin:build, into .medusa/server
npm run lint
npm run typecheck
npm run test:integration:http    # needs Postgres, see below
npx medusa plugin:db:generate    # after changing a model
```

The integration tests boot a bare Medusa app (`integration-tests/app/medusa-config.ts`) that loads the plugin from its build, so run `npm run build` first. They create their own database with `DB_HOST`, `DB_PORT`, `DB_USERNAME` and `DB_PASSWORD` (default `postgres` on `localhost:5432`).

To try it in a Medusa app while developing, use `npx medusa plugin:publish` here and `npx medusa plugin:add @topo-js/medusa-plugin-brand` in the app, then `npm run dev` here to rebuild on change.

## Release

```bash
npm version minor        # or patch / major
git push --follow-tags   # the Release workflow publishes the tag to npm
```

The workflow publishes with npm [Trusted Publishing](https://docs.npmjs.com/trusted-publishers), no token: the package's settings on npmjs.com trust this repository and `release.yml`.

## License

MIT
