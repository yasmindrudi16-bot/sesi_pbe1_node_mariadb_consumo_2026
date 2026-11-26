const db = require('../db');

function validarId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

exports.cadastrar = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ mensagem: 'Informe nome, email e senha.' });
    }

    const [resultado] = await db.execute(
      'INSERT INTO usuario (nome, email, senha) VALUES (?, ?, PASSWORD(?))',
      [nome.trim(), email.trim(), senha]
    );

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      id: resultado.insertId
    });
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: 'Este email já está cadastrado.' });
    }
    console.error('Erro ao cadastrar usuário:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao cadastrar usuário.' });
  }
};

exports.listar = async (_req, res) => {
  try {
    const [usuarios] = await db.execute(
      'SELECT id, nome, email FROM usuario ORDER BY id'
    );
    return res.status(200).json(usuarios);
  } catch (erro) {
    console.error('Erro ao listar usuários:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao listar usuários.' });
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }
    const [usuarios] = await db.execute(
      'SELECT id, nome, email FROM usuario WHERE id = ?',
      [req.params.id]
    );
    if (!usuarios.length) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }
    return res.status(200).json(usuarios[0]);
  } catch (erro) {
    console.error('Erro ao buscar usuário:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao buscar usuário.' });
  }
};

exports.atualizar = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }

    const { nome, email, senha } = req.body;
    if (!nome && !email && !senha) {
      return res.status(400).json({ mensagem: 'Informe ao menos um campo para atualizar.' });
    }

    const campos = [];
    const valores = [];
    if (nome) { campos.push('nome = ?'); valores.push(nome.trim()); }
    if (email) { campos.push('email = ?'); valores.push(email.trim()); }
    if (senha) { campos.push('senha = PASSWORD(?)'); valores.push(senha); }
    valores.push(req.params.id);

    const [resultado] = await db.execute(
      `UPDATE usuario SET ${campos.join(', ')} WHERE id = ?`,
      valores
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Usuário atualizado com sucesso.' });
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensagem: 'Este email já está em uso.' });
    }
    console.error('Erro ao atualizar usuário:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao atualizar usuário.' });
  }
};

exports.excluir = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }
    const [resultado] = await db.execute(
      'DELETE FROM usuario WHERE id = ?',
      [req.params.id]
    );
    if (!resultado.affectedRows) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Usuário excluído com sucesso.' });
  } catch (erro) {
    if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        mensagem: 'Não é possível excluir este usuário: existem consumos vinculados a ele.'
      });
    }
    console.error('Erro ao excluir usuário:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao excluir usuário.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ mensagem: 'Informe email e senha.' });
    }

    const [usuarios] = await db.execute(
      'SELECT id, nome, email FROM usuario WHERE email = ? AND senha = PASSWORD(?)',
      [email.trim(), senha]
    );

    if (!usuarios.length) {
      return res.status(401).json({ mensagem: 'Email ou senha inválidos.' });
    }

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      usuario: usuarios[0]
    });
  } catch (erro) {
    console.error('Erro no login:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao realizar login.' });
  }
};
