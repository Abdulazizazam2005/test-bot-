const prisma = require('../src/database/connection');

const img = (id) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;

const pizzas = [
  {
    name: 'Margarita',
    description: "Klassik italyan pizzasi: pomidor sousi, mozzarella va yangi rayhon.",
    ingredients: 'Pomidor sousi, Mozzarella pishlog\'i, Yangi rayhon, Zaytun moyi',
    imageUrl: img('photo-1574071318508-1cdbab80d002'),
    oldPrice: 75000,
    newPrice: 59000,
    category: 'Klassik',
  },
  {
    name: 'Peperoni',
    description: "Achchiqqina peperoni kolbasasi va cho'ziluvchan mozzarella.",
    ingredients: 'Pomidor sousi, Mozzarella pishlog\'i, Peperoni kolbasasi, Oregano',
    imageUrl: img('photo-1628840042765-356cda07504e'),
    oldPrice: 89000,
    newPrice: 69000,
    category: "Go'shtli",
  },
  {
    name: 'Qazi pizza',
    description: "Milliy ta'm: mazali qazi, piyoz va bulg'or qalampiri bilan.",
    ingredients: "Qazi, Mozzarella pishlog'i, Qizil piyoz, Bulg'or qalampiri, Maxsus sous",
    imageUrl: img('photo-1565299624946-b28f40a0ae38'),
    oldPrice: 105000,
    newPrice: 85000,
    category: "Go'shtli",
  },
  {
    name: 'Pishloqli',
    description: "To'rt xil pishloqning mukammal uyg'unligi.",
    ingredients: "Mozzarella, Parmezan, Cheddar, Gorgonzola, Qaymoqli sous",
    imageUrl: img('photo-1513104890138-7c749659a591'),
    oldPrice: 95000,
    newPrice: 75000,
    category: 'Pishloqli',
  },
];

async function seedIfEmpty() {
  const count = await prisma.product.count();
  if (count > 0) return false;
  await prisma.product.createMany({ data: pizzas });
  return true;
}

module.exports = { seedIfEmpty };

if (require.main === module) {
  seedIfEmpty()
    .then((created) => {
      console.log(created ? '✅ 4 ta pizza bazaga qo\'shildi' : 'ℹ️  Bazada mahsulotlar allaqachon bor');
    })
    .catch((e) => {
      console.error('❌ Seed xatosi:', e.message);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
