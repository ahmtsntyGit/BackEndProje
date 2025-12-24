const bcrypt = require("bcrypt");
const prisma = require("../src/db");

async function main() {
  console.log("Seed başlıyor...");

  const adminEmail = "admin@otel.com";
  const adminPass = "Admin1234!";

  const adminHash = await bcrypt.hash(adminPass, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Admin",
      email: adminEmail,
      password: adminHash,
      role: "admin"
    }
  });

  const userEmail = "user@otel.com";
  const userPass = "User1234!";
  const userHash = await bcrypt.hash(userPass, 10);

  const user = await prisma.user.upsert({
  where: { email: userEmail },
  update: {
    name: "Demo User",
    role: "user"
  },
  create: {
    name: "Demo User",
    email: userEmail,
    password: userHash,
    role: "user"
  }
});

// 1 Yönetici (Manager)
const managerEmail = "manager@otel.com";
const managerPass = "Manager1234!";
const managerHash = await bcrypt.hash(managerPass, 10);

const manager = await prisma.user.upsert({
  where: { email: managerEmail },
  update: {
    name: "Demo Manager",
    role: "manager"
  },
  create: {
    name: "Demo Manager",
    email: managerEmail,
    password: managerHash,
    role: "manager"
  }
});

console.log("Demo User:", userEmail, userPass);
console.log("Demo Manager:", managerEmail, managerPass);

const rooms = [
  {
    id: 101,
    title: "Atakule View Suite",
    price: 5500,
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=2074&auto=format&fit=crop",
    desc: "Çankaya'nın kalbinde, panoramik Atakule manzaralı lüks süit.",
    ownerId: admin.id
  },
  {
    id: 102,
    title: "Kuğulu Park Residence",
    price: 4800,
    image: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=2070&auto=format&fit=crop",
    desc: "Şehrin yeşil dokusuyla iç içe, huzurlu ve modern bir yaşam alanı.",
    ownerId: admin.id
  },
  {
    id: 103,
    title: "Tunalı Loft",
    price: 3200,
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    desc: "Tunalı Hilmi'nin enerjisine yakın, sanatla dolu endüstriyel tasarım.",
    ownerId: admin.id
  },
  {
    id: 104,
    title: "Bilkent Haven",
    price: 6000,
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop",
    desc: "Doğa ile baş başa, sakin ve sofistike bir kaçış noktası.",
    ownerId: admin.id
  },
  {
    id: 105,
    title: "İncek Garden Villa",
    price: 7500,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?q=80&w=2070&auto=format&fit=crop",
    desc: "Özel havuzlu ve geniş bahçeli, şehrin gürültüsünden uzak villa.",
    ownerId: admin.id
  }
];

  for (const r of rooms) {
    await prisma.room.upsert({
      where: { id: r.id },
      update: {
        title: r.title,
        price: r.price,
        desc: r.desc,
        image: r.image,
        ownerId: r.ownerId
      },
      create: r
    });
  }

  console.log("Seed tamamlandı. Admin:", adminEmail, adminPass);
}

main()
  .catch((e) => {
    console.error("Seed hata:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
