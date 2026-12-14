
import prisma from "./prisma.js";

// =====================================================
// CATEGORIES
// =====================================================

const categories = [
  {
    name: "Pain & Fever Relief",
    description: "Demo products for pain and fever relief.",
  },
  {
    name: "First Aid",
    description: "Basic first aid and wound care products.",
  },
  {
    name: "Vitamins & Supplements",
    description: "Demo vitamins and nutritional supplements.",
  },
  {
    name: "Baby Care",
    description: "Baby hygiene and care essentials.",
  },
  {
    name: "Personal Hygiene",
    description: "Daily personal hygiene products.",
  },
  {
    name: "Medical Equipment",
    description: "Basic home health monitoring equipment.",
  },
  {
    name: "Cold & Respiratory Care",
    description: "Basic respiratory care and hygiene products.",
  },
  {
    name: "Digestive Health",
    description: "Digestive care and hydration products.",
  },
];

// =====================================================
// DEMO PRODUCTS
// Prices are illustrative FCFA amounts.
// =====================================================

const products = [
  // PAIN & FEVER RELIEF
  {
    sku: "FM-PF-001",
    category: "Pain & Fever Relief",
    name: "Paracetamol 500 mg",
    description: "Demo product for pain and fever relief. Produit de démonstration.",
    manufacturer: "Demo Manufacturer",
    activeIngredient: "Paracetamol",
    dosage: "500 mg",
    form: "Tablet",
    price: 500,
    stock: 100,
    requiresPrescription: false,
    imageUrl: "/products/paracetamol-500mg.jpg",
  },
  {
    sku: "FM-PF-002",
    category: "Pain & Fever Relief",
    name: "Ibuprofen 200 mg",
    description: "Demo anti-inflammatory medicine. Produit de démonstration.",
    manufacturer: "Demo Manufacturer",
    activeIngredient: "Ibuprofen",
    dosage: "200 mg",
    form: "Tablet",
    price: 800,
    stock: 60,
    requiresPrescription: false,
    imageUrl: "/products/ibuprofen-200mg.jpg",
  },
  {
    sku: "FM-PF-003",
    category: "Pain & Fever Relief",
    name: "Pain Relief Gel",
    description: "Demo topical pain relief product. Gel de démonstration.",
    manufacturer: "Demo Manufacturer",
    activeIngredient: null,
    dosage: null,
    form: "Gel",
    price: 2500,
    stock: 30,
    requiresPrescription: false,
    imageUrl: "/products/pain-relief-gel.jpg",
  },

  // FIRST AID
  {
    sku: "FM-FA-001",
    category: "First Aid",
    name: "Sterile Gauze",
    description: "Sterile gauze pads for basic wound care.",
    manufacturer: "Demo Medical",
    activeIngredient: null,
    dosage: null,
    form: "Medical dressing",
    price: 1000,
    stock: 80,
    requiresPrescription: false,
    imageUrl: "/products/sterile-gauze.jpg",
  },
  {
    sku: "FM-FA-002",
    category: "First Aid",
    name: "Adhesive Bandages",
    description: "Adhesive bandages for minor cuts and scratches.",
    manufacturer: "Demo Medical",
    activeIngredient: null,
    dosage: null,
    form: "Bandages",
    price: 750,
    stock: 100,
    requiresPrescription: false,
    imageUrl: "/products/adhesive-bandages.jpg",
  },
  {
    sku: "FM-FA-003",
    category: "First Aid",
    name: "Medical Adhesive Tape",
    description: "Adhesive tape for securing dressings.",
    manufacturer: "Demo Medical",
    activeIngredient: null,
    dosage: null,
    form: "Tape",
    price: 1200,
    stock: 45,
    requiresPrescription: false,
    imageUrl: "/products/medical-adhesive-tape.jpg",
  },

  // VITAMINS
  {
    sku: "FM-VT-001",
    category: "Vitamins & Supplements",
    name: "Vitamin C 500 mg",
    description: "Demo vitamin C supplement.",
    manufacturer: "Demo Nutrition",
    activeIngredient: "Vitamin C",
    dosage: "500 mg",
    form: "Tablet",
    price: 2000,
    stock: 50,
    requiresPrescription: false,
    imageUrl: "/products/vitamin-c-500mg.jpg",
  },
  {
    sku: "FM-VT-002",
    category: "Vitamins & Supplements",
    name: "Multivitamin Complex",
    description: "Demo multivitamin supplement.",
    manufacturer: "Demo Nutrition",
    activeIngredient: "Multivitamins",
    dosage: null,
    form: "Tablet",
    price: 3500,
    stock: 40,
    requiresPrescription: false,
    imageUrl: "/products/multivitamin-complex.jpg",
  },
  {
    sku: "FM-VT-003",
    category: "Vitamins & Supplements",
    name: "Vitamin D Supplement",
    description: "Demo vitamin D supplement.",
    manufacturer: "Demo Nutrition",
    activeIngredient: "Vitamin D",
    dosage: null,
    form: "Capsule",
    price: 3000,
    stock: 35,
    requiresPrescription: false,
    imageUrl: "/products/vitamin-d-supplement.jpg",
  },

  // BABY CARE
  {
    sku: "FM-BC-001",
    category: "Baby Care",
    name: "Baby Diapers",
    description: "Demo baby diaper pack.",
    manufacturer: "Demo Baby",
    activeIngredient: null,
    dosage: null,
    form: "Pack",
    price: 4500,
    stock: 35,
    requiresPrescription: false,
    imageUrl: "/products/baby-diapers.jpg",
  },
  {
    sku: "FM-BC-002",
    category: "Baby Care",
    name: "Baby Wet Wipes",
    description: "Gentle demo baby cleaning wipes.",
    manufacturer: "Demo Baby",
    activeIngredient: null,
    dosage: null,
    form: "Pack",
    price: 1500,
    stock: 60,
    requiresPrescription: false,
    imageUrl: "/products/baby-wet-wipes.jpg",
  },
  {
    sku: "FM-BC-003",
    category: "Baby Care",
    name: "Baby Cleansing Wash",
    description: "Demo baby hygiene wash.",
    manufacturer: "Demo Baby",
    activeIngredient: null,
    dosage: null,
    form: "Liquid",
    price: 2500,
    stock: 25,
    requiresPrescription: false,
    imageUrl: "/products/baby-cleansing-wash.jpg",
  },

  // PERSONAL HYGIENE
  {
    sku: "FM-PH-001",
    category: "Personal Hygiene",
    name: "Antibacterial Soap",
    description: "Demo daily hygiene soap.",
    manufacturer: "Demo Care",
    activeIngredient: null,
    dosage: null,
    form: "Soap",
    price: 700,
    stock: 90,
    requiresPrescription: false,
    imageUrl: "/products/antibacterial-soap.jpg",
  },
  {
    sku: "FM-PH-002",
    category: "Personal Hygiene",
    name: "Toothpaste",
    description: "Demo toothpaste for daily oral hygiene.",
    manufacturer: "Demo Care",
    activeIngredient: null,
    dosage: null,
    form: "Paste",
    price: 1200,
    stock: 70,
    requiresPrescription: false,
    imageUrl: "/products/toothpaste.jpg",
  },
  {
    sku: "FM-PH-003",
    category: "Personal Hygiene",
    name: "Sanitary Pads",
    description: "Demo sanitary pad pack.",
    manufacturer: "Demo Care",
    activeIngredient: null,
    dosage: null,
    form: "Pack",
    price: 1000,
    stock: 80,
    requiresPrescription: false,
    imageUrl: "/products/sanitary-pads.jpg",
  },

  // MEDICAL EQUIPMENT
  {
    sku: "FM-ME-001",
    category: "Medical Equipment",
    name: "Digital Thermometer",
    description: "Digital thermometer for body temperature monitoring.",
    manufacturer: "Demo Medical",
    activeIngredient: null,
    dosage: null,
    form: "Device",
    price: 3500,
    stock: 20,
    requiresPrescription: false,
    imageUrl: "/products/digital-thermometer.jpg",
  },
  {
    sku: "FM-ME-002",
    category: "Medical Equipment",
    name: "Blood Pressure Monitor",
    description: "Demo automatic blood pressure monitor.",
    manufacturer: "Demo Medical",
    activeIngredient: null,
    dosage: null,
    form: "Device",
    price: 18000,
    stock: 10,
    requiresPrescription: false,
    imageUrl: "/products/blood-pressure-monitor.jpg",
  },
  {
    sku: "FM-ME-003",
    category: "Medical Equipment",
    name: "Glucose Meter",
    description: "Demo blood glucose monitoring device.",
    manufacturer: "Demo Medical",
    activeIngredient: null,
    dosage: null,
    form: "Device",
    price: 12000,
    stock: 12,
    requiresPrescription: false,
    imageUrl: "/products/glucose-meter.jpg",
  },

  // COLD & RESPIRATORY CARE
  {
    sku: "FM-CR-001",
    category: "Cold & Respiratory Care",
    name: "Saline Nasal Spray",
    description: "Demo saline nasal hygiene product.",
    manufacturer: "Demo Care",
    activeIngredient: "Saline solution",
    dosage: null,
    form: "Nasal spray",
    price: 2500,
    stock: 30,
    requiresPrescription: false,
    imageUrl: "/products/saline-nasal-spray.jpg",
  },
  {
    sku: "FM-CR-002",
    category: "Cold & Respiratory Care",
    name: "Disposable Face Masks",
    description: "Pack of disposable protective face masks.",
    manufacturer: "Demo Medical",
    activeIngredient: null,
    dosage: null,
    form: "Pack",
    price: 1500,
    stock: 100,
    requiresPrescription: false,
    imageUrl: "/products/disposable-face-masks.jpg",
  },
  {
    sku: "FM-CR-003",
    category: "Cold & Respiratory Care",
    name: "Soft Facial Tissues",
    description: "Soft disposable tissues.",
    manufacturer: "Demo Care",
    activeIngredient: null,
    dosage: null,
    form: "Pack",
    price: 800,
    stock: 75,
    requiresPrescription: false,
    imageUrl: "/products/soft-facial-tissues.jpg",
  },

  // DIGESTIVE HEALTH
  {
    sku: "FM-DH-001",
    category: "Digestive Health",
    name: "Oral Rehydration Salts",
    description: "Demo oral rehydration product. Follow pharmacist guidance.",
    manufacturer: "Demo Health",
    activeIngredient: "Oral rehydration salts",
    dosage: null,
    form: "Sachet",
    price: 500,
    stock: 80,
    requiresPrescription: false,
    imageUrl: "/products/oral-rehydration-salts.jpg",
  },
  {
    sku: "FM-DH-002",
    category: "Digestive Health",
    name: "Antacid Tablets",
    description: "Demo antacid product. Product details require pharmacist validation.",
    manufacturer: "Demo Health",
    activeIngredient: "Demo antacid formulation",
    dosage: null,
    form: "Tablet",
    price: 1500,
    stock: 40,
    requiresPrescription: false,
    imageUrl: "/products/antacid-tablets.jpg",
  },
  {
    sku: "FM-DH-003",
    category: "Digestive Health",
    name: "Probiotic Supplement",
    description: "Demo probiotic supplement.",
    manufacturer: "Demo Health",
    activeIngredient: "Probiotic blend",
    dosage: null,
    form: "Capsule",
    price: 4000,
    stock: 25,
    requiresPrescription: false,
    imageUrl: "/products/probiotic-supplement.jpg",
  },
];

// =====================================================
// SEED DATABASE
// =====================================================

async function main() {
  console.log("Starting FastMedicSomone demo catalogue seed...");

  const categoryIds = new Map<string, number>();

  // Create or update categories
  for (const category of categories) {
    const savedCategory = await prisma.category.upsert({
      where: { name: category.name },
      update: {
        description: category.description,
        isActive: true,
      },
      create: {
        ...category,
        isActive: true,
      },
    });

    categoryIds.set(savedCategory.name, savedCategory.id);

    console.log(`Category ready: ${savedCategory.name}`);
  }

  // Create or update products
  for (const product of products) {
    const categoryId = categoryIds.get(product.category);

    if (!categoryId) {
      throw new Error(`Category not found: ${product.category}`);
    }

    const productData = {
      name: product.name,
      description: product.description,
      categoryId,
      manufacturer: product.manufacturer,
      activeIngredient: product.activeIngredient,
      dosage: product.dosage,
      form: product.form,
      price: product.price,
      stock: product.stock,
      requiresPrescription: product.requiresPrescription,
      isAvailable: true,
      imageUrl: product.imageUrl,
    };

    const savedProduct = await prisma.product.upsert({
      where: { sku: product.sku },
      update: productData,
      create: {
        ...productData,
        sku: product.sku,
      },
    });

    console.log(`Product ready: ${savedProduct.name}`);
  }

  console.log("--------------------------------");
  console.log("FastMedicSomone catalogue seeded!");
  console.log(`Categories: ${categories.length}`);
  console.log(`Products: ${products.length}`);
  console.log("--------------------------------");
}

main()
  .catch((error) => {
    console.error("Catalogue seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
