import { Router, type IRouter } from "express";
import bcrypt from "bcrypt";
import { db } from "@workspace/db";
import { usuariosTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/usuarios", requireAuth, async (_req, res): Promise<void> => {
  const usuarios = await db
    .select({
      id: usuariosTable.id,
      nombreCompleto: usuariosTable.nombreCompleto,
      nombreUsuario: usuariosTable.nombreUsuario,
      rol: usuariosTable.rol,
      estadoCuenta: usuariosTable.estadoCuenta,
      fechaRegistro: usuariosTable.fechaRegistro,
    })
    .from(usuariosTable)
    .orderBy(usuariosTable.id);
  res.json(usuarios);
});

router.post("/usuarios", requireAuth, async (req, res): Promise<void> => {
  const { nombreCompleto, nombreUsuario, password, rol, estadoCuenta } = req.body as {
    nombreCompleto?: string;
    nombreUsuario?: string;
    password?: string;
    rol?: string;
    estadoCuenta?: string;
  };

  if (!nombreCompleto || !nombreUsuario || !password || !rol) {
    res.status(400).json({ error: "Campos requeridos faltantes" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [usuario] = await db
    .insert(usuariosTable)
    .values({
      nombreCompleto,
      nombreUsuario,
      passwordHash,
      rol: rol as "admin" | "mesero" | "cocina",
      estadoCuenta: (estadoCuenta ?? "activo") as "activo" | "pendiente" | "inactivo",
    })
    .returning({
      id: usuariosTable.id,
      nombreCompleto: usuariosTable.nombreCompleto,
      nombreUsuario: usuariosTable.nombreUsuario,
      rol: usuariosTable.rol,
      estadoCuenta: usuariosTable.estadoCuenta,
      fechaRegistro: usuariosTable.fechaRegistro,
    });

  res.status(201).json(usuario);
});

router.get("/usuarios/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [usuario] = await db
    .select({
      id: usuariosTable.id,
      nombreCompleto: usuariosTable.nombreCompleto,
      nombreUsuario: usuariosTable.nombreUsuario,
      rol: usuariosTable.rol,
      estadoCuenta: usuariosTable.estadoCuenta,
      fechaRegistro: usuariosTable.fechaRegistro,
    })
    .from(usuariosTable)
    .where(eq(usuariosTable.id, id));

  if (!usuario) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }
  res.json(usuario);
});

router.patch("/usuarios/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { nombreCompleto, nombreUsuario, password, rol, estadoCuenta } = req.body as {
    nombreCompleto?: string;
    nombreUsuario?: string;
    password?: string;
    rol?: string;
    estadoCuenta?: string;
  };

  const updates: Record<string, unknown> = {};
  if (nombreCompleto) updates.nombreCompleto = nombreCompleto;
  if (nombreUsuario) updates.nombreUsuario = nombreUsuario;
  if (rol) updates.rol = rol;
  if (estadoCuenta) updates.estadoCuenta = estadoCuenta;
  if (password) updates.passwordHash = await bcrypt.hash(password, 10);

  const [usuario] = await db
    .update(usuariosTable)
    .set(updates)
    .where(eq(usuariosTable.id, id))
    .returning({
      id: usuariosTable.id,
      nombreCompleto: usuariosTable.nombreCompleto,
      nombreUsuario: usuariosTable.nombreUsuario,
      rol: usuariosTable.rol,
      estadoCuenta: usuariosTable.estadoCuenta,
      fechaRegistro: usuariosTable.fechaRegistro,
    });

  if (!usuario) {
    res.status(404).json({ error: "Usuario no encontrado" });
    return;
  }
  res.json(usuario);
});

router.delete("/usuarios/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(usuariosTable).where(eq(usuariosTable.id, id));
  res.sendStatus(204);
});

export default router;
