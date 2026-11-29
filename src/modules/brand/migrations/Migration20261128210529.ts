import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261128210529 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "topojs_brand" drop constraint if exists "topojs_brand_handle_unique";`,
    );
    this.addSql(
      `create table if not exists "topojs_brand" ("id" text not null, "title" text not null, "handle" text not null, "description" text null, "logo_url" text null, "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "topojs_brand_pkey" primary key ("id"));`,
    );
    this.addSql(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_topojs_brand_handle_unique" ON "topojs_brand" ("handle") WHERE deleted_at IS NULL;`,
    );
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_topojs_brand_deleted_at" ON "topojs_brand" ("deleted_at") WHERE deleted_at IS NULL;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "topojs_brand" cascade;`);
  }
}
