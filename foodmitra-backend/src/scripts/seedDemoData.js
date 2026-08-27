import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

async function seedDemoData() {
  try {
    // ---------- Demo Vendor + Restaurant ----------
    let vendor = await prisma.vendor.findUnique({ where: { email: "vendor@foodmitra.com" } });
    if (!vendor) {
      const hashedPassword = await bcrypt.hash("Vendor@123", 10);
      vendor = await prisma.vendor.create({
        data: {
          email: "vendor@foodmitra.com",
          password: hashedPassword,
          name: "Rohan Mehta",
          fullName: "Rohan Mehta",
          mobileNumber: "9876543210",
          phone: "9876543210",
          businessName: "Spice Villa",
          businessType: "Restaurant",
          gstNumber: "27ABCDE1234F1Z5",
          fssaiNumber: "12345678901234",
          address: "MG Road, Pune",
          city: "Pune",
          state: "Maharashtra",
          pincode: "411001",
          accountHolderName: "Rohan Mehta",
          bankName: "HDFC Bank",
          accountNumber: "123456789012",
          ifscCode: "HDFC0001234",
          status: "APPROVED", // pre-approved so you can log in immediately
        },
      });
      console.log("✅ Demo vendor created: vendor@foodmitra.com / Vendor@123");
    } else {
      console.log("ℹ️  Demo vendor already exists");
    }

    let restaurant = await prisma.restaurant.findFirst({ where: { vendorId: vendor.id } });
    if (!restaurant) {
      restaurant = await prisma.restaurant.create({
        data: {
          vendorId: vendor.id,
          name: "Spice Villa",
          cuisine: "North Indian",
          address: "MG Road, Pune",
          phone: "9876543210",
          status: "OPEN",
          deliveryTime: 30,
          priceForTwo: 400,
          rating: 4.4,
        },
      });
      console.log(`✅ Demo restaurant created: ${restaurant.id}`);
    } else {
      console.log(`ℹ️  Demo restaurant already exists: ${restaurant.id}`);
    }

    let category = await prisma.category.findFirst({ where: { restaurantId: restaurant.id } });
    if (!category) {
      category = await prisma.category.create({
        data: { restaurantId: restaurant.id, name: "Main Course", slug: "main-course" },
      });
    }

    const productCount = await prisma.product.count({ where: { restaurantId: restaurant.id } });
    if (productCount === 0) {
      await prisma.product.createMany({
        data: [
          {
            restaurantId: restaurant.id,
            categoryId: category.id,
            name: "Paneer Butter Masala",
            description: "Creamy tomato based curry with paneer cubes",
            price: 220,
            stock: 50,
            sku: "SKU-PBM001",
            calories: 450,
            isVeg: true,
            rating: 4.5,
          },
          {
            restaurantId: restaurant.id,
            categoryId: category.id,
            name: "Chicken Biryani",
            description: "Aromatic basmati rice cooked with tender chicken",
            price: 260,
            stock: 40,
            sku: "SKU-CB001",
            calories: 650,
            isVeg: false,
            rating: 4.7,
          },
        ],
      });
      console.log("✅ Demo products created");
    } else {
      console.log("ℹ️  Demo products already exist");
    }

    // ---------- Demo Customer ----------
    let customer = await prisma.customer.findUnique({ where: { email: "customer@foodmitra.com" } });
    if (!customer) {
      const hashedPassword = await bcrypt.hash("Customer@123", 10);
      customer = await prisma.customer.create({
        data: {
          name: "Anjali Sharma",
          email: "customer@foodmitra.com",
          password: hashedPassword,
          phone: "9998887770",
        },
      });
      console.log("✅ Demo customer created: customer@foodmitra.com / Customer@123");
    } else {
      console.log("ℹ️  Demo customer already exists");
    }

    console.log("\n--- Demo IDs (useful for Postman) ---");
    console.log("vendorId:", vendor.id);
    console.log("restaurantId:", restaurant.id);
    console.log("customerId:", customer.id);
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

seedDemoData();
