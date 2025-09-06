import React, { useState, useEffect } from 'react';
import api, { apiBase } from '../api';
import { useNavigate } from 'react-router-dom';
import CategoriasAdminInline from './CategoriasAdminInline.jsx';

// ...existing code continues here, with only one import block and one export default function Admin()
const excluirProduto = async id => {
    console.log('ID enviado para exclusão:', id);
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
        try {
            await api.delete(`/products/${id}`);
            load();
        } catch (err) {
            alert('Erro ao excluir produto: ' + (err?.response?.data?.error || err.message));
        }
    }
};
const excluirVideo = async id => {
    if (window.confirm('Tem certeza que deseja excluir este vídeo?')) {
        try {
            await api.delete(`/videos/${id}`);
            load();
        } catch (err) {
            alert('Erro ao excluir vídeo: ' + (err?.response?.data?.error || err.message));
        }
    }
};

const excluirNotif = async id => {
    if (window.confirm('Excluir notificação?')) {
        await api.delete(`/notificacoes/${id}`);
        load();
    }
};

export default function Admin() {
    // URLs de retorno do Mercado Pago
    const [mpReturnSuccess, setMpReturnSuccess] = useState(localStorage.getItem('mpReturnSuccess') || '');
    const [mpReturnFailure, setMpReturnFailure] = useState(localStorage.getItem('mpReturnFailure') || '');
    const [mpReturnPending, setMpReturnPending] = useState(localStorage.getItem('mpReturnPending') || '');
    // Token do banco
    const [dbToken, setDbToken] = useState(localStorage.getItem('dbToken') || '');
    const [mpPublicKey, setMpPublicKey] = useState(localStorage.getItem('mpPublicKey') || '');
    const [mpSandboxKey, setMpSandboxKey] = useState(localStorage.getItem('mpSandboxKey') || '');
    const [mpEnv, setMpEnv] = useState(localStorage.getItem('mpEnv') || 'production');
    const [apiBaseUrl, setApiBaseUrl] = useState(localStorage.getItem('apiBaseUrl') || apiBase);
    const salvarApiBaseUrl = () => {
        localStorage.setItem('apiBaseUrl', apiBaseUrl);
        alert('URL da API salva!');
    };
    const salvarDbToken = () => {
        localStorage.setItem('dbToken', dbToken);
        alert('Token do banco salvo!');
    };
    const validarKey = (key) => {
        // Mercado Pago public key geralmente começa com 'TEST-' (sandbox) ou 'APP-' (produção) e tem tamanho > 20
        return /^((TEST|APP)-[A-Za-z0-9_-]{20,})$/.test(key);
    };
    const salvarMpPublicKey = () => {
        if (!validarKey(mpPublicKey)) {
            alert('Public Key de produção inválida.');
            return;
        }
        localStorage.setItem('mpPublicKey', mpPublicKey);
        alert('Public Key Mercado Pago (produção) salva!');
    };
    const salvarMpSandboxKey = async () => {
        if (!validarKey(mpSandboxKey)) {
            alert('Public Key de sandbox inválida.');
            return;
        }
        localStorage.setItem('mpSandboxKey', mpSandboxKey);
        try {
            await api.put('/config/mercadopago-token', { token: mpSandboxKey });
            alert('Public Key Mercado Pago (sandbox) salva no backend!');
        } catch (e) {
            alert('Erro ao salvar token no backend: ' + (e?.response?.data?.error || e.message));
        }
    };
    const salvarAmbiente = (env) => {
        setMpEnv(env);
        localStorage.setItem('mpEnv', env);
    };
    // Configuração de frete, endereço da empresa, e-mail e SMTP de pedidos
    const [empresaEndereco, setEmpresaEndereco] = useState('');
    const [valorFreteKm, setValorFreteKm] = useState('');
    const [emailPedidos, setEmailPedidos] = useState('');
    const [smtpSenha, setSmtpSenha] = useState('');
    const [smtpHost, setSmtpHost] = useState('');
    const [smtpPort, setSmtpPort] = useState('');
    // Notificações
    const [notificacoes, setNotificacoes] = useState([]);
    // Carregar config do backend
    useEffect(() => {
        api.get('/paginas/footer').then(r => {
            if (r.data && r.data.conteudo) {
                try {
                    const obj = typeof r.data.conteudo === 'string' ? JSON.parse(r.data.conteudo) : r.data.conteudo;
                    setEmpresaEndereco(obj.empresaEndereco || '');
                    setValorFreteKm(obj.valorFreteKm || '');
                    setEmailPedidos(obj.emailPedidos || '');
                    setSmtpSenha(obj.smtpSenha || '');
                    setSmtpHost(obj.smtpHost || '');
                    setSmtpPort(obj.smtpPort || '');
                } catch { }
            }
        });
    }, []);
    // Salvar config no backend
    const salvarConfigFrete = async () => {
        // Busca config atual
        let obj = {};
        try {
            const r = await api.get('/paginas/footer');
            obj = r.data && r.data.conteudo ? (typeof r.data.conteudo === 'string' ? JSON.parse(r.data.conteudo) : r.data.conteudo) : {};
        } catch { }
        obj.empresaEndereco = empresaEndereco;
        obj.valorFreteKm = valorFreteKm;
        obj.emailPedidos = emailPedidos;
        obj.smtpSenha = smtpSenha;
        obj.smtpHost = smtpHost;
        obj.smtpPort = smtpPort;
        await api.put('/paginas/footer', { conteudo: JSON.stringify(obj) });
        alert('Configuração de frete, e-mail e SMTP salva!');
    };
    // Proteção de rota: só admin pode acessar
    const navigate = useNavigate();
    useEffect(() => {
        try {
            const t = localStorage.getItem('token');
            if (!t) return navigate('/');
            const payload = JSON.parse(atob(t.split('.')[1]));
            if (payload?.tipo !== 'admin') navigate('/');
        } catch {
            navigate('/');
        }
    }, [navigate]);
    // ...existing code...
    const [aba, setAba] = useState('produtos');
    const [notifImg, setNotifImg] = useState(null);
    const [searchProduto, setSearchProduto] = useState('');
    const [searchVideo, setSearchVideo] = useState('');
    const [searchNotif, setSearchNotif] = useState('');
    // ...existing code...
    const [editVideoId, setEditVideoId] = useState(null);
    const [editVideoTitulo, setEditVideoTitulo] = useState('');
    const [editVideoDescricao, setEditVideoDescricao] = useState('');
    const [editVideoProdutoId, setEditVideoProdutoId] = useState('');
    const [editNotifId, setEditNotifId] = useState(null);
    const [editNotifTexto, setEditNotifTexto] = useState('');
    const [list, setList] = useState([]);
    const [editId, setEditId] = useState(null);
    const [editNome, setEditNome] = useState('');
    const [editPreco, setEditPreco] = useState('');
    const [editDescricao, setEditDescricao] = useState('');
    const [editCategoriaId, setEditCategoriaId] = useState('');
    const [nome, setNome] = useState('');
    const [slug, setSlug] = useState('');
    const [preco, setPreco] = useState('');
    const [descricao, setDescricao] = useState('');
    const [arquivo, setArquivo] = useState([]);
    // Categorias
    const [categorias, setCategorias] = useState([]);
    const [categoriaIds, setCategoriaIds] = useState([]);
    // Imagens para edição
    const [editImagens, setEditImagens] = useState([]);
    const [editArquivo, setEditArquivo] = useState([]);

    // Vídeos
    const [videos, setVideos] = useState([]);
    const [tituloVideo, setTituloVideo] = useState('');
    const [descricaoVideo, setDescricaoVideo] = useState('');
    const [videoFile, setVideoFile] = useState(null);
    const [videoProdutoId, setVideoProdutoId] = useState('');

    // Notificações
    // ...código removido...
    const [textoNotif, setTextoNotif] = useState('');

    const load = async () => {
        const { data } = await api.get('/products');
        setList(data);
        const v = await api.get('/videos');
        {/* Seleção de categoria */ }
        <select
            className='inp'
            value={editCategoriaId || ''}
            onChange={e => setEditCategoriaId(e.target.value)}
            style={{ marginBottom: 8 }}
        >
            <option value=''>Selecione a categoria</option>
            {categorias.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.nome}</option>
            ))}
        </select>
        setVideos(v.data);
        // Notificações do backend
        const n = await api.get('/notificacoes');
        setNotificacoes(n.data);
        // Categorias
        const c = await api.get('/categorias');
        setCategorias(c.data);
    };

    useEffect(() => {
        load();
    }, []);

    const criar = async e => {
        e.preventDefault();
        const { data } = await api.post('/products', {
            nome,
            slug,
            preco,
            descricao,
            categorias: categoriaIds,
        });
        // Upload de múltiplas imagens
        if (arquivo && arquivo.length) {
            try {
                for (let i = 0; i < arquivo.length; i++) {
                    const fd = new FormData();
                    fd.append('arquivo', arquivo[i]);
                    await api.post(`/products/${data.id}/imagem`, fd, {
                        headers: { 'Content-Type': 'multipart/form-data' },
                    });
                }
            } catch (err) {
                alert('Erro ao enviar imagem: ' + (err?.response?.data?.error || err.message));
            }
            setArquivo([]);
        }
        setNome('');
        setSlug('');
        setPreco('');
        setDescricao('');
        setEditCategoriaId(p.categoria_id || '');
        setCategoriaIds([]);
        load();
    };

    const criarVideo = async e => {
        e.preventDefault();
        const fd = new FormData();
        fd.append('titulo', tituloVideo);
        fd.append('descricao', descricaoVideo);
        if (videoProdutoId) fd.append('produto_id', videoProdutoId);
        if (videoFile) {
            fd.append('arquivo', videoFile);
        }
        await api.post('/videos', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        setTituloVideo('');
        setDescricaoVideo('');
        setVideoFile(null);
        setVideoProdutoId('');
        load();
    };

    const criarNotif = async e => {
        e.preventDefault();
        const fd = new FormData();
        fd.append('texto', textoNotif);
        if (notifImg) fd.append('imagem', notifImg);
        await api.post('/notificacoes', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        setTextoNotif('');
        setNotifImg(null);
        load();
    };

    // Função para salvar URLs de retorno do Mercado Pago
    const salvarMpReturnUrls = () => {
        localStorage.setItem('mpReturnSuccess', mpReturnSuccess);
        localStorage.setItem('mpReturnFailure', mpReturnFailure);
        localStorage.setItem('mpReturnPending', mpReturnPending);
        alert('URLs de retorno do Mercado Pago salvas!');
    };

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
            <div style={{ background: '#fafafa', padding: 18, borderRadius: 8, marginBottom: 32, boxShadow: '0 2px 8px #0001', maxWidth: 500 }}>
                <h3 style={{ color: '#c0392b' }}>URLs de Retorno do Mercado Pago</h3>
                <div style={{ fontSize: 14, color: '#555', marginBottom: 8, background: '#f8f8f8', padding: 10, borderRadius: 6 }}>
                    <b>O que são essas URLs?</b><br />
                    Quando um pagamento é realizado, o Mercado Pago precisa saber para onde enviar o cliente após o pagamento.<br />
                    <ul style={{ margin: '8px 0 8px 18px' }}>
                        <li><b>Sucesso:</b> O cliente pagou e deu tudo certo.</li>
                        <li><b>Erro:</b> O pagamento foi recusado ou houve algum problema.</li>
                        <li><b>Pendente:</b> O pagamento ficou aguardando confirmação.</li>
                    </ul>
                    <b>Como preencher?</b><br />
                    Copie o endereço do seu site e adicione <code>/pagamento/sucesso</code>, <code>/pagamento/erro</code> e <code>/pagamento/pendente</code>.<br />
                    <b>Exemplo:</b><br />
                    <div style={{ background: '#eee', padding: 6, borderRadius: 4, margin: '6px 0' }}>
                        Sucesso: <span style={{ color: '#2980b9' }}>https://meusite.com/pagamento/sucesso</span><br />
                        Erro: <span style={{ color: '#c0392b' }}>https://meusite.com/pagamento/erro</span><br />
                        Pendente: <span style={{ color: '#f39c12' }}>https://meusite.com/pagamento/pendente</span>
                    </div>
                    <b>Dica:</b> Se não souber, peça ajuda para quem fez o site ou suporte.<br />
                </div>
                <input
                    className='inp'
                    value={mpReturnSuccess}
                    onChange={e => setMpReturnSuccess(e.target.value)}
                    placeholder='Ex: https://meusite.com/pagamento/sucesso'
                    style={{ marginBottom: 8 }}
                />
                <input
                    className='inp'
                    value={mpReturnFailure}
                    onChange={e => setMpReturnFailure(e.target.value)}
                    placeholder='Ex: https://meusite.com/pagamento/erro'
                    style={{ marginBottom: 8 }}
                />
                <input
                    className='inp'
                    value={mpReturnPending}
                    onChange={e => setMpReturnPending(e.target.value)}
                    placeholder='Ex: https://meusite.com/pagamento/pendente'
                    style={{ marginBottom: 8 }}
                />
                <button className='btn' style={{ background: '#2980b9', marginTop: 8 }} onClick={salvarMpReturnUrls}>Salvar URLs</button>
                <hr style={{ margin: '18px 0' }} />
                <h3 style={{ color: '#c0392b' }}>URL da API (backend)</h3>
                <div style={{ fontSize: 14, color: '#555', marginBottom: 8, background: '#f8f8f8', padding: 10, borderRadius: 6 }}>
                    <b>O que é isso?</b><br />
                    É o endereço do sistema que faz o site funcionar (normalmente começa com https://).<br />
                    <b>Como preencher?</b> Peça ao suporte ou a quem fez o site o endereço correto.<br />
                    <b>Exemplo:</b> <span style={{ color: '#2980b9' }}>https://api.meusite.com</span><br />
                </div>
                <input
                    className='inp'
                    value={apiBaseUrl}
                    onChange={e => setApiBaseUrl(e.target.value)}
                    placeholder='Ex: https://suaapi.com'
                    style={{ marginBottom: 8 }}
                />
                <button className='btn' style={{ background: '#2980b9', marginTop: 8 }} onClick={salvarApiBaseUrl}>Salvar URL</button>
                <hr style={{ margin: '18px 0' }} />
                <h3 style={{ color: '#c0392b' }}>Token do Banco</h3>
                <div style={{ fontSize: 14, color: '#555', marginBottom: 8, background: '#f8f8f8', padding: 10, borderRadius: 6 }}>
                    <b>O que é isso?</b><br />
                    O token do banco é uma senha especial que permite ao site acessar o banco de dados.<br />
                    <b>Como preencher?</b> Copie e cole o token fornecido pelo suporte ou por quem fez o site.<br />
                    <b>Dica:</b> Guarde esse token em local seguro. Se perder, peça ao suporte.<br />
                </div>
                <input
                    className='inp'
                    value={dbToken}
                    onChange={e => setDbToken(e.target.value)}
                    placeholder='Cole aqui o token do banco'
                    style={{ marginBottom: 8 }}
                />
                <button className='btn' style={{ background: '#2980b9', marginTop: 8 }} onClick={salvarDbToken}>Salvar token</button>
                <hr style={{ margin: '18px 0' }} />
                <h3 style={{ color: '#c0392b' }}>Public Key Mercado Pago</h3>
                <div style={{ fontSize: 14, color: '#555', marginBottom: 8, background: '#f8f8f8', padding: 10, borderRadius: 6 }}>
                    <b>O que é isso?</b><br />
                    A Public Key é uma chave do Mercado Pago usada para pagamentos com cartão.<br />
                    <b>Como preencher?</b> Copie a chave do painel do Mercado Pago.<br />
                    <b>Ambiente:</b> Use <b>Produção</b> para vendas reais e <b>Sandbox</b> para testes.<br />
                    <b>Dica:</b> Se não souber, peça ajuda ao suporte ou a quem fez o site.<br />
                </div>
                <div style={{ marginBottom: 8 }}>
                    <label>
                        <input type="radio" name="mpEnv" value="production" checked={mpEnv === 'production'} onChange={() => salvarAmbiente('production')} /> Produção
                    </label>
                    <label style={{ marginLeft: 16 }}>
                        <input type="radio" name="mpEnv" value="sandbox" checked={mpEnv === 'sandbox'} onChange={() => salvarAmbiente('sandbox')} /> Sandbox
                    </label>
                </div>
                <input
                    className='inp'
                    value={mpEnv === 'production' ? mpPublicKey : mpSandboxKey}
                    onChange={e => mpEnv === 'production' ? setMpPublicKey(e.target.value) : setMpSandboxKey(e.target.value)}
                    placeholder={mpEnv === 'production' ? 'Cole aqui a Public Key de produção' : 'Cole aqui a Public Key de sandbox'}
                    style={{ marginBottom: 8 }}
                />
                <button
                    className='btn'
                    style={{ background: '#2980b9', marginTop: 8 }}
                    onClick={mpEnv === 'production' ? salvarMpPublicKey : salvarMpSandboxKey}
                >Salvar Public Key</button>
                <div style={{ fontSize: 13, color: '#888', marginTop: 8 }}>
                    Use a public key correspondente ao ambiente selecionado.<br />
                    Produção: começa com <b>APP-</b> <br />
                    Sandbox: começa com <b>TEST-</b>
                </div>
            </div>
            <div style={{ background: '#fafafa', padding: 18, borderRadius: 8, marginBottom: 32, boxShadow: '0 2px 8px #0001', maxWidth: 500 }}>
                <h3 style={{ color: '#c0392b' }}>Configuração de Frete e E-mail</h3>
                <label style={{ fontWeight: 600 }}>Endereço da empresa:</label>
                <input className='inp' value={empresaEndereco} onChange={e => setEmpresaEndereco(e.target.value)} placeholder='Ex: Rua Exemplo, 123, Cidade, UF' style={{ marginBottom: 8 }} />
                <label style={{ fontWeight: 600 }}>Valor do frete por km (R$):</label>
                <input className='inp' value={valorFreteKm} onChange={e => setValorFreteKm(e.target.value.replace(/[^0-9.,]/g, ''))} placeholder='Ex: 2.50' style={{ marginBottom: 8 }} />
                <label style={{ fontWeight: 600 }}>E-mail para receber pedidos:</label>
                <input className='inp' value={emailPedidos} onChange={e => setEmailPedidos(e.target.value)} placeholder='exemplo@dominio.com' style={{ marginBottom: 8 }} />
                <label style={{ fontWeight: 600 }}>Senha do e-mail (SMTP):</label>
                <input className='inp' value={smtpSenha} onChange={e => setSmtpSenha(e.target.value)} placeholder='Senha do e-mail' type='password' style={{ marginBottom: 8 }} />
                <label style={{ fontWeight: 600 }}>Host SMTP:</label>
                <input className='inp' value={smtpHost} onChange={e => setSmtpHost(e.target.value)} placeholder='smtp.gmail.com' style={{ marginBottom: 8 }} />
                <label style={{ fontWeight: 600 }}>Porta SMTP:</label>
                <input className='inp' value={smtpPort} onChange={e => setSmtpPort(e.target.value.replace(/[^0-9]/g, ''))} placeholder='587' style={{ marginBottom: 8 }} />
                <button className='btn' style={{ background: '#27ae60', marginTop: 8 }} onClick={salvarConfigFrete}>Salvar configuração</button>
            </div>
            <h2 style={{ color: '#c0392b', marginBottom: 24 }}>Painel Administrativo</h2>
            <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
                <button className='btn' style={{ background: aba === 'produtos' ? '#d32f2f' : '#fff', color: aba === 'produtos' ? '#fff' : '#d32f2f', border: '1.5px solid #d32f2f', fontWeight: 700 }} onClick={() => setAba('produtos')}>Produtos</button>
                <button className='btn' style={{ background: aba === 'videos' ? '#d32f2f' : '#fff', color: aba === 'videos' ? '#fff' : '#d32f2f', border: '1.5px solid #d32f2f', fontWeight: 700 }} onClick={() => setAba('videos')}>Vídeos</button>
                <button className='btn' style={{ background: aba === 'notificacoes' ? '#d32f2f' : '#fff', color: aba === 'notificacoes' ? '#fff' : '#d32f2f', border: '1.5px solid #d32f2f', fontWeight: 700 }} onClick={() => setAba('notificacoes')}>Notificações</button>
                <button className='btn' style={{ background: aba === 'categorias' ? '#d32f2f' : '#fff', color: aba === 'categorias' ? '#fff' : '#d32f2f', border: '1.5px solid #d32f2f', fontWeight: 700 }} onClick={() => setAba('categorias')}>Categorias</button>
            </div>
            {aba === 'produtos' && (
                <>
                    <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', marginBottom: 40 }}>
                        <div style={{ flex: 1, minWidth: 320 }}>
                            <h3>Adicionar Produto</h3>
                            <form onSubmit={criar} style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#fafafa', padding: 16, borderRadius: 8, boxShadow: '0 2px 8px #0001' }}>
                                <input className='inp' value={nome} onChange={e => setNome(e.target.value)} placeholder='Nome' />
                                <input className='inp' value={slug} onChange={e => setSlug(e.target.value)} placeholder='Slug' />
                                <input className='inp' value={preco} onChange={e => setPreco(e.target.value)} placeholder='Preço' type='number' min='0' />
                                <select className='inp' value={categoriaIds} onChange={e => { const opts = Array.from(e.target.selectedOptions).map(o => o.value); setCategoriaIds(opts); }} multiple size={Math.min(6, categorias.length)}>
                                    {categorias.map(cat => (<option key={cat.id} value={cat.id}>{cat.nome}</option>))}
                                </select>
                                <textarea className='inp' value={descricao} onChange={e => setDescricao(e.target.value)} placeholder='Descrição do produto' rows={3} style={{ resize: 'vertical' }} />
                                <input type='file' accept='image/*' multiple onChange={e => setArquivo(e.target.files)} />
                                <button className='btn' type='submit'>Criar</button>
                            </form>
                        </div>
                    </div>
                    <h3 style={{ marginTop: 32 }}>Produtos</h3>
                    <input className='inp' style={{ marginBottom: 12, maxWidth: 300 }} placeholder='Pesquisar produto por nome ou ID' value={searchProduto} onChange={e => setSearchProduto(e.target.value)} />
                    <div className='grid'>
                        {list.filter(p => { const termo = searchProduto.trim().toLowerCase(); if (!termo) return true; return (p.nome?.toLowerCase().includes(termo) || String(p.id) === termo); }).map(p => (
                            <div className='card' key={p.id} style={{ boxShadow: '0 2px 8px #0001', background: '#fff' }}>
                                {editId === p.id ? (
                                    <form
                                        onSubmit={async e => {
                                            e.preventDefault();
                                            await api.put(`/products/${p.id}`, {
                                                nome: editNome,
                                                preco: editPreco,
                                                descricao: editDescricao,
                                                estoque: p._estoqueEdit !== undefined ? p._estoqueEdit : (p.estoque ?? 0),
                                                categorias: editCategoriaId ? [Number(editCategoriaId)] : []
                                            });
                                            // Upload novas imagens
                                            if (editArquivo && editArquivo.length) {
                                                for (let i = 0; i < editArquivo.length; i++) {
                                                    const fd = new FormData();
                                                    fd.append('arquivo', editArquivo[i]);
                                                    await api.post(`/products/${p.id}/imagem`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                                                }
                                            }
                                            setEditArquivo([]);
                                            setEditId(null);
                                            load();
                                        }}
                                        style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                                    >
                                        <input className='inp' value={editNome} onChange={e => setEditNome(e.target.value)} placeholder='Nome' />
                                        <input className='inp' value={editPreco} onChange={e => setEditPreco(e.target.value)} placeholder='Preço' type='number' min='0' step='0.01' />
                                        <select className='inp' value={editCategoriaId} onChange={e => setEditCategoriaId(e.target.value)}>
                                            <option value=''>Selecione a categoria</option>
                                            {categorias.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.nome}</option>
                                            ))}
                                        </select>
                                        <textarea className='inp' value={editDescricao} onChange={e => setEditDescricao(e.target.value)} placeholder='Descrição' rows={2} />
                                        {/* Imagens existentes */}
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '8px 0' }}>
                                            {(editImagens.length ? editImagens : p.imagens || []).map(img => (
                                                <div key={img.id} style={{ position: 'relative', display: 'inline-block' }}>
                                                    <img className='thumb' src={`${apiBase}${img.caminho}`} alt='' style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 4, border: '1px solid #ccc' }} />
                                                    <button
                                                        type='button'
                                                        style={{ position: 'absolute', top: 0, right: 0, background: '#c0392b', color: '#fff', border: 'none', borderRadius: '0 4px 0 4px', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }}
                                                        title='Remover imagem'
                                                        onClick={async () => {
                                                            if (window.confirm('Remover esta imagem?')) {
                                                                await api.delete(`/products/${p.id}/imagem/${img.id}`);
                                                                // Atualiza lista de imagens localmente
                                                                setEditImagens((editImagens.length ? editImagens : p.imagens).filter(im => im.id !== img.id));
                                                                load();
                                                            }
                                                        }}
                                                    >×</button>
                                                </div>
                                            ))}
                                        </div>
                                        {/* Adicionar novas imagens */}
                                        <input type='file' accept='image/*' multiple onChange={e => setEditArquivo(e.target.files)} />
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className='btn' type='submit' style={{ background: '#27ae60' }}>Salvar</button>
                                            <button className='btn' type='button' style={{ background: '#bbb' }} onClick={() => setEditId(null)}>Cancelar</button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <b style={{ fontSize: 18 }}>{p.nome}</b>
                                        {p.imagens?.[0] && (<img className='thumb' src={`${apiBase}${p.imagens[0].caminho}`} alt={p.nome} style={{ margin: '8px 0' }} />)}
                                        <div style={{ color: '#444', margin: '8px 0 4px 0' }}>R$ {Number(p.preco).toFixed(2)}</div>
                                        <div style={{ fontSize: 14, color: '#666', minHeight: 40 }}>{p.descricao || <span style={{ color: '#bbb' }}>Sem descrição</span>}</div>
                                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                            <button className='btn' style={{ background: '#2980b9' }} onClick={() => {
                                                setEditId(p.id);
                                                setEditNome(p.nome);
                                                setEditPreco(p.preco);
                                                setEditDescricao(p.descricao || '');
                                                setEditImagens(p.imagens || []);
                                                // Seleciona a primeira categoria associada (ou vazio)
                                                setEditCategoriaId((p.categorias && p.categorias[0]?.id) ? p.categorias[0].id : '');
                                            }}>Editar</button>
                                            <button className='btn' style={{ background: '#c0392b' }} onClick={() => excluirProduto(p.id)}>Excluir</button>
                                        </div>
                                        {/* Controle de estoque */}
                                        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{ fontWeight: 700, color: '#c0392b' }}>Estoque:</span>
                                            <input
                                                type='number'
                                                min='0'
                                                value={p._estoqueEdit !== undefined ? p._estoqueEdit : (p.estoque ?? 0)}
                                                style={{ width: 60, borderRadius: 6, border: '1px solid #c0392b', padding: '2px 6px', fontSize: 15, color: '#c0392b', fontWeight: 700 }}
                                                onChange={e => {
                                                    const novo = Number(e.target.value);
                                                    setList(list => list.map(prod => prod.id === p.id ? { ...prod, _estoqueEdit: novo } : prod));
                                                }}
                                            />
                                            <button
                                                className='btn'
                                                style={{ background: '#27ae60', fontSize: 14, padding: '4px 12px' }}
                                                onClick={async () => {
                                                    const novoEstoque = p._estoqueEdit !== undefined ? p._estoqueEdit : p.estoque;
                                                    await api.put(`/products/${p.id}`, { ...p, estoque: Number(novoEstoque) });
                                                    setList(list => list.map(prod => prod.id === p.id ? { ...prod, estoque: Number(novoEstoque), _estoqueEdit: undefined } : prod));
                                                    load();
                                                }}
                                            >Salvar</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
            {aba === 'videos' && (
                <>
                    <div style={{ flex: 1, minWidth: 320, marginBottom: 40 }}>
                        <h3>Adicionar Vídeo</h3>
                        <form onSubmit={criarVideo} style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#fafafa', padding: 16, borderRadius: 8, boxShadow: '0 2px 8px #0001' }}>
                            <input className='inp' value={tituloVideo} onChange={e => setTituloVideo(e.target.value)} placeholder='Título' />
                            <input className='inp' value={descricaoVideo} onChange={e => setDescricaoVideo(e.target.value)} placeholder='Descrição' />
                            <select className='inp' value={videoProdutoId} onChange={e => setVideoProdutoId(e.target.value)}>
                                <option value=''>Selecione o produto relacionado</option>
                                {list.map(p => (<option key={p.id} value={p.id}>{p.nome}</option>))}
                            </select>
                            <input type='file' accept='video/*' onChange={e => setVideoFile(e.target.files[0] || null)} />
                            <button className='btn' type='submit'>Adicionar Vídeo</button>
                        </form>
                    </div>
                    <h3 style={{ marginTop: 32 }}>Vídeos</h3>
                    <input className='inp' style={{ marginBottom: 12, maxWidth: 300 }} placeholder='Pesquisar vídeo por título ou ID' value={searchVideo} onChange={e => setSearchVideo(e.target.value)} />
                    <div className='grid'>
                        {videos.filter(v => { const termo = searchVideo.trim().toLowerCase(); if (!termo) return true; return (v.titulo?.toLowerCase().includes(termo) || String(v.id) === termo); }).map(v => (
                            <div className='card' key={v.id} style={{ boxShadow: '0 2px 8px #0001', background: '#fff' }}>
                                {editVideoId === v.id ? (
                                    <form onSubmit={async e => { e.preventDefault(); await api.put(`/videos/${v.id}`, { titulo: editVideoTitulo, descricao: editVideoDescricao, produto_id: editVideoProdutoId || null, }); setEditVideoId(null); load(); }} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <input className='inp' value={editVideoTitulo} onChange={e => setEditVideoTitulo(e.target.value)} placeholder='Título' />
                                        <textarea className='inp' value={editVideoDescricao} onChange={e => setEditVideoDescricao(e.target.value)} placeholder='Descrição' rows={2} />
                                        <select className='inp' value={editVideoProdutoId} onChange={e => setEditVideoProdutoId(e.target.value)}>
                                            <option value=''>Selecione o produto relacionado</option>
                                            {list.map(p => (<option key={p.id} value={p.id}>{p.nome}</option>))}
                                        </select>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className='btn' type='submit' style={{ background: '#27ae60' }}>Salvar</button>
                                            <button className='btn' type='button' style={{ background: '#bbb' }} onClick={() => setEditVideoId(null)}>Cancelar</button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <b>{v.titulo}</b>
                                        <div>{v.caminho}</div>
                                        <p>{v.descricao}</p>
                                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                            <button className='btn' style={{ background: '#2980b9' }} onClick={() => { setEditVideoId(v.id); setEditVideoTitulo(v.titulo); setEditVideoDescricao(v.descricao || ''); setEditVideoProdutoId(v.produto_id || ''); }}>Editar</button>
                                            <button className='btn' style={{ background: '#c0392b' }} onClick={() => excluirVideo(v.id)}>Excluir</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
            {aba === 'notificacoes' && (
                <>
                    <div style={{ flex: 1, minWidth: 320, marginBottom: 40 }}>
                        <h3>Adicionar Notificação</h3>
                        <form onSubmit={criarNotif} style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#fafafa', padding: 16, borderRadius: 8, boxShadow: '0 2px 8px #0001' }}>
                            <input className='inp' value={textoNotif} onChange={e => setTextoNotif(e.target.value)} placeholder='Texto da notificação' />
                            <input type='file' accept='image/*' onChange={e => setNotifImg(e.target.files[0] || null)} />
                            <button className='btn' type='submit'>Adicionar Notificação</button>
                        </form>
                    </div>
                    <h3 style={{ marginTop: 32 }}>Notificações</h3>
                    <input className='inp' style={{ marginBottom: 12, maxWidth: 300 }} placeholder='Pesquisar notificação por texto ou ID' value={searchNotif} onChange={e => setSearchNotif(e.target.value)} />
                    <div className='grid'>
                        {notificacoes.filter(n => { const termo = searchNotif.trim().toLowerCase(); if (!termo) return true; return (n.texto?.toLowerCase().includes(termo) || String(n.id) === termo); }).map((n) => (
                            <div className='card' key={n.id} style={{ boxShadow: '0 2px 8px #0001', background: '#fff' }}>
                                {editNotifId === n.id ? (
                                    <form onSubmit={async e => { e.preventDefault(); await api.put(`/notificacoes/${n.id}`, { texto: editNotifTexto, }); setEditNotifId(null); load(); }} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                        <input className='inp' value={editNotifTexto} onChange={e => setEditNotifTexto(e.target.value)} placeholder='Texto da notificação' />
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className='btn' type='submit' style={{ background: '#27ae60' }}>Salvar</button>
                                            <button className='btn' type='button' style={{ background: '#bbb' }} onClick={() => setEditNotifId(null)}>Cancelar</button>
                                        </div>
                                    </form>
                                ) : (
                                    <>
                                        <b>{n.texto}</b>
                                        <div style={{ fontSize: 12, color: '#888' }}>{n.data}</div>
                                        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                            <button className='btn' style={{ background: '#2980b9' }} onClick={() => { setEditNotifId(n.id); setEditNotifTexto(n.texto); }}>Editar</button>
                                            <button className='btn' style={{ background: '#c0392b' }} onClick={() => excluirNotif(n.id)}>Excluir</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
            {aba === 'categorias' && (
                <div style={{ marginTop: 24 }}>
                    <CategoriasAdminInline />
                </div>
            )}
        </div>
    );
}
