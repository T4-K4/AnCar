import jwt from 'jsonwebtoken';

// Bearer token'ı doğrular ve kullanıcıyı req.user'a koyar
export const authGuard = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Oturum açılmamış. Lütfen giriş yapın.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Geçersiz veya süresi dolmuş oturum.' });
  }
};
