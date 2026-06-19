import { pgTable, text, serial, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rolEnum = pgEnum("rol", ["admin", "mesero", "cocina"]);
export const estadoCuentaEnum = pgEnum("estado_cuenta", ["activo", "pendiente", "inactivo"]);

export const usuariosTable = pgTable("usuarios", {
  id: serial("id_usuario").primaryKey(),
  nombreCompleto: text("nombre_completo").notNull(),
  nombreUsuario: text("nombre_usuario").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  rol: rolEnum("rol").notNull().default("mesero"),
  estadoCuenta: estadoCuentaEnum("estado_cuenta").notNull().default("activo"),
  fechaRegistro: timestamp("fecha_registro", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUsuarioSchema = createInsertSchema(usuariosTable).omit({ id: true, fechaRegistro: true });
export type InsertUsuario = z.infer<typeof insertUsuarioSchema>;
export type Usuario = typeof usuariosTable.$inferSelect;
