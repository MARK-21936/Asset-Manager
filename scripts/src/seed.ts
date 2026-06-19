import { db } from "@workspace/db";
import {
  usuariosTable,
  mesasTable,
  platillosTable,
} from "@workspace/db";

const HASH = "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi";

async function seed() {
  const existing = await db.select().from(usuariosTable);
  if (existing.length > 0) {
    console.log("Already seeded, skipping.");
    process.exit(0);
  }

  await db.insert(usuariosTable).values([
    { nombreCompleto: "Administrador", nombreUsuario: "admin", passwordHash: HASH, rol: "admin", estadoCuenta: "activo" },
    { nombreCompleto: "Carlos López", nombreUsuario: "carlos", passwordHash: HASH, rol: "mesero", estadoCuenta: "activo" },
    { nombreCompleto: "Chef Ana", nombreUsuario: "cocina1", passwordHash: HASH, rol: "cocina", estadoCuenta: "activo" },
  ]);

  await db.insert(mesasTable).values([
    { id: "M1", zona: "Salón", capacidad: 4 },
    { id: "M2", zona: "Salón", capacidad: 4 },
    { id: "M3", zona: "Salón", capacidad: 6 },
    { id: "T1", zona: "Terraza", capacidad: 2 },
    { id: "T2", zona: "Terraza", capacidad: 4 },
    { id: "VIP1", zona: "VIP", capacidad: 8 },
  ]);

  await db.insert(platillosTable).values([
    { nombre: "Sopa de Lima", descripcion: "Sopa tradicional yucateca", precio: "85.00", categoria: "entrada" },
    { nombre: "Tacos de Cochinita", descripcion: null, precio: "120.00", categoria: "fuerte" },
    { nombre: "Flan Napolitano", descripcion: "Postre casero", precio: "65.00", categoria: "postre" },
    { nombre: "Agua de Jamaica", descripcion: "Fresca natural", precio: "35.00", categoria: "bebida" },
    { nombre: "Ensalada César", descripcion: "Con aderezo casero", precio: "95.00", categoria: "entrada" },
    { nombre: "Pollo en Mole", descripcion: "Mole negro tradicional", precio: "185.00", categoria: "fuerte" },
  ]);

  console.log("Seeded successfully!");
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
