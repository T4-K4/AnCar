// Tarayıcıya güvenlik başlıkları gönderir
export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); // dosya türü tahminini kapatır
  res.setHeader('X-Frame-Options', 'DENY'); // sitenin başka sayfada çerçeveye alınmasını engeller
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
};

// Beklenmeyen hatalarda iç detayları kullanıcıya göstermez
export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.name === 'MulterError' || err.message?.startsWith('Sadece')) {
    return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Dosya en fazla 5 MB olabilir.' : err.message });
  }
  res.status(500).json({ message: 'Sunucu hatası.' });
};
