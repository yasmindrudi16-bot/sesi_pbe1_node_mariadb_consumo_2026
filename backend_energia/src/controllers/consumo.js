const db = require('../db');

function validarId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

function validarConsumo(dados) {
  const { usuarioId, local, equipamento, consumoKwh, mesReferencia, status } = dados;
  const statuses = ['Baixo', 'Normal', 'Elevado'];

  if (!usuarioId || !local || !equipamento || consumoKwh === undefined ||
      consumoKwh === null || !mesReferencia) {
    return 'Informe usuarioId, local, equipamento, consumoKwh e mesReferencia.';
  }
  if (!Number.isFinite(Number(consumoKwh)) || Number(consumoKwh) < 0) {
    return 'consumoKwh deve ser um número maior ou igual a zero.';
  }
  if (status && !statuses.includes(status)) {
    return 'status deve ser Baixo, Normal ou Elevado.';
  }
  return null;
}

exports.cadastrar = async (req, res) => {
  try {
    const erroValidacao = validarConsumo(req.body);
    if (erroValidacao) return res.status(400).json({ mensagem: erroValidacao });

    const {
      usuarioId, local, equipamento, consumoKwh, mesReferencia, status = 'Baixo'
    } = req.body;

    const [resultado] = await db.execute(
      `INSERT INTO consumo
       (usuarioId, local, equipamento, consumoKwh, mesReferencia, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [usuarioId, local.trim(), equipamento.trim(), consumoKwh, mesReferencia.trim(), status]
    );

    return res.status(201).json({
      mensagem: 'Consumo cadastrado com sucesso.',
      id: resultado.insertId
    });
  } catch (erro) {
    if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ mensagem: 'O usuarioId informado não existe.' });
    }
    console.error('Erro ao cadastrar consumo:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao cadastrar consumo.' });
  }
};

exports.listar = async (_req, res) => {
  try {
    const [consumos] = await db.execute(
      `SELECT c.id, c.usuarioId, u.nome AS usuario, c.local, c.equipamento,
              c.consumoKwh, c.mesReferencia, c.status
       FROM consumo c
       INNER JOIN usuario u ON u.id = c.usuarioId
       ORDER BY c.id`
    );
    return res.status(200).json(consumos);
  } catch (erro) {
    console.error('Erro ao listar consumos:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao listar consumos.' });
  }
};

exports.buscarPorId = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }
    const [consumos] = await db.execute(
      `SELECT id, usuarioId, local, equipamento, consumoKwh, mesReferencia, status
       FROM consumo WHERE id = ?`,
      [req.params.id]
    );
    if (!consumos.length) {
      return res.status(404).json({ mensagem: 'Consumo não encontrado.' });
    }
    return res.status(200).json(consumos[0]);
  } catch (erro) {
    console.error('Erro ao buscar consumo:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao buscar consumo.' });
  }
};

exports.atualizar = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }

    const permitidos = ['usuarioId', 'local', 'equipamento', 'consumoKwh', 'mesReferencia', 'status'];
    const campos = [];
    const valores = [];

    for (const campo of permitidos) {
      if (Object.prototype.hasOwnProperty.call(req.body, campo)) {
        campos.push(`${campo} = ?`);
        valores.push(req.body[campo]);
      }
    }

    if (!campos.length) {
      return res.status(400).json({ mensagem: 'Informe ao menos um campo para atualizar.' });
    }
    if (req.body.consumoKwh !== undefined &&
        (!Number.isFinite(Number(req.body.consumoKwh)) || Number(req.body.consumoKwh) < 0)) {
      return res.status(400).json({ mensagem: 'consumoKwh deve ser um número maior ou igual a zero.' });
    }
    if (req.body.status && !['Baixo', 'Normal', 'Elevado'].includes(req.body.status)) {
      return res.status(400).json({ mensagem: 'status deve ser Baixo, Normal ou Elevado.' });
    }

    valores.push(req.params.id);
    const [resultado] = await db.execute(
      `UPDATE consumo SET ${campos.join(', ')} WHERE id = ?`,
      valores
    );

    if (!resultado.affectedRows) {
      return res.status(404).json({ mensagem: 'Consumo não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Consumo atualizado com sucesso.' });
  } catch (erro) {
    if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ mensagem: 'O usuarioId informado não existe.' });
    }
    console.error('Erro ao atualizar consumo:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao atualizar consumo.' });
  }
};

exports.excluir = async (req, res) => {
  try {
    if (!validarId(req.params.id)) {
      return res.status(400).json({ mensagem: 'ID inválido.' });
    }
    const [resultado] = await db.execute(
      'DELETE FROM consumo WHERE id = ?',
      [req.params.id]
    );
    if (!resultado.affectedRows) {
      return res.status(404).json({ mensagem: 'Consumo não encontrado.' });
    }
    return res.status(200).json({ mensagem: 'Consumo excluído com sucesso.' });
  } catch (erro) {
    console.error('Erro ao excluir consumo:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao excluir consumo.' });
  }
};

exports.mediaConsumo = async (req, res) => {
  try {
    const [resultado] = await db.execute(
      `SELECT COUNT(*) AS quantidade,
              COALESCE(ROUND(AVG(consumoKwh), 2), 0) AS mediaKwh,
              COALESCE(ROUND(SUM(consumoKwh), 2), 0) AS totalKwh
       FROM consumo`
    );

    return res.status(200).json({
      mensagem: 'Resumo de consumo calculado com sucesso.',
      quantidadeRegistros: resultado[0].quantidade,
      mediaConsumoKwh: resultado[0].mediaKwh,
      consumoTotalKwh: resultado[0].totalKwh
    });
  } catch (erro) {
    console.error('Erro ao calcular média de consumo:', erro);
    return res.status(500).json({ mensagem: 'Erro interno ao calcular média de consumo.' });
  }
};
