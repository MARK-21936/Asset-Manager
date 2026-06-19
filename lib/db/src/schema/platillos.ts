import { pgTable, text, serial, numeric, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriaEnum = pgEnum("categoria", ["entrada", "fuerte", "postre", "bebida"]);

export const platillosTable = pgTable("platillos", {
  id: serial("id_platillo").primaryKey(),
  nombre: text("nombre").notNull(),
  descripcion: text("descripcion"),
  precio: numeric("precio", { precision: 8, scale: 2 }).notNull(),
  categoria: categoriaEnum("categoria").notNull(),
  disponible: boolean("disponible").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPlatilloSchema = createInsertSchema(platillosTable).omit({ id: true, updatedAt: true });
export type InsertPlatillo = z.infer<typeof insertPlatilloSchema>;
export type Platillo = typeof platillosTable.$inferSelect;
