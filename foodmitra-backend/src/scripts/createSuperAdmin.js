import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

async function createSuperAdmin() {
  try {
    const existingAdmin = await prisma.admin.findUnique({
      where: {
        email: "admin@foodmitra.com",
      },
    });

    if (existingAdmin) {
      console.log("✅ Super Admin already exists.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await prisma.admin.create({
      data: {
        name: "Super Admin",
        email: "admin@foodmitra.com",
        password: hashedPassword,
        role: "SUPERADMIN",
        active: true,
      },
    });

    console.log("🎉 Super Admin created successfully!");
    console.log("Email: admin@foodmitra.com");
    console.log("Password: Admin@123");
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperAdmin();