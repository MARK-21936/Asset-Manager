import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { platillosTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/platillos", requireAuth, async (_req, res): Promise<void> => {
  const platillos = await db.select().from(platillosTable).orderBy(platillosTable.categoria, platillosTable.nombre);
  res.json(platillos);
});

router.post("/platillos", requireAuth, async (req, res): Promise<void> => {
  const { nombre, descripcion, precio, categoria, disponible } = req.body as {
    nombre?: string;
    descripcion?: string;
    precio?: string;
    categoria?: string;
    disponible?: boolean;
  };

  if (!nombre || !precio || !categoria) {
    res.status(400).json({ error: "Campos requeridos faltantes" });
    return;
  }

  const [platillo] = await db
    .insert(platillosTable)
    .values({
      nombre,
      descripcion: descripcion ?? null,
      precio,
      categoria: categoria as "entrada" | "fuerte" | "postre" | "bebida",
      disponible: disponible ?? true,
    })
    .returning();

  res.status(201).json(platillo);
});

router.get("/platillos/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [platillo] = await db.select().from(platillosTable).where(eq(platillosTable.id, id));

  if (!platillo) {
    res.status(404).json({ error: "Platillo no encontrado" });
    return;
  }
  res.json(platillo);
});

router.patch("/platillos/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { nombre, descripcion, precio, categoria, disponible } = req.body as {
    nombre?: string;
    descripcion?: string;
    precio?: string;
    categoria?: string;
    disponible?: boolean;
  };

  const updates: Record<string, unknown> = {};
  if (nombre !== undefined) updates.nombre = nombre;
  if (descripcion !== undefined) updates.descripcion = descripcion;
  if (precio !== undefined) updates.precio = precio;
  if (categoria !== undefined) updates.categoria = categoria;
  if (disponible !== undefined) updates.disponible = disponible;

  const [platillo] = await db
    .update(platillosTable)
    .set(updates)
    .where(eq(platillosTable.id, id))
    .returning();

  if (!platillo) {
    res.status(404).json({ error: "Platillo no encontrado" });
    return;
  }
  res.json(platillo);
});

router.delete("/platillos/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(platillosTable).where(eq(platillosTable.id, id));
  res.sendStatus(204);
});

export default router;
