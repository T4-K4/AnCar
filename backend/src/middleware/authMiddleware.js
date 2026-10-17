import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.warn('⚠️ [Auth Middleware] Bearer token başlıkta bulunamadı!');
      return res.status(401).json({
        success: false,
        message: 'Yetkilendirme tokenı bulunamadı. Lütfen giriş yapın.'
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'ancarsecretkey';

    // Token doğrulama
    const decoded = jwt.verify(token, secret);

    // Token geçerliyse kullanıcı bilgilerini doğrudan request'e iliştir
    req.user = decoded;
    next();
  } catch (error) {
    console.error('❌ [Auth Middleware Hatası]:', error.message);
    return res.status(403).json({
      success: false,
      message: 'Geçersiz veya süresi dolmuş oturum. Hata: ' + error.message
    });
  }
};

export const checkRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Oturum açılmamış.' });
    }

    const userRole = (req.user.role || '').toUpperCase();
    const hasRole = allowedRoles.map(r => r.toUpperCase()).includes(userRole);

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: 'Bu işlem için yetkiniz bulunmuyor.'
      });
    }

    next();
  };
};

export default { verifyToken, checkRole };