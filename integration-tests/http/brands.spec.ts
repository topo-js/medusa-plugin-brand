import path from "path";
import { medusaIntegrationTestRunner } from "@medusajs/test-utils";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
// Import the workflow files directly: the workflows index also loads the
// product-brand link, and defining it twice breaks the app's links.
import { createBrandsWorkflow } from "@topo-js/medusa-plugin-brand/workflows/create-brands";
import { updateBrandsWorkflow } from "@topo-js/medusa-plugin-brand/workflows/update-brands";
import { createAdminHeaders, createStoreHeaders } from "../helpers/auth";

jest.setTimeout(120 * 1000);

type Headers = { headers: Record<string, string> };

// What a project's hooks would receive, see the plugin README.
const hookCalls: { hook: string; brandId: string; additional_data: unknown }[] =
  [];

createBrandsWorkflow.hooks.brandsCreated(({ brands, additional_data }) => {
  hookCalls.push({
    hook: "brandsCreated",
    brandId: brands[0].id,
    additional_data,
  });
});

updateBrandsWorkflow.hooks.brandsUpdated(({ brands, additional_data }) => {
  hookCalls.push({
    hook: "brandsUpdated",
    brandId: brands[0].id,
    additional_data,
  });
});

medusaIntegrationTestRunner({
  cwd: path.join(__dirname, "../app"),
  env: {},
  testSuite: ({ api, getContainer }) => {
    describe("Brands", () => {
      let admin: Headers;
      let store: Headers;

      beforeEach(async () => {
        admin = await createAdminHeaders(getContainer());
        store = await createStoreHeaders(getContainer());
      });

      it("creates, lists, updates and deletes a brand", async () => {
        const created = await api.post(
          "/admin/brands",
          {
            title: "Acme Labs",
            description: "Quality tools",
            logo_url: "https://cdn.example.com/acme.png",
          },
          admin,
        );

        expect(created.status).toBe(201);

        const brand = created.data.brand;

        expect(brand).toMatchObject({
          id: expect.stringMatching(/^brand_/),
          title: "Acme Labs",
          handle: "acme-labs",
          description: "Quality tools",
          logo_url: "https://cdn.example.com/acme.png",
        });

        await api.post("/admin/brands", { title: "Zeta" }, admin);

        const searched = await api.get("/admin/brands?q=acme", admin);

        expect(searched.data.count).toBe(1);
        expect(searched.data.brands[0].id).toBe(brand.id);

        const all = await api.get("/admin/brands", admin);

        expect(all.data.brands.map((b) => b.title)).toEqual([
          "Acme Labs",
          "Zeta",
        ]);

        const updated = await api.post(
          `/admin/brands/${brand.id}`,
          { title: "Acme", handle: "acme", description: null },
          admin,
        );

        expect(updated.data.brand).toMatchObject({
          title: "Acme",
          handle: "acme",
          description: null,
        });

        const deleted = await api.delete(`/admin/brands/${brand.id}`, admin);

        expect(deleted.data).toEqual({
          id: brand.id,
          object: "brand",
          deleted: true,
        });

        await expect(
          api.get(`/admin/brands/${brand.id}`, admin),
        ).rejects.toMatchObject({ response: { status: 404 } });
      });

      it("rejects invalid input and duplicate handles", async () => {
        await expect(
          api.post("/admin/brands", { title: "" }, admin),
        ).rejects.toMatchObject({ response: { status: 400 } });

        await expect(
          api.post("/admin/brands", { title: "A", handle: "Not Valid" }, admin),
        ).rejects.toMatchObject({ response: { status: 400 } });

        await api.post("/admin/brands", { title: "Acme" }, admin);

        await expect(
          api.post("/admin/brands", { title: "Other", handle: "acme" }, admin),
        ).rejects.toMatchObject({ response: { status: 400 } });

        const list = await api.get("/admin/brands?handle=acme", admin);

        expect(list.data.count).toBe(1);
      });

      it("passes additional_data to the brandsCreated and brandsUpdated hooks", async () => {
        hookCalls.length = 0;

        const {
          data: { brand },
        } = await api.post(
          "/admin/brands",
          { title: "Acme", additional_data: { erp_id: "ERP-1" } },
          admin,
        );

        await api.post(
          `/admin/brands/${brand.id}`,
          { title: "Acme Labs", additional_data: { erp_id: "ERP-2" } },
          admin,
        );

        expect(hookCalls).toEqual([
          {
            hook: "brandsCreated",
            brandId: brand.id,
            additional_data: { erp_id: "ERP-1" },
          },
          {
            hook: "brandsUpdated",
            brandId: brand.id,
            additional_data: { erp_id: "ERP-2" },
          },
        ]);
      });

      it("sets and removes a product's brand", async () => {
        const {
          data: { brand },
        } = await api.post("/admin/brands", { title: "Acme" }, admin);
        const product = await getContainer()
          .resolve(Modules.PRODUCT)
          .createProducts({ title: "Hammer" });

        let res = await api.post(
          `/admin/products/${product.id}/brand`,
          { brand_id: brand.id },
          admin,
        );

        expect(res.data.brand.id).toBe(brand.id);

        res = await api.get(`/admin/products/${product.id}/brand`, admin);
        expect(res.data.brand.title).toBe("Acme");

        await expect(
          api.post(
            `/admin/products/${product.id}/brand`,
            { brand_id: "brand_missing" },
            admin,
          ),
        ).rejects.toMatchObject({ response: { status: 404 } });

        res = await api.post(
          `/admin/products/${product.id}/brand`,
          { brand_id: null },
          admin,
        );
        expect(res.data.brand).toBeNull();

        // Deleting a brand removes its links, not the products.
        await api.post(
          `/admin/products/${product.id}/brand`,
          { brand_id: brand.id },
          admin,
        );
        await api.delete(`/admin/brands/${brand.id}`, admin);
        res = await api.get(`/admin/products/${product.id}/brand`, admin);
        expect(res.data.brand).toBeNull();
      });

      it("adds and removes products from the brand page", async () => {
        const acme = (await api.post("/admin/brands", { title: "Acme" }, admin))
          .data.brand;
        const beta = (await api.post("/admin/brands", { title: "Beta" }, admin))
          .data.brand;
        const [hammer, saw] = await getContainer()
          .resolve(Modules.PRODUCT)
          .createProducts([{ title: "Hammer" }, { title: "Saw" }]);

        // Saw starts in Beta; adding it to Acme moves it.
        await api.post(
          `/admin/products/${saw.id}/brand`,
          { brand_id: beta.id },
          admin,
        );

        let res = await api.post(
          `/admin/brands/${acme.id}/products`,
          { add: [hammer.id, saw.id] },
          admin,
        );

        expect(res.data.brand.id).toBe(acme.id);

        res = await api.get(`/admin/brands/${acme.id}/products`, admin);
        expect(res.data.count).toBe(2);
        expect(res.data.products.map((p) => p.title).sort()).toEqual([
          "Hammer",
          "Saw",
        ]);

        res = await api.get(`/admin/brands/${beta.id}/products`, admin);
        expect(res.data.count).toBe(0);

        await api.post(
          `/admin/brands/${acme.id}/products`,
          { remove: [hammer.id] },
          admin,
        );
        res = await api.get(`/admin/brands/${acme.id}/products?limit=1`, admin);
        expect(res.data).toMatchObject({ count: 1, limit: 1 });
        expect(res.data.products[0].title).toBe("Saw");

        await expect(
          api.post(
            "/admin/brands/brand_missing/products",
            { add: [hammer.id] },
            admin,
          ),
        ).rejects.toMatchObject({ response: { status: 404 } });
      });

      it("filters store products by brand", async () => {
        const acme = (await api.post("/admin/brands", { title: "Acme" }, admin))
          .data.brand;
        const beta = (await api.post("/admin/brands", { title: "Beta" }, admin))
          .data.brand;
        const container = getContainer();
        const [hammer, saw, drill] = await container
          .resolve(Modules.PRODUCT)
          .createProducts(
            ["Hammer", "Saw", "Drill"].map((title) => ({
              title,
              status: "published" as const,
            })),
          );
        // The store only lists products in the publishable key's sales channel.
        const channel = await container
          .resolve(Modules.SALES_CHANNEL)
          .createSalesChannels({ name: "Web" });
        const [key] = await container
          .resolve(Modules.API_KEY)
          .listApiKeys({ token: store.headers["x-publishable-api-key"] });

        await container.resolve(ContainerRegistrationKeys.LINK).create([
          {
            [Modules.API_KEY]: { publishable_key_id: key.id },
            [Modules.SALES_CHANNEL]: { sales_channel_id: channel.id },
          },
          ...[hammer, saw, drill].map((product) => ({
            [Modules.PRODUCT]: { product_id: product.id },
            [Modules.SALES_CHANNEL]: { sales_channel_id: channel.id },
          })),
        ]);

        await api.post(
          `/admin/brands/${acme.id}/products`,
          { add: [hammer.id, saw.id] },
          admin,
        );
        await api.post(
          `/admin/brands/${beta.id}/products`,
          { add: [drill.id] },
          admin,
        );

        const titles = async (url: string) =>
          (await api.get(url, store)).data.products
            .map((p: { title: string }) => p.title)
            .sort();

        expect(await titles(`/store/products?brand_id=${acme.id}`)).toEqual([
          "Hammer",
          "Saw",
        ]);
        expect(
          await titles(
            `/store/products?brand_id[]=${acme.id}&brand_id[]=${beta.id}`,
          ),
        ).toEqual(["Drill", "Hammer", "Saw"]);
        // Combined with the core filters.
        expect(
          await titles(`/store/products?brand_id=${acme.id}&q=saw`),
        ).toEqual(["Saw"]);
        expect(
          await titles(`/store/products?brand_id=${beta.id}&id=${hammer.id}`),
        ).toEqual([]);
        expect(await titles("/store/products?brand_id=brand_missing")).toEqual(
          [],
        );
      });

      it("serves brands to the store in the request locale", async () => {
        const {
          data: { brand },
        } = await api.post(
          "/admin/brands",
          { title: "Acme", description: "Quality tools" },
          admin,
        );

        await getContainer()
          .resolve(Modules.TRANSLATION)
          .createTranslations({
            reference: "brand",
            reference_id: brand.id,
            locale_code: "es-ES",
            translations: { description: "Herramientas de calidad" },
          });

        const list = await api.get("/store/brands?handle=acme", store);

        expect(list.data.brands).toHaveLength(1);
        expect(list.data.brands[0].description).toBe("Quality tools");

        const translated = await api.get(
          `/store/brands/${brand.id}?locale=es-ES`,
          store,
        );

        expect(translated.data.brand).toMatchObject({
          title: "Acme",
          description: "Herramientas de calidad",
        });
      });
    });
  },
});
