import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.address.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const adminPasswordHash = await bcrypt.hash("Admin123!", 12);
  const userPasswordHash = await bcrypt.hash("User1234!", 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@lumina.com",
      passwordHash: adminPasswordHash,
      firstName: "Admin",
      lastName: "Lumina",
      role: "ADMIN",
      isVerified: true,
      phone: "+1234567890",
    },
  });

  const normalUser = await prisma.user.create({
    data: {
      email: "user@lumina.com",
      passwordHash: userPasswordHash,
      firstName: "John",
      lastName: "Doe",
      role: "USER",
      isVerified: true,
      phone: "+1987654321",
    },
  });

  console.log("Users seeded successfully.");

  // Create Categories
  const categoriesData = [
    { name: "New Arrivals", slug: "new" },
    { name: "Men's Clothing", slug: "men" },
    { name: "Women's Clothing", slug: "women" },
    { name: "Accessories", slug: "accessories" },
    { name: "Footwear", slug: "footwear" },
    { name: "Bags", slug: "bags" },
    { name: "Watches", slug: "watches" },
  ];

  const categoriesMap: { [key: string]: string } = {};

  for (const cat of categoriesData) {
    const createdCat = await prisma.category.create({
      data: cat,
    });
    categoriesMap[cat.slug] = createdCat.id;
  }

  console.log("Categories seeded successfully.");

  // Create 40 realistic products
  const products = [
    // Men's Clothing (men)
    {
      name: "Classic Cotton White Shirt",
      slug: "classic-cotton-white-shirt",
      description: "100% breathable organic cotton, tailoring fit for everyday wear. Pairs perfectly with denim or chinos.",
      price: 59,
      discountPrice: 49,
      stock: 50,
      imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["men"],
      rating: 4.5,
    },
    {
      name: "Slim Fit Indigo Jeans",
      slug: "slim-fit-indigo-jeans",
      description: "Durable stretch denim in a deep indigo wash. Styled in a modern slim cut.",
      price: 89,
      discountPrice: null,
      stock: 45,
      imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["men"],
      rating: 4.4,
    },
    {
      name: "Merino Wool Crewneck Sweater",
      slug: "merino-wool-crewneck-sweater",
      description: "Knitted from extrafine merino wool for natural warmth and softness. Lightweight and layering-friendly.",
      price: 110,
      discountPrice: 85,
      stock: 30,
      imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["men"],
      rating: 4.7,
    },
    {
      name: "Water-Resistant Bomber Jacket",
      slug: "water-resistant-bomber-jacket",
      description: "A classic outerwear piece featuring ribbed collar, cuffs, and hem. Keeps you warm and dry.",
      price: 149,
      discountPrice: 120,
      stock: 25,
      imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["men"],
      rating: 4.6,
    },
    {
      name: "Casual Linen Short Sleeve Shirt",
      slug: "casual-linen-short-sleeve-shirt",
      description: "Woven in premium flax linen for supreme breathability. Ideal for warm sunny days.",
      price: 49,
      discountPrice: null,
      stock: 60,
      imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["men"],
      rating: 4.2,
    },
    {
      name: "Tailored Chino Trousers",
      slug: "tailored-chino-trousers",
      description: "Versatile, mid-weight cotton chinos stretch-engineered for comfort and ease.",
      price: 79,
      discountPrice: null,
      stock: 40,
      imageUrl: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["men"],
      rating: 4.3,
    },
    {
      name: "Premium Hooded Sweatshirt",
      slug: "premium-hooded-sweatshirt",
      description: "Heavyweight French terry hoodie with a clean, relaxed drape and kangaroo pocket.",
      price: 95,
      discountPrice: 75,
      stock: 35,
      imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["men"],
      rating: 4.8,
    },

    // Women's Clothing (women)
    {
      name: "Silk V-Neck Blouse",
      slug: "silk-v-neck-blouse",
      description: "Luxurious mulberry silk blouse featuring an elegant drape and soft feel.",
      price: 120,
      discountPrice: 99,
      stock: 20,
      imageUrl: "https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["women"],
      rating: 4.6,
    },
    {
      name: "Tailored Wool Blazer",
      slug: "tailored-wool-blazer",
      description: "Double-breasted blazer made from recycled merino wool blend.",
      price: 299,
      discountPrice: null,
      stock: 15,
      imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["women"],
      rating: 4.9,
    },
    {
      name: "Organic Linen Trousers",
      slug: "organic-linen-trousers",
      description: "Loose fit trousers woven in pure Belgian organic flax linen.",
      price: 85,
      discountPrice: 65,
      stock: 0, // Out of stock to test stock handling
      imageUrl: "https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["women"],
      rating: 4.3,
    },
    {
      name: "Pleated Midi Skirt",
      slug: "pleated-midi-skirt",
      description: "A flowy skirt with a sunburst pleated design, featuring a comfortable elasticated waistband.",
      price: 75,
      discountPrice: null,
      stock: 30,
      imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["women"],
      rating: 4.4,
    },
    {
      name: "Knit Wrap Dress",
      slug: "knit-wrap-dress",
      description: "An elegant wrap dress made from ribbed cotton-modal knit that highlights the silhouette.",
      price: 110,
      discountPrice: 89,
      stock: 22,
      imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["women"],
      rating: 4.7,
    },
    {
      name: "Ribbed Mock Neck Top",
      slug: "ribbed-mock-neck-top",
      description: "Soft, form-fitting ribbed top that serves as a perfect basic for layering.",
      price: 45,
      discountPrice: null,
      stock: 50,
      imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["women"],
      rating: 4.5,
    },
    {
      name: "Denim Trucker Jacket",
      slug: "denim-trucker-jacket",
      description: "Vintage-washed organic denim jacket with classic metal button closures.",
      price: 98,
      discountPrice: null,
      stock: 25,
      imageUrl: "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["women"],
      rating: 4.5,
    },

    // Accessories (accessories)
    {
      name: "Polarized Acetate Sunglasses",
      slug: "polarized-acetate-sunglasses",
      description: "Handcrafted bio-acetate frames featuring 100% UVA/UVB protection lenses.",
      price: 145,
      discountPrice: 115,
      stock: 40,
      imageUrl: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["accessories"],
      rating: 4.4,
    },
    {
      name: "Cashmere Scarf",
      slug: "cashmere-scarf",
      description: "Woven in Inner Mongolia from ultra-soft, pure cashmere. Cozy and warm.",
      price: 120,
      discountPrice: null,
      stock: 30,
      imageUrl: "https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["accessories"],
      rating: 4.8,
    },
    {
      name: "Leather Bi-Fold Wallet",
      slug: "leather-bi-fold-wallet",
      description: "Full-grain vegetable tanned leather wallet with multiple card slots and cash pocket.",
      price: 65,
      discountPrice: 50,
      stock: 50,
      imageUrl: "https://images.unsplash.com/photo-1627124765135-56fc2643f2ab?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["accessories"],
      rating: 4.6,
    },
    {
      name: "Wide-Brim Wool Felt Hat",
      slug: "wide-brim-wool-felt-hat",
      description: "Finished with a tonal leather band. Made from 100% wool felt.",
      price: 85,
      discountPrice: null,
      stock: 15,
      imageUrl: "https://images.unsplash.com/photo-1533461502717-83546f485d24?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["accessories"],
      rating: 4.2,
    },
    {
      name: "Minimalist Brass Cuff",
      slug: "minimalist-brass-cuff",
      description: "A simple, hand-hammered raw brass cuff that patinas beautifully with time.",
      price: 39,
      discountPrice: null,
      stock: 60,
      imageUrl: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["accessories"],
      rating: 4.4,
    },
    {
      name: "Silk Pocket Square",
      slug: "silk-pocket-square",
      description: "Add a touch of elegance to your suit with this pure silk pocket square in standard paisley.",
      price: 29,
      discountPrice: null,
      stock: 75,
      imageUrl: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["accessories"],
      rating: 4.5,
    },

    // Footwear (footwear)
    {
      name: "Suede Chelsea Boots",
      slug: "suede-chelsea-boots",
      description: "Premium suede upper with durable elastic side panels and crepe sole.",
      price: 220,
      discountPrice: 195,
      stock: 15,
      imageUrl: "https://images.unsplash.com/photo-1638247025967-b4e38f6893b4?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["footwear"],
      rating: 4.7,
    },
    {
      name: "Minimalist Leather Sneakers",
      slug: "minimalist-leather-sneakers",
      description: "Handcrafted from full-grain calfskin leather with a durable Italian Margom rubber sole.",
      price: 180,
      discountPrice: null,
      stock: 28,
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["footwear"],
      rating: 4.8,
    },
    {
      name: "Leather Penny Loafers",
      slug: "leather-penny-loafers",
      description: "Classic slip-on style crafted from hand-burnished leather with Goodyear welted sole.",
      price: 210,
      discountPrice: 175,
      stock: 20,
      imageUrl: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["footwear"],
      rating: 4.6,
    },
    {
      name: "Runner Knit Sneakers",
      slug: "runner-knit-sneakers",
      description: "Breathable engineering knit upper with lightweight, responsive foam midsole.",
      price: 130,
      discountPrice: null,
      stock: 35,
      imageUrl: "https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["footwear"],
      rating: 4.5,
    },
    {
      name: "Leather Ankle Boots",
      slug: "leather-ankle-boots",
      description: "Premium smooth leather boots featuring a side zip closure and sturdy block heel.",
      price: 195,
      discountPrice: null,
      stock: 12,
      imageUrl: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["footwear"],
      rating: 4.4,
    },
    {
      name: "Classic Suede Loafers",
      slug: "classic-suede-loafers",
      description: "Timeless suede loafers featuring moc-toe stitching and comfortable leather lining.",
      price: 165,
      discountPrice: 140,
      stock: 18,
      imageUrl: "https://images.unsplash.com/photo-1515347619252-60a4bf4eff4c?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["footwear"],
      rating: 4.6,
    },

    // Bags (bags)
    {
      name: "Waterproof Travel Duffle",
      slug: "waterproof-travel-duffle",
      description: "Heavy-duty nylon canvas bag with multiple pockets and shoulder strap.",
      price: 160,
      discountPrice: null,
      stock: 25,
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["bags"],
      rating: 4.8,
    },
    {
      name: "Leather Commuter Briefcase",
      slug: "leather-commuter-briefcase",
      description: "Premium top-grain leather briefcase with a padded laptop compartment and organizing pockets.",
      price: 249,
      discountPrice: 199,
      stock: 12,
      imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["bags"],
      rating: 4.7,
    },
    {
      name: "Canvas Roll-Top Backpack",
      slug: "canvas-roll-top-backpack",
      description: "Waterproof cotton canvas backpack with adjustable leather straps and side access pocket.",
      price: 135,
      discountPrice: null,
      stock: 30,
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["bags"],
      rating: 4.5,
    },
    {
      name: "Leather Crossbody Bag",
      slug: "leather-crossbody-bag",
      description: "Sleek and compact saddle bag style crafted in high-quality textured leather.",
      price: 110,
      discountPrice: null,
      stock: 22,
      imageUrl: "https://images.unsplash.com/photo-1566150905458-1bf1fc15aae9?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["bags"],
      rating: 4.3,
    },
    {
      name: "Everyday Canvas Tote",
      slug: "everyday-canvas-tote",
      description: "Durable cotton duck canvas bag with reinforced base and thick web handles.",
      price: 45,
      discountPrice: 35,
      stock: 100,
      imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["bags"],
      rating: 4.6,
    },
    {
      name: "Nylon Utility Sling Bag",
      slug: "nylon-utility-sling-bag",
      description: "Compact sling bag with dynamic buckle and zippered security pockets.",
      price: 69,
      discountPrice: null,
      stock: 45,
      imageUrl: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["bags"],
      rating: 4.4,
    },

    // Watches (watches)
    {
      name: "Minimalist Leather Watch",
      slug: "minimalist-leather-watch",
      description: "Elegant and clean design watch with premium Italian leather strap.",
      price: 189,
      discountPrice: 149,
      stock: 25,
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["watches"],
      rating: 4.8,
    },
    {
      name: "Chronograph Sport Watch",
      slug: "chronograph-sport-watch",
      description: "Matte black stainless steel case, detailed triple subdials, and highly durable rubber strap.",
      price: 260,
      discountPrice: null,
      stock: 15,
      imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["watches"],
      rating: 4.7,
    },
    {
      name: "Automatic Silver Watch",
      slug: "automatic-silver-watch",
      description: "Timeless automatic movement watch featuring exhibition caseback and link bracelet.",
      price: 350,
      discountPrice: 299,
      stock: 8,
      imageUrl: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["watches"],
      rating: 4.9,
    },
    {
      name: "Rose Gold Mesh Watch",
      slug: "rose-gold-mesh-watch",
      description: "A delicate watch featuring a sunray dial and a flexible stainless steel mesh strap.",
      price: 175,
      discountPrice: null,
      stock: 20,
      imageUrl: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["watches"],
      rating: 4.6,
    },
    {
      name: "Titanium Field Watch",
      slug: "titanium-field-watch",
      description: "Lightweight yet virtually indestructible titanium case with scratch-resistant sapphire crystal.",
      price: 230,
      discountPrice: null,
      stock: 14,
      imageUrl: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["watches"],
      rating: 4.5,
    },
    {
      name: "Classic Dress Gold Watch",
      slug: "classic-dress-gold-watch",
      description: "18k gold plated bezel with Roman numeral indicators and dark brown croc-pattern strap.",
      price: 295,
      discountPrice: 250,
      stock: 10,
      imageUrl: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["watches"],
      rating: 4.8,
    },

    // New Arrivals
    {
      name: "Oversized Linen Blazer",
      slug: "oversized-linen-blazer",
      description: "Relaxed-fit linen blazer perfect for layering in transitional weather.",
      price: 189,
      discountPrice: 159,
      stock: 20,
      imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.6,
    },
    {
      name: "High-Waist Wide Leg Pants",
      slug: "high-waist-wide-leg-pants",
      description: "Flowy wide-leg trousers with a flattering high-rise waist.",
      price: 95,
      discountPrice: null,
      stock: 35,
      imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.5,
    },
    {
      name: "Chunky Knit Cardigan",
      slug: "chunky-knit-cardigan",
      description: "Cozy oversized cardigan in a soft wool blend with horn buttons.",
      price: 128,
      discountPrice: 99,
      stock: 28,
      imageUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.7,
    },
    {
      name: "Performance Running Jacket",
      slug: "performance-running-jacket",
      description: "Lightweight water-resistant jacket with reflective details for night runs.",
      price: 145,
      discountPrice: null,
      stock: 32,
      imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.4,
    },
    {
      name: "Satin Slip Dress",
      slug: "satin-slip-dress",
      description: "Elegant midi slip dress in lustrous satin with adjustable straps.",
      price: 135,
      discountPrice: 110,
      stock: 18,
      imageUrl: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.8,
    },
    {
      name: "Tech Fleece Joggers",
      slug: "tech-fleece-joggers",
      description: "Premium brushed fleece joggers with tapered fit and zip pockets.",
      price: 89,
      discountPrice: null,
      stock: 55,
      imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.6,
    },
    {
      name: "Leather Belt Bag",
      slug: "leather-belt-bag",
      description: "Compact belt bag in pebbled leather with adjustable strap.",
      price: 79,
      discountPrice: 65,
      stock: 40,
      imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.5,
    },
    {
      name: "Retro Polarized Shades",
      slug: "retro-polarized-shades",
      description: "Vintage-inspired acetate frames with gradient polarized lenses.",
      price: 99,
      discountPrice: null,
      stock: 45,
      imageUrl: "https://images.unsplash.com/photo-1572635196233-14bfa7878063?w=600&auto=format&fit=crop&q=60",
      categoryId: categoriesMap["new"],
      rating: 4.3,
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: {
        ...product,
        imageUrl: `https://picsum.photos/seed/${product.slug}/600/600`,
      },
    });
  }

  console.log("Products seeded successfully.");
  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
