document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificação de Autenticação
    const usuarioLogado = localStorage.getItem('token') || localStorage.getItem('usuario');
    if (!usuarioLogado) {
        window.location.href = 'login.html';
        return;
    }

    const API_URL = 'http://localhost:3000/api/chamados';

    // Elementos DOM
    const formChamado = document.getElementById('formChamado');
    const searchInput = document.getElementById('searchInput');
    const filterPrioridade = document.getElementById('filterPrioridade');
    const listaChamados = document.getElementById('listaChamados');
    const dropzone = document.getElementById('dropzone');
    const anexoInput = document.getElementById('anexo');
    const fileInfo = document.getElementById('fileInfo');
    const toastAlert = document.getElementById('toastAlert');
    const btnLogout = document.getElementById('btnLogout');

    let todosChamados = [];
    let imagemBase64 = '';

    carregarChamados();

    // Logout
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }

    // Processar Arquivo Anexo em Base64 com Promise (Garante que a foto carrega antes do submit)
    const lerArquivoBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(file);
        });
    };

    if (dropzone && anexoInput) {
        dropzone.addEventListener('click', () => anexoInput.click());
        
        anexoInput.addEventListener('change', async () => {
            const file = anexoInput.files[0];
            if (file) {
                try {
                    fileInfo.textContent = `Carregando: ${file.name}...`;
                    imagemBase64 = await lerArquivoBase64(file);
                    fileInfo.textContent = `✔ Anexado: ${file.name}`;
                } catch (e) {
                    fileInfo.textContent = 'Erro ao ler arquivo.';
                    imagemBase64 = '';
                }
            }
        });
    }

    // Envio do Form de Chamados
    if (formChamado) {
        formChamado.addEventListener('submit', async (e) => {
            e.preventDefault();

            const novoChamado = {
                id: Date.now(),
                nome: document.getElementById('nome').value.trim(),
                email: document.getElementById('email').value.trim(),
                categoria: document.getElementById('categoria').value,
                prioridade: document.getElementById('prioridade').value,
                assunto: document.getElementById('assunto').value.trim(),
                descricao: document.getElementById('descricao').value.trim(),
                imagem: imagemBase64, // Pega a string Base64 pronta
                status: 'Aberto'
            };

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(novoChamado)
                });

                if (!response.ok) throw new Error();
                
                mostrarToast('Chamado com anexo salvo no banco!', 'success');
                limparFormulario();
                await carregarChamados();
            } catch (error) {
                todosChamados.unshift(novoChamado);
                salvarStorageLocal();
                mostrarToast('Chamado registrado localmente!', 'success');
                limparFormulario();
                atualizarEstatisticas(todosChamados);
                aplicarFiltros();
            }
        });
    }

    if (searchInput) searchInput.addEventListener('input', aplicarFiltros);
    if (filterPrioridade) filterPrioridade.addEventListener('change', aplicarFiltros);

    async function carregarChamados() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error();
            todosChamados = await response.json();
            salvarStorageLocal();
        } catch (error) {
            const dadosLocais = localStorage.getItem('chamados_db');
            todosChamados = dadosLocais ? JSON.parse(dadosLocais) : [];
        }
        atualizarEstatisticas(todosChamados);
        aplicarFiltros();
    }

    function aplicarFiltros() {
        const termoBusca = searchInput ? searchInput.value.toLowerCase() : '';
        const prioridadeSelecionada = filterPrioridade ? filterPrioridade.value : 'TODAS';

        const chamadosFiltrados = todosChamados.filter(item => {
            if (item.status === 'Resolvido') return false;

            const bateBusca = (
                item.assunto?.toLowerCase().includes(termoBusca) ||
                item.nome?.toLowerCase().includes(termoBusca) ||
                String(item.id).includes(termoBusca)
            );
            const batePrioridade = (prioridadeSelecionada === 'TODAS' || item.prioridade === prioridadeSelecionada);

            return bateBusca && batePrioridade;
        });

        renderizarLista(chamadosFiltrados);
    }

    function renderizarLista(lista) {
        if (!listaChamados) return;

        if (lista.length === 0) {
            listaChamados.innerHTML = `<p style="color: #64748b; font-size: 0.88rem; text-align: center; padding: 20px;">Nenhum chamado pendente.</p>`;
            return;
        }

        listaChamados.innerHTML = lista.map(item => {
            const badgeClass = item.prioridade === 'Alta' ? 'badge-alta' : item.prioridade === 'Média' ? 'badge-media' : 'badge-baixa';
            
            const htmlImagem = item.imagem ? `
                <div style="margin-top: 10px;">
                    <strong style="font-size: 0.78rem; color: #64748b; display: block; margin-bottom: 4px;">Anexo:</strong>
                    <img src="${item.imagem}" alt="Anexo" style="max-width: 100%; max-height: 180px; border-radius: 8px; border: 1px solid #e2e8f0; object-fit: contain;">
                </div>
            ` : '';

            return `
                <div class="ticket-item" id="ticket-${item.id}">
                    <div class="ticket-top">
                        <span class="ticket-id">#${item.id}</span>
                        <span class="badge ${badgeClass}">${item.prioridade || 'Média'}</span>
                    </div>
                    <div class="ticket-title">${item.assunto || 'Sem Assunto'}</div>
                    <div class="ticket-desc">${item.descricao || ''}</div>
                    
                    ${htmlImagem}

                    <div class="ticket-footer">
                        <span><strong style="color:#334155;">Solicitante:</strong> ${item.nome || 'Anônimo'}</span>
                        <button onclick="marcarComoResolvido(${item.id})" style="background: #10b981; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 0.78rem; cursor: pointer; display: flex; align-items: center; gap: 4px; transition: background 0.2s;">
                            ✓ Marcar como Resolvido
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        if (window.lucide) window.lucide.createIcons();
    }

    window.marcarComoResolvido = async function(id) {
        const index = todosChamados.findIndex(c => Number(c.id) === Number(id));
        if (index !== -1) {
            todosChamados[index].status = 'Resolvido';
            salvarStorageLocal();

            try {
                await fetch(`${API_URL}/${id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'Resolvido' })
                });
            } catch (e) {
                console.log('Servidor indisponível.');
            }

            mostrarToast('Chamado resolvido!', 'success');
            atualizarEstatisticas(todosChamados);
            aplicarFiltros();
        }
    };

    function atualizarEstatisticas(chamados) {
        const total = chamados.length;
        const abertos = chamados.filter(c => c.status !== 'Resolvido').length;
        const altas = chamados.filter(c => c.prioridade === 'Alta' && c.status !== 'Resolvido').length;
        const resolvidos = chamados.filter(c => c.status === 'Resolvido').length;

        if (document.getElementById('statTotal')) document.getElementById('statTotal').textContent = total;
        if (document.getElementById('statAbertos')) document.getElementById('statAbertos').textContent = abertos;
        if (document.getElementById('statAltas')) document.getElementById('statAltas').textContent = altas;
        if (document.getElementById('statAtendidos')) document.getElementById('statAtendidos').textContent = resolvidos;
    }

    function salvarStorageLocal() {
        localStorage.setItem('chamados_db', JSON.stringify(todosChamados));
    }

    function limparFormulario() {
        if (formChamado) formChamado.reset();
        imagemBase64 = '';
        if (fileInfo) fileInfo.textContent = '';
    }

    function mostrarToast(mensagem, tipo) {
        if (!toastAlert) return;
        toastAlert.textContent = mensagem;
        toastAlert.className = `toast-alert ${tipo}`;
        setTimeout(() => { toastAlert.className = 'toast-alert'; }, 3500);
    }
});