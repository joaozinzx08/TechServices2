let chamados = [];
let idAtual = 1;

module.exports = {
    listarTodos: () => chamados,

    criar: (dados) => {
        const novoChamado = {
            id: idAtual++,
            nome: dados.nome,
            email: dados.email,
            categoria: dados.categoria,
            prioridade: dados.prioridade,
            assunto: dados.assunto,
            descricao: dados.descricao,
            anexo: dados.anexo || null,
            status: 'Em Aberto',
            dataCriacao: new Date().toISOString()
        };
        chamados.push(novoChamado);
        return novoChamado;
    },

    atualizar: (id, dados) => {
        const index = chamados.findIndex(c => c.id === Number(id));
        if (index === -1) return false;

        chamados[index] = {
            ...chamados[index],
            status: dados.status || chamados[index].status,
            prioridade: dados.prioridade || chamados[index].prioridade,
            categoria: dados.categoria || chamados[index].categoria
        };

        return chamados[index];
    },

    deletar: (id) => {
        const index = chamados.findIndex(c => c.id === Number(id));
        if (index === -1) return false;

        chamados.splice(index, 1);
        return true;
    }
};