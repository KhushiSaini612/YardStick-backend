const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password", 10);

 
  const acme = await prisma.tenant.upsert({
    where: { slug: "acme" },
    update: {},
    create: {
      slug: "acme",
      name: "Acme Corp",
      plan: "free",
      users: {
        create: [
          { email: "admin@acme.test", role: "admin", passwordHash },
          { email: "user@acme.test", role: "member", passwordHash }
        ]
      }
    }
  });


  const globex = await prisma.tenant.upsert({
    where: { slug: "globex" },
    update: {},
    create: {
      slug: "globex",
      name: "Globex Inc",
      plan: "free",
      users: {
        create: [
          { email: "admin@globex.test", role: "admin", passwordHash },
          { email: "user@globex.test", role: "member", passwordHash }
        ]
      }
    }
  });

  const extra = await prisma.tenant.upsert({
    where: { slug: "extra" },
    update: {},
    create: {
      slug: "extra",
      name: "Extra Inc",
      plan: "free",
      users: {
        create: [
          { email: "admin@extra.test", role: "admin", passwordHash },
          { email: "user@extra.test", role: "member", passwordHash }
        ]
      }
    }
  });

  const technology = await prisma.tenant.upsert({
    where: { slug: "technology" },
    update: {},
    create: {
      slug: "technology",
      name: "Technology Inc",
      plan: "free",
      users: {
        create: [
          { email: "admin@technology.test", role: "admin", passwordHash },
          { email: "user@technology.test", role: "member", passwordHash }
        ]
      }
    }
  });

  console.log("Seeded tenants and users:", { acme, globex, extra, technology });
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
