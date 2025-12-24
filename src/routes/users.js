const router = require("express").Router();
const prisma = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

// 1. TÜM KULLANICILARI GETİR
router.get("/", authRequired, adminOnly, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { joinedAt: "desc" },
      select: { id: true, name: true, email: true, role: true, isApproved: true, joinedAt: true }
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Kullanıcılar getirilemedi." });
  }
});

// 2. KULLANICIYI ONAYLA (Approve)
router.put("/:id/approve", authRequired, adminOnly, async (req, res) => {
  try {
    const userId = Number(req.params.id);
    
    await prisma.user.update({
      where: { id: userId },
      data: { isApproved: true } // Onaylı yap
    });

    res.json({ message: "Kullanıcı onaylandı." });
  } catch (err) {
    console.error("Approve hatası:", err);
    res.status(500).json({ message: "Onaylama başarısız.", error: err.message });
  }
});

// 3. KULLANICIYI SİL (Reddet)
router.delete("/:id", authRequired, adminOnly, async (req, res) => {
  try {
    const userId = Number(req.params.id);
    await prisma.user.delete({ where: { id: userId } });
    res.json({ message: "Kullanıcı silindi." });
  } catch (err) {
    res.status(500).json({ message: "Silme başarısız." });
  }
});

module.exports = router;