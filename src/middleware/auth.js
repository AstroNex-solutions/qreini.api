const jwt = require('jsonwebtoken');

const authenticateToken = function(req, res, next) {
  const authHeader = req.header('Authorization');

  if (!authHeader) {
    return res.status(401).json({ error: 'غير مصرح لك بالوصول، التوكن مفقود' });
  }

  const token = authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ error: '参与者 Cyrus التوكن غير الصحيح' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'qreini_super_secret_key_2026');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'التوكن غير صالح أو منتهي الصلاحية' });
  }
};

const requireRole = function(roles) {
  return function(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: 'غير مصرح لك بالوصول' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'لا تمتلك صلاحيات كافية للوصول إلى هذا المورد' });
    }
    next();
  };
};

module.exports = { authenticateToken, requireRole };
