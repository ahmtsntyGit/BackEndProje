const router = require("express").Router();
const prisma = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

// 1. TÜM ODALARI GETİR (GET /api/rooms)
router.get("/", async (req, res) => {
  try {
    const rooms = await prisma.room.findMany({ orderBy: { id: "asc" } });
    res.json(rooms);
  } catch (err) {
    console.error("GET /api/rooms error:", err);
    res.status(500).json({ message: "Rooms fetch failed", error: String(err?.message || err) });
  }
});

// 2. YENİ ODA EKLE (POST /api/rooms)
router.post("/", authRequired, adminOnly, async (req, res) => {
  try {
    const { title, price, image, desc } = req.body || {};

    if (!title || price == null || !image || !desc) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const room = await prisma.room.create({
      data: {
        title,
        price: Number(price),
        image,
        desc,
        ownerId: req.user.id
      }
    });

    res.json(room);
  } catch (err) {
    console.error("POST /api/rooms error:", err);
    res.status(500).json({ message: "Room create failed", error: String(err?.message || err) });
  }
});

// 3. ODA SİL (DELETE /api/rooms/:id) - EKSİK OLAN KISIM BURASIYDI
router.delete("/:id", authRequired, async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Önce odayı bulalım (Var mı yok mu?)
    const room = await prisma.room.findUnique({ where: { id } });
    if (!room) {
      return res.status(404).json({ message: "Oda bulunamadı" });
    }

    // YETKİ KONTROLÜ:
    // Sadece 'admin' olanlar VEYA odayı oluşturan kişi (owner) silebilir.
    if (req.user.role !== 'admin' && room.ownerId !== req.user.id) {
      return res.status(403).json({ message: "Bu işlemi yapmaya yetkiniz yok." });
    }

    // Silme işlemi
    await prisma.room.delete({ where: { id } });

    res.json({ success: true, message: "Oda silindi" });
  } catch (err) {
    console.error("DELETE /api/rooms error:", err);
    res.status(500).json({ message: "Room delete failed", error: String(err?.message || err) });
  }
});

module.exports = router;