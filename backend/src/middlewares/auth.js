import jwt from 'jsonwebtoken';

/**
 * Middleware de autenticação JWT
 * Verifica se o token JWT é válido e adiciona os dados do usuário à requisição
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      error: 'Token não fornecido',
      message: 'Acesso negado. Por favor, faça login.' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Adiciona dados do usuário decodificados à requisição
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expirado',
        message: 'Sua sessão expirou. Por favor, faça login novamente.' 
      });
    }
    return res.status(403).json({ 
      error: 'Token inválido',
      message: 'Token de autenticação inválido.' 
    });
  }
}

/**
 * Middleware opcional de autenticação
 * Adiciona dados do usuário se o token existir, mas não bloqueia se não existir
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (error) {
      // Ignora erros de token em rotas opcionais
    }
  }
  
  next();
}
