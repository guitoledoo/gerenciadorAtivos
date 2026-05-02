const jwt = require('jsonwebtoken');

// 🔴 MIDDLEWARE DE AUTENTICAÇÃO
// Verifica se o usuário tem um token válido
function verificarAutenticacao(req, res, next) {
  // Procurar pelo header Authorization
  const token = req.headers.authorization;

  // Validar se o token foi enviado
  if (!token) {
    return res.status(401).json({ 
      erro: true, 
      mensagem: 'Token não fornecido. Faça login primeiro.' 
    });
  }

  // O token vem em formato "Bearer xxxxx"
  // Precisamos extrair apenas o "xxxxx"
  const tokenLimpo = token.split(' ')[1];

  if (!tokenLimpo) {
    return res.status(401).json({ 
      erro: true, 
      mensagem: 'Formato de token inválido. Use: Bearer TOKEN' 
    });
  }

  try {
    // Verificar se o token é válido (não foi alterado e não expirou)
    const usuarioDecodificado = jwt.verify(tokenLimpo, process.env.JWT_SECRET);

    // Adicionar informações do usuário na requisição
    // Assim as próximas funções conseguem acessar req.usuario
    req.usuario = {
      id: usuarioDecodificado.id,
      email: usuarioDecodificado.email,
      tipo_usuario: usuarioDecodificado.tipo_usuario
    };

    // Continuar para a próxima função
    next();
  } catch (erro) {
    return res.status(401).json({ 
      erro: true, 
      mensagem: 'Token inválido ou expirado. Faça login novamente.' 
    });
  }
}

module.exports = verificarAutenticacao;