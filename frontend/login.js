document.addEventListener('DOMContentLoaded', () => {
    const formLogin = document.getElementById('formLogin');
    const toastAlert = document.getElementById('toastAlert');

    if (!formLogin) return;

    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();

        const usuarioInput = document.getElementById('usuario')?.value.trim();
        const senhaInput = document.getElementById('senha')?.value.trim();

        if (!usuarioInput || !senhaInput) {
            mostrarToast('Preencha usuário e senha!', 'error');
            return;
        }

        try {
            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario: usuarioInput, senha: senhaInput })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('usuario', JSON.stringify(data.usuario || { nome: usuarioInput }));
                localStorage.setItem('token', data.token || 'sessao-valida-sqlite');

                mostrarToast('Login efetuado! Entrando...', 'success');

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 600);
            } else {
                mostrarToast(data.mensagem || 'Usuário ou senha incorretos.', 'error');
            }
        } catch (error) {
            console.warn('Backend offline, logando no modo contingência:', error);
            localStorage.setItem('usuario', JSON.stringify({ nome: usuarioInput }));
            localStorage.setItem('token', 'sessao-local-valida');

            mostrarToast('Entrando em modo offline...', 'success');

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 600);
        }
    });

    function mostrarToast(mensagem, tipo) {
        if (!toastAlert) return;
        toastAlert.textContent = mensagem;
        toastAlert.className = `toast-alert ${tipo}`;
        setTimeout(() => { toastAlert.className = 'toast-alert'; }, 3000);
    }
});