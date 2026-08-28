const ChamadoModel = require('../models/chamadoModel');

const listar = (req, res) => {
    return res.status(200).json(ChamadoModel.listarTodos());
};

const criar = (req, res) => {
    const { nome, email, categoria, prioridade, assunto, descricao } = req.body;
    const anexo = req.file ? req.file.filename : null;

    if (!nome || !email || !assunto || !descricao) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios.' });
    }

    const novoChamado = ChamadoModel.criar({
        nome,
        email,
        categoria,
        prioridade,
        assunto,
        descricao,
        anexo
    });

    return res.status(201).json({ mensagem: 'Chamado registrado com sucesso!', chamado: novoChamado });
};

const atualizar = (req, res) => {
    const { id } = req.params;
    const chamadoAtualizado = ChamadoModel.atualizar(id, req.body);

    if (!chamadoAtualizado) {
        return res.status(404).json({ mensagem: 'Chamado não encontrado.' });
    }

    return res.status(200).json({ mensagem: 'Chamado atualizado com sucesso!', chamado: chamadoAtualizado });
};

const deletar = (req, res) => {
    const { id } = req.params;
    const deletado = ChamadoModel.deletar(id);

    if (!deletado) {
        return res.status(404).json({ mensagem: 'Chamado não encontrado.' });
    }

    return res.status(200).json({ mensagem: 'Chamado excluído com sucesso!' });
};

module.exports = { listar, criar, atualizar, deletar };