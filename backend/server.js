const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('database.db');

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Criação da tabela com tipos corretos
db.exec(`
  CREATE TABLE IF NOT EXISTS chamados (
    id INTEGER PRIMARY KEY,
    nome TEXT,
    email TEXT,
    categoria TEXT,
    prioridade TEXT,
    assunto TEXT,
    descricao TEXT,
    imagem TEXT,
    status TEXT
  )
`);

// Rota de Login
app.post('/api/login', (req, res) => {
  const { usuario, senha } = req.body;
  if (usuario && senha) {
    return res.json({ token: 'sessao-valida-sqlite', usuario: { nome: usuario } });
  }
  return res.status(400).json({ mensagem: 'Preencha todos os campos.' });
});

// Listar todos os chamados
app.get('/api/chamados', (req, res) => {
  try {
    const chamados = db.prepare('SELECT * FROM chamados ORDER BY id DESC').all();
    res.json(chamados);
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao buscar chamados.' });
  }
});

// Criar novo chamado
app.post('/api/chamados', (req, res) => {
  const c = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO chamados (id, nome, email, categoria, prioridade, assunto, descricao, imagem, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(Number(c.id), c.nome, c.email, c.categoria, c.prioridade, c.assunto, c.descricao, c.imagem, c.status || 'Aberto');
    res.status(201).json({ mensagem: 'Chamado criado no SQLite!' });
  } catch (error) {
    res.status(500).json({ mensagem: 'Erro ao salvar no banco.' });
  }
});

// Atualizar status para Resolvido (com id convertido para Number)
app.patch('/api/chamados/:id', (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  try {
    const stmt = db.prepare('UPDATE chamados SET status = ? WHERE id = ?');
    const result = stmt.run(status, id);

    if (result.changes > 0) {
      return res.json({ mensagem: 'Status atualizado com sucesso!' });
    } else {
      return res.status(404).json({ mensagem: 'Chamado não encontrado no banco.' });
    }
  } catch (error) {
    return res.status(500).json({ mensagem: 'Erro interno ao atualizar banco.' });
  }
});

app.listen(3000, () => {
  console.log('Servidor rodando com SQLite na porta 3000!');
});