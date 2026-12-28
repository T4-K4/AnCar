// Basit istek sınırlayıcı: aynı IP kısa sürede çok fazla deneme yaparsa engeller.
// Şifre ve doğrulama kodu tahmin etme (brute force) saldırılarına karşı.
export const rateLimit = ({ max, windowMinutes }) => {
  const hits = new Map();
  const windowMs = windowMinutes * 60 * 1000;

  return (req, res, next) => {
    const now = Date.now();
    const entry = hits.get(req.ip);

    if (!entry || now > entry.resetAt) {
      hits.set(req.ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (entry.count >= max) {
      return res.status(429).json({ message: `Çok fazla deneme yapıldı. ${windowMinutes} dakika sonra tekrar deneyin.` });
    }
    entry.count++;
    next();
  };
};
