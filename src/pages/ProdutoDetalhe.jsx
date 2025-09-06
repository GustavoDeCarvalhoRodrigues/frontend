// Função para formatar valores em reais
function formatarValor(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
// Carrossel de vídeos destacado e funcional

import React, { useEffect, useState, useRef } from 'react';
import CartDrawer from '../components/CartDrawer';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { apiBase } from '../api';



function getUserKey(suffix) {
    try {
        const t = localStorage.getItem('token');
        if (!t) return 'anon_' + suffix;
        const payload = JSON.parse(atob(t.split('.')[1]));
        return (payload.email || payload.id || 'anon') + '_' + suffix;
    } catch {
        return 'anon_' + suffix;
    }
}

export default function ProdutoDetalhe({ addToCart }) {
    // Compra rápida (modal)
    const [compraRapidaOpen, setCompraRapidaOpen] = useState(false);
    const [compraRapidaProduto, setCompraRapidaProduto] = useState(null);
    const [compraRapidaQtd, setCompraRapidaQtd] = useState(1);
    // Estados para CartDrawer simplificado
    const [pagamentoSucesso, setPagamentoSucesso] = useState(false);
    const [metodo, setMetodo] = useState('pix');
    const [cep, setCep] = useState('');
    const [frete, setFrete] = useState('');
    const [valorFrete, setValorFrete] = useState(0);
    const [categorias, setCategorias] = useState([]);
    const [categoriaEdit, setCategoriaEdit] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    // Detecta se é admin
    useEffect(() => {
        try {
            const t = localStorage.getItem('token');
            if (t) {
                const payload = JSON.parse(atob(t.split('.')[1]));
                setIsAdmin(payload?.tipo === 'admin');
            }
        } catch { setIsAdmin(false); }
    }, []);
    // Carregar categorias se admin
    useEffect(() => {
        if (!isAdmin) return;
        api.get('/categorias').then(res => setCategorias(res.data)).catch(() => setCategorias([]));
    }, [isAdmin]);
    // Atualizar categoria do produto
    const handleCategoriaChange = async (e) => {
        const novaCat = e.target.value;
        setCategoriaEdit(novaCat);
        try {
            await api.put(`/products/${produto.id}`, { ...produto, categorias: [Number(novaCat)] });
            // Atualiza produto localmente
            setProduto(prod => ({ ...prod, categorias: [{ id: Number(novaCat), nome: categorias.find(c => String(c.id) === String(novaCat))?.nome || '' }] }));
        } catch {
            alert('Erro ao atualizar categoria');
        }
    };
    const { id } = useParams();
    const [produto, setProduto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(null);
    const [videos, setVideos] = useState([]);
    const fileInputRef = useRef();
    const [uploading, setUploading] = useState(false);


    // Favorito via backend
    const [favorito, setFavorito] = useState(false);
    useEffect(() => {
        if (!id) return;
        api.get('/userdata/favoritos')
            .then(r => setFavorito(r.data.map(String).includes(String(id))))
            .catch(() => setFavorito(false));
    }, [id]);

    const navigate = useNavigate();
    const toggleFavorito = async () => {
        const t = localStorage.getItem('token');
        if (!t) {
            alert('Você precisa estar logado para favoritar produtos!');
            if (navigate) navigate('/login');
            return;
        }
        if (favorito) {
            await api.delete(`/userdata/favoritos/${id}`);
            setFavorito(false);
        } else {
            await api.post('/userdata/favoritos', { produto_id: id });
            setFavorito(true);
        }
    };


    useEffect(() => {
        setLoading(true);
        Promise.all([
            api.get(`/products/${id}`),
            api.get('/videos')
        ])
            .then(([prodRes, vidRes]) => {
                setProduto(prodRes.data);
                setVideos(vidRes.data);
                setErro(null);
            })
            .catch(() => {
                setErro('Produto não encontrado.');
                setProduto(null);
            })
            .finally(() => setLoading(false));
    }, [id]);

    const handleAddImages = async e => {
        const files = e.target.files;
        if (!files.length) return;
        setUploading(true);
        try {
            for (let i = 0; i < files.length; i++) {
                const fd = new FormData();
                fd.append('arquivo', files[i]);
                await api.post(`/products/${produto.id}/imagem`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
            }
            // Atualiza produto
            const { data } = await api.get(`/products/${produto.id}`);
            setProduto(data);
        } catch (err) {
            alert('Erro ao enviar imagem.');
        }
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleRemoveImage = async imgId => {
        if (!window.confirm('Remover esta imagem?')) return;
        await api.delete(`/products/${produto.id}/imagem/${imgId}`);
        const { data } = await api.get(`/products/${produto.id}`);
        setProduto(data);
    };

    let videosRelacionados = [];
    if (produto) {
        // Preferencialmente por produto_id, fallback para nome/categoria
        if (videos.some(v => v.produto_id === produto.id)) {
            videosRelacionados = videos.filter(v => v.produto_id === produto.id);
        } else {
            const termo = (produto.nome + ' ' + (produto.categoria || '')).toLowerCase();
            videosRelacionados = videos.filter(v =>
                (v.titulo && termo.includes(v.titulo.toLowerCase())) ||
                (v.descricao && termo.includes(v.descricao.toLowerCase()))
            );
        }
    }

    if (loading) return <div>Carregando...</div>;
    if (erro) return <div style={{ color: '#c0392b', fontWeight: 600 }}>{erro}</div>;
    if (!produto) return null;

    return (
        <>
            {/* Modal de compra rápida */}
            {compraRapidaOpen && compraRapidaProduto && (
                <CartDrawer
                    open={compraRapidaOpen}
                    onClose={() => { setCompraRapidaOpen(false); setPagamentoSucesso(false); setCompraRapidaQtd(1); }}
                    onCancel={() => { setCompraRapidaOpen(false); setPagamentoSucesso(false); setCompraRapidaQtd(1); }}
                    cartItems={[{ ...compraRapidaProduto, quantidade: compraRapidaQtd }]}
                    setCartItems={items => {
                        if (Array.isArray(items) && items[0]) setCompraRapidaQtd(items[0].quantidade || 1);
                    }}
                    handleQtyChange={(_, qtd) => setCompraRapidaQtd(Math.max(1, qtd))}
                    handleRemove={() => setCompraRapidaQtd(1)}
                    pagamentoSucesso={pagamentoSucesso}
                    setPagamentoSucesso={setPagamentoSucesso}
                    metodo={metodo}
                    setMetodo={setMetodo}
                    cep={cep}
                    setCep={setCep}
                    frete={frete}
                    setFrete={setFrete}
                    valorFrete={valorFrete}
                    setValorFrete={setValorFrete}
                    totalProdutos={Number(compraRapidaProduto.preco) * compraRapidaQtd}
                    total={Number(compraRapidaProduto.preco) * compraRapidaQtd + (valorFrete || 0)}
                />
            )}
            <div style={{ maxWidth: 950, margin: '0 auto', padding: 24 }}>
                <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    {/* Lado da imagem principal e imagens do produto */}
                    <div style={{ flex: '0 0 400px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                        {produto.imagens?.length > 0 && (
                            <div style={{ position: 'relative', width: 400, height: 300, marginBottom: 12, background: '#fff', borderRadius: 12, border: '3px solid #c0392b', boxShadow: '0 4px 16px #0002', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <img
                                    src={`${apiBase}${produto.imagens[0].caminho}`}
                                    alt={produto.nome}
                                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 12, background: '#fff' }}
                                />
                                {Number(produto.estoque) === 0 && (
                                    <span style={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        transform: 'translate(-50%, -50%) rotate(-25deg)',
                                        background: 'rgba(192,57,43,0.95)',
                                        color: '#fff',
                                        fontWeight: 900,
                                        fontSize: 36,
                                        padding: '14px 60px',
                                        borderRadius: 18,
                                        boxShadow: '0 2px 12px #0008',
                                        zIndex: 3,
                                        pointerEvents: 'none',
                                        textShadow: '0 2px 8px #000a',
                                        letterSpacing: 2
                                    }}>Esgotado</span>
                                )}
                                {produto.imagens.length > 1 && (
                                    <div style={{ position: 'absolute', bottom: -60, left: 0, width: '100%', display: 'flex', gap: 10, flexWrap: 'wrap', margin: '8px 0 8px 0', justifyContent: 'center' }}>
                                        {produto.imagens.slice(1).map(img => (
                                            <div key={img.id} style={{ position: 'relative', background: '#fff', borderRadius: 8, border: '2px solid #c0392b22', width: 90, height: 68, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <img src={`${apiBase}${img.caminho}`} alt={produto.nome} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 8, background: '#fff' }} />
                                                <button onClick={() => handleRemoveImage(img.id)} style={{ position: 'absolute', top: 2, right: 2, background: '#c0392b', color: '#fff', border: 'none', borderRadius: '50%', width: 18, height: 18, cursor: 'pointer', fontWeight: 700, fontSize: 13, lineHeight: '16px' }}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        {isAdmin && (
                            <>
                                <input ref={fileInputRef} type='file' accept='image/*' multiple onChange={handleAddImages} disabled={uploading} style={{ marginTop: 8 }} />
                                {uploading && <span style={{ color: '#888' }}>Enviando imagens...</span>}
                            </>
                        )}
                    </div>
                    {/* Lado dos textos e informações */}
                    <div style={{ flex: 1, minWidth: 260, position: 'relative', paddingTop: 8 }}>
                        {/* Coração no canto superior direito */}
                        <button
                            onClick={toggleFavorito}
                            style={{
                                position: 'absolute',
                                top: 0,
                                right: 0,
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                zIndex: 2,
                                padding: 0,
                            }}
                            title={favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                        >
                            <svg
                                width="32"
                                height="32"
                                viewBox="0 0 32 32"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                style={{ display: 'block', verticalAlign: 'middle' }}
                            >
                                <defs>
                                    <linearGradient id="fireHeart" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                                        <stop stopColor="#ff9800" />
                                        <stop offset="0.6" stopColor="#ff3c00" />
                                        <stop offset="1" stopColor="#ffd700" />
                                    </linearGradient>
                                </defs>
                                <path
                                    d="M16 28.5c-4.5-3.5-12-9.2-12-14.1C4 9.2 7.1 6.5 11 7.5c2.1.5 3.7 2.1 5 3.7 1.3-1.6 2.9-3.2 5-3.7 3.9-1 7 1.7 7 6.9 0 4.9-7.5 10.6-12 14.1z"
                                    fill={favorito ? 'url(#fireHeart)' : '#bbb'}
                                    stroke="#c0392b"
                                    strokeWidth="1.2"
                                />
                            </svg>
                        </button>
                        <h2 style={{ fontSize: 28, marginBottom: 16 }}>{produto.nome}</h2>
                        <div style={{ fontSize: 18, color: '#fff', marginBottom: 12, textShadow: '0 2px 8px #000a' }}>{produto.descricao || 'Sem descrição.'}</div>
                        {/* Categoria: admin pode editar */}
                        {isAdmin ? (
                            <div style={{ marginBottom: 12 }}>
                                <label style={{ fontSize: 15, color: '#888', marginRight: 8 }}>Categoria:</label>
                                <select
                                    value={categoriaEdit || (produto.categorias?.[0]?.id || '')}
                                    onChange={handleCategoriaChange}
                                    style={{ padding: '4px 12px', borderRadius: 6, border: '1px solid #ccc', fontSize: 15 }}
                                >
                                    <option value=''>Selecione...</option>
                                    {categorias.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.nome}</option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <div style={{ fontSize: 15, color: '#888', marginBottom: 8 }}>
                                Categoria: {produto.categorias?.[0]?.nome || 'N/A'}
                            </div>
                        )}
                        <div style={{ fontWeight: 700, color: '#c0392b', fontSize: 22, marginBottom: 18 }}>{formatarValor(produto.preco)}</div>
                        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <button
                                    style={{ background: '#eee', border: 'none', borderRadius: 4, fontSize: 18, width: 28, height: 28, cursor: 'pointer', color: '#c0392b', fontWeight: 700 }}
                                    onClick={() => setCompraRapidaQtd(q => Math.max(1, q - 1))}
                                    disabled={compraRapidaQtd <= 1}
                                    title="Diminuir quantidade"
                                >-</button>
                                <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 600 }}>{compraRapidaQtd}</span>
                                <button
                                    style={{ background: '#eee', border: 'none', borderRadius: 4, fontSize: 18, width: 28, height: 28, cursor: 'pointer', color: '#27ae60', fontWeight: 700 }}
                                    onClick={() => setCompraRapidaQtd(q => q + 1)}
                                    title="Aumentar quantidade"
                                >+</button>
                                <button className='btn' style={{ background: '#27ae60', color: '#fff', fontWeight: 700, fontSize: 16, padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer' }}
                                    onClick={() => {
                                        setCompraRapidaProduto(produto);
                                        setCompraRapidaOpen(true);
                                    }}
                                >Comprar</button>
                            </div>
                            <button className='btn' style={{ background: '#f39c12', color: '#fff', fontWeight: 700, fontSize: 16, padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer' }}
                                onClick={() => {
                                    const t = localStorage.getItem('token');
                                    if (!t) {
                                        alert('Você precisa estar logado para adicionar ao carrinho!');
                                        if (navigate) navigate('/login');
                                        return;
                                    }
                                    if (addToCart) {
                                        addToCart({ ...produto, quantidade: compraRapidaQtd });
                                    }
                                }}
                            >Carrinho</button>
                        </div>
                    </div>
                </div>
                {/* Vídeos relacionados */}
                <div style={{ marginTop: 32 }}>
                    <h3 style={{ color: '#c0392b' }}>Vídeos relacionados</h3>
                    {videosRelacionados.length === 0 ? (
                        <div style={{ color: '#888' }}>Nenhum vídeo relacionado encontrado.</div>
                    ) : (
                        <VideoCarousel videos={videosRelacionados} />
                    )}
                </div>
            </div>
        </>
    );
}

// Carrossel de vídeos simples
function VideoCarousel({ videos }) {
    const [idx, setIdx] = React.useState(0);
    if (!videos.length) return null;
    const prev = () => setIdx(i => (i - 1 + videos.length) % videos.length);
    const next = () => setIdx(i => (i + 1) % videos.length);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '16px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <button onClick={prev} style={{ fontSize: 22, background: '#eee', border: 'none', borderRadius: 20, width: 36, height: 36, cursor: 'pointer' }}>&lt;</button>
                <div style={{ width: 400, height: 400, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                    <video
                        key={videos[idx].id || idx}
                        controls
                        style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000', borderRadius: 8 }}
                    >
                        <source src={`${apiBase}${videos[idx].caminho}`} type="video/mp4" />
                        Seu navegador não suporta vídeo.
                    </video>
                </div>
                <button onClick={next} style={{ fontSize: 22, background: '#eee', border: 'none', borderRadius: 20, width: 36, height: 36, cursor: 'pointer' }}>&gt;</button>
            </div>
            <div style={{ marginTop: 8, color: '#888', fontSize: 13 }}>{idx + 1} / {videos.length}</div>
        </div>
    );
}
