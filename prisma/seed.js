import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  
  const admin = await prisma.user.upsert({
    where: { email: "admin@clinic.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@clinic.com",
      password: adminPassword,
      role: "admin",
    },
  });

  console.log("✅ Admin user created:", admin.email);

  // Optional: Create a staff user
  const staffPassword = await bcrypt.hash("staff123", 10);
  
  const staff = await prisma.user.upsert({
    where: { email: "staff@clinic.com" },
    update: {},
    create: {
      name: "Staff User",
      email: "staff@clinic.com",
      password: staffPassword,
      role: "staff",
    },
  });

  console.log("✅ Staff user created:", staff.email);

  // Optional: Create a regular user
  const userPassword = await bcrypt.hash("user123", 10);
  
  const user = await prisma.user.upsert({
    where: { email: "user@clinic.com" },
    update: {},
    create: {
      name: "Regular User",
      email: "user@clinic.com",
      password: userPassword,
      role: "user",
    },
  });

  console.log("✅ Regular user created:", user.email);
  console.log("\n📝 Login Credentials:");
  console.log("Admin: admin@clinic.com / admin123");
  console.log("Staff: staff@clinic.com / staff123");
  console.log("User: user@clinic.com / user123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });