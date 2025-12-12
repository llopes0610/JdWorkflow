import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed do GMUD V2...");

  // ===== CRIAR USUÁRIO ADMIN =====
  const adminEmail = "admin@gmud.com";

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("admin123", 10);

    await prisma.user.create({
      data: {
        name: "Administrador",
        email: adminEmail,
        password: passwordHash,
        role: "ADMIN",
      },
    });

    console.log("✅ Usuário ADMIN criado");
  } else {
    console.log("ℹ️ Usuário ADMIN já existe");
  }

  // ===== LOG DE AUDITORIA =====
  await prisma.auditLog.create({
    data: {
      action: "SEED",
      entity: "SYSTEM",
      meta: {
        message: "Seed inicial executado",
      },
    },
  });

  console.log("✅ Seed finalizado com sucesso");
}

main()
  .catch((e) => {
    console.error("❌ Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
