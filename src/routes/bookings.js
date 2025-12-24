const router = require("express").Router();
const prisma = require("../db");
const { authRequired, adminOnly } = require("../middleware/auth");

// 1. TÜM REZERVASYONLARI GETİR (Admin için detaylı liste)
router.get("/", authRequired, adminOnly, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: true, // Kullanıcı detaylarını (isim vs) getir
        room: true  // Oda detaylarını (başlık vs) getir
      }
    });
    res.json(bookings);
  } catch (err) {
    console.error("GET /api/bookings error:", err);
    res.status(500).json({ message: "Bookings fetch failed" });
  }
});

// 2. KULLANICININ KENDİ REZERVASYONLARI
router.get("/mine", authRequired, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: { room: true }
    });
    res.json(bookings);
  } catch (err) {
    console.error("GET /api/bookings/mine error:", err);
    res.status(500).json({ message: "My bookings fetch failed" });
  }
});

// 3. YENİ REZERVASYON OLUŞTUR (ÇAKIŞMA KONTROLLÜ)
router.post("/", authRequired, async (req, res) => {
  try {
    const { roomId, checkIn, checkOut, guests } = req.body;
    
    // Temel Validasyon
    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({ message: "Eksik bilgi." });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const today = new Date();
    today.setHours(0,0,0,0);

    // Tarih Mantık Kontrolleri
    if (start < today) {
        return res.status(400).json({ message: "Geçmiş tarihe rezervasyon yapılamaz." });
    }
    if (end <= start) {
        return res.status(400).json({ message: "Çıkış tarihi girişten sonra olmalıdır." });
    }

    // --- ÇAKIŞMA KONTROLÜ (OVERLAP CHECK) ---
    // Seçilen odada, seçilen tarih aralığına denk gelen başka rezervasyon var mı?
    // Mantık: (YeniGiris < EskiCikis) VE (YeniCikis > EskiGiris) ise çakışma vardır.
    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        roomId: Number(roomId),
        AND: [
          { checkIn: { lt: end } },  // Mevcut giriş, yeni çıkıştan küçükse
          { checkOut: { gt: start } } // Mevcut çıkış, yeni girişten büyükse
        ]
      }
    });

    if (conflictingBooking) {
      return res.status(400).json({ message: "Seçilen tarihlerde bu oda maalesef dolu." });
    }
    // ----------------------------------------

    // Odayı bul (Fiyat hesaplamak için)
    const room = await prisma.room.findUnique({ where: { id: Number(roomId) } });
    if (!room) return res.status(404).json({ message: "Oda bulunamadı." });

    // Gün sayısını hesapla
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    const totalPrice = diffDays * room.price;

    // Kaydet
    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        roomId: Number(roomId),
        checkIn: start,
        checkOut: end,
        guests: Number(guests || 1),
        totalPrice: totalPrice
      }
    });

    res.json(booking);

  } catch (err) {
    console.error("POST /api/bookings error:", err);
    res.status(500).json({ message: "Rezervasyon oluşturulamadı.", error: err.message });
  }
});

module.exports = router;