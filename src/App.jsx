import UploadImage from './components/UploadImage';
import Header from './components/Header';
import api from './api';
import FavoritosPage from './pages/Favoritos';
import Home from './pages/Home';
import Products from './pages/Products';
import Videos from './pages/Videos';
import Sobre from './pages/Sobre';
import Contato from './pages/Contato';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Register from './pages/Register';
import ProdutoDetalhe from './pages/ProdutoDetalhe';
import ProdutosDetalhados from './pages/ProdutosDetalhados';
import VideoDetalhe from './pages/VideoDetalhe';
import SobreContato from './pages/SobreContato';
import CategoriasAdmin from './pages/CategoriasAdmin';
import CategoriasAdminInline from './pages/CategoriasAdminInline';
import PerfilVenda from './pages/PerfilVenda';

// Menu de perfil simples
function ProfileMenu() {
    const navigate = useNavigate();
    function handleLogout() {
        localStorage.removeItem('token');
        navigate('/login'); s
    }
    return (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 22, color: '#fff', marginRight: 2 }} title='Perfil'>
                <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><circle cx='12' cy='7' r='4'></circle><path d='M5.5 21a8.38 8.38 0 0 1 13 0'></path></svg>
            </span>
            <button onClick={handleLogout} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 600, fontSize: 18, cursor: 'pointer', padding: 0 }}>Sair</button>
        </div>
    );
}

import React, { useState, useRef } from 'react';
import CartDrawer from './components/CartDrawer';
import { Link, useNavigate, Routes, Route, Navigate } from 'react-router-dom';


function getUser() {
    try {
        const t = localStorage.getItem('token');
        if (!t) return null;
        const payload = JSON.parse(atob(t.split('.')[1]));
        return payload;
    } catch {
        return null;
    }
}

export default function App() {
    // Pesquisa global
    const [search, setSearch] = React.useState('');
    const navigate = useNavigate();
    // Atualiza rota ao pesquisar
    const handleGlobalSearch = (e) => {
        e.preventDefault();
        if (search.trim()) {
            if (window.location.pathname.startsWith('/videos')) {
                navigate(`/videos?busca=${encodeURIComponent(search)}`);
            } else {
                navigate(`/products?busca=${encodeURIComponent(search)}`);
            }
        }
    };
    const user = getUser();
    const isAdmin = user?.tipo === 'admin';
    const [cartOpen, setCartOpen] = React.useState(false);
    const [cartItems, setCartItems] = React.useState([]);

    // Carregar carrinho do backend ao abrir o site
    React.useEffect(() => {
        const t = localStorage.getItem('token');
        if (!t) return;
        (async () => {
            try {
                const { data } = await api.get('/userdata/carrinho');
                const prods = await api.get('/products');
                const carrinhoDetalhado = data.map(item => {
                    const prod = prods.data.find(p => p.id === item.produto_id);
                    return prod ? { ...prod, quantidade: item.quantidade } : null;
                }).filter(Boolean);
                setCartItems(carrinhoDetalhado);
            } catch { }
        })();
    }, []);
    // Estados para o CartDrawer
    const [pagamentoSucesso, setPagamentoSucesso] = React.useState(false);
    const [metodo, setMetodo] = React.useState('pix');
    const [cep, setCep] = React.useState('');
    const [frete, setFrete] = React.useState('');
    const [valorFrete, setValorFrete] = React.useState(0);

    // Cálculo dos totais
    const totalProdutos = cartItems.reduce((acc, item) => acc + (item.preco * (item.quantidade || 1)), 0);
    const total = totalProdutos + (valorFrete || 0);
    const [menuOpen, setMenuOpen] = useState(false);
    // Footer dinâmico
    const [footer, setFooter] = React.useState('');
    const [editFooter, setEditFooter] = React.useState(false);
    const [footerDraft, setFooterDraft] = React.useState('');
    const [footerSizeDraft, setFooterSizeDraft] = React.useState(16);
    const [footerAlignDraft, setFooterAlignDraft] = React.useState('center');
    const [footerJanelas, setFooterJanelas] = React.useState([]); // {id, tipo: 'texto'|'imagem', texto, url, x, y, cor, fontSize, width, height}
    const [novaJanelaFooter, setNovaJanelaFooter] = React.useState({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#fff', fontSize: 16, width: 120, height: 120 });
    React.useEffect(() => {
        api.get('/paginas/footer').then(r => {
            if (r.data && r.data.conteudo) {
                try {
                    const obj = typeof r.data.conteudo === 'string' ? JSON.parse(r.data.conteudo) : r.data.conteudo;
                    setFooter(obj.footer || '');
                    setFooterDraft(obj.footer || '');
                    setFooterSizeDraft(obj.footerSizeDraft || 16);
                    setFooterAlignDraft(obj.footerAlignDraft || 'center');
                    setFooterJanelas(obj.footerJanelas || []);
                } catch (e) {
                    setFooter(r.data.conteudo);
                    setFooterDraft(r.data.conteudo);
                }
            }
        }).catch(() => setFooter(''));
    }, []);
    const handleFooterSave = async () => {
        const obj = {
            footer: footerDraft,
            footerSizeDraft,
            footerAlignDraft,
            footerJanelas,
        };
        await api.put('/paginas/footer', { conteudo: JSON.stringify(obj) });
        setFooter(footerDraft);
        setEditFooter(false);
    };

    // Adiciona produto ao carrinho (salva no backend)
    const addToCart = async (produto) => {
        const t = localStorage.getItem('token');
        if (!t) {
            alert('Você precisa estar logado para adicionar ao carrinho!');
            window.location = '/login';
            return;
        }
        try {
            // Busca carrinho local para evitar race condition
            const itemLocal = cartItems.find(item => item.id === produto.id);
            let novaQtd = 1;
            if (itemLocal) {
                novaQtd = (itemLocal.quantidade || 1) + 1;
            } else {
                // Confirma no backend se não está no local
                const { data: carrinhoAtual } = await api.get('/userdata/carrinho');
                const itemExistente = carrinhoAtual.find(item => item.produto_id === produto.id);
                if (itemExistente) novaQtd = itemExistente.quantidade + 1;
            }
            await api.post('/userdata/carrinho', { produto_id: produto.id, quantidade: novaQtd });
            // Atualiza carrinho local após salvar no backend
            const { data } = await api.get('/userdata/carrinho');
            // data: [{produto_id, quantidade}]
            // Buscar detalhes dos produtos
            const prods = await api.get('/products');
            const carrinhoDetalhado = data.map(item => {
                const prod = prods.data.find(p => p.id === item.produto_id);
                return prod ? { ...prod, quantidade: item.quantidade } : null;
            }).filter(Boolean);
            setCartItems(carrinhoDetalhado);
            setCartOpen(true);
        } catch (e) {
            alert('Erro ao adicionar ao carrinho!');
        }
    };

    // Limpa o carrinho ao cancelar
    const handleCartCancel = async () => {
        setCartOpen(false);
        try {
            // Remove todos os itens do carrinho no backend
            for (const item of cartItems) {
                await api.delete(`/userdata/carrinho/${item.id}`);
            }
        } catch { }
        setCartItems([]);
    };
    // Só fecha o carrinho (X)
    const handleCartClose = () => {
        setCartOpen(false);
    };

    // Atualiza quantidade de um item
    const handleUpdateQty = async (idx, qtd) => {
        const item = cartItems[idx];
        if (!item) return;
        try {
            await api.post('/userdata/carrinho', { produto_id: item.id, quantidade: qtd });
            setCartItems(items => items.map((it, i) => i === idx ? { ...it, quantidade: qtd } : it));
        } catch { }
    };

    // Remove item do carrinho
    const handleRemoveItem = async (idx) => {
        const item = cartItems[idx];
        if (!item) return;
        try {
            await api.delete(`/userdata/carrinho/${item.id}`);
            setCartItems(items => items.filter((_, i) => i !== idx));
        } catch { }
    };

    // Handler para VideoDetalhe: busca produto e adiciona ao carrinho
    const handleAddToCartFromVideo = async ({ id }) => {
        try {
            const { data } = await api.get(`/products/${id}`);
            setCartItems(items => [...items, data]);
            setCartOpen(true);
        } catch {
            alert('Erro ao adicionar produto ao carrinho.');
        }
    };

    return (
        <div>
            <CartDrawer
                open={cartOpen}
                onClose={handleCartClose}
                onCancel={handleCartCancel}
                cartItems={cartItems}
                setCartItems={setCartItems}
                handleQtyChange={handleUpdateQty}
                handleRemove={handleRemoveItem}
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
                totalProdutos={totalProdutos}
                total={total}
            />
            <Header
                search={search}
                setSearch={setSearch}
                handleGlobalSearch={handleGlobalSearch}
                user={user}
                isAdmin={isAdmin}
                cartItems={cartItems}
                setCartOpen={setCartOpen}
            />
            <div style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
                <main className='container' style={{ flex: 1, margin: 0, padding: 0, width: '100%', maxWidth: 1200, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Routes>
                        <Route path='/' element={<Home addToCart={addToCart} />} />
                        <Route path='/products' element={<Products />} />
                        <Route path='/produtos-detalhados' element={<ProdutosDetalhados />} />
                        <Route path='/produtos/:id' element={<ProdutoDetalhe addToCart={addToCart} />} />
                        <Route path='/videos/:id' element={<VideoDetalhe onAddToCart={handleAddToCartFromVideo} />} />
                        <Route path='/videos' element={<Videos />} />
                        <Route path='/favoritos' element={<FavoritosPage addToCart={addToCart} />} />
                        <Route path='/login' element={<Login />} />
                        <Route path='/admin' element={user ? <Admin /> : <Navigate to='/login' />} />
                        <Route path='/register' element={<Register />} />
                        <Route path='/sobre' element={<Sobre />} />
                        <Route path='/contato' element={<Contato />} />
                        <Route path='/perfil' element={<PerfilVenda />} />
                    </Routes>
                </main>
                <footer style={{
                    width: '100vw',
                    left: 0,
                    margin: 0,
                    padding: 24,
                    background: '#222',
                    color: '#fff',
                    textAlign: 'center',
                    position: 'relative',
                    minHeight: 80
                }}>
                    {editFooter ? (
                        <div style={{ maxWidth: 700, margin: '0 auto', position: 'relative', display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <label style={{ color: '#fff', fontWeight: 600, marginBottom: 4 }}>Texto do rodapé:</label>
                            <textarea
                                value={footerDraft}
                                onChange={e => setFooterDraft(e.target.value)}
                                style={{ width: '100%', minHeight: 60, fontSize: footerSizeDraft, borderRadius: 8, padding: 12, background: '#222', color: '#fff', border: '1.5px solid #a0f', marginBottom: 8, textAlign: footerAlignDraft }}
                            />
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                                <label style={{ color: '#fff' }}>Tamanho texto:</label>
                                <input type='range' min='10' max='36' value={footerSizeDraft} onChange={e => setFooterSizeDraft(Number(e.target.value))} />
                                <span style={{ color: '#fff' }}>{footerSizeDraft}px</span>
                                <label style={{ color: '#fff', marginLeft: 16 }}>Alinhamento:</label>
                                <select value={footerAlignDraft} onChange={e => setFooterAlignDraft(e.target.value)} style={{ borderRadius: 6, padding: 4 }}>
                                    <option value='left'>Esquerda</option>
                                    <option value='center'>Centro</option>
                                    <option value='right'>Direita</option>
                                </select>
                            </div>
                            <div style={{ color: '#fff', fontSize: 13, marginBottom: 8 }}>
                                <b>Dica:</b> Para mudar cor/estilo de palavras, use tags HTML como <code>&lt;span style="color:red;font-weight:bold"&gt;palavra&lt;/span&gt;</code>.
                            </div>
                            <label style={{ color: '#fff', fontWeight: 600, marginTop: 8 }}>Janelas customizadas:</label>
                            {footerJanelas.map((j, idx) => (
                                <div key={j.id || idx} style={{ border: '1px solid #a0f', borderRadius: 6, padding: 6, marginBottom: 4, background: '#222', color: j.cor, position: 'relative' }}>
                                    {j.tipo === 'imagem' ? (
                                        <>
                                            <input type='text' placeholder='URL da imagem' value={j.url} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, url: e.target.value } : j2))} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                                <label style={{ color: '#fff', fontSize: 12 }}>Largura:</label>
                                                <input type='number' min='10' value={j.width} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, width: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Altura:</label>
                                                <input type='number' min='10' value={j.height} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, height: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                                <input type='number' value={j.x} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, x: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                                <input type='number' value={j.y} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, y: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                <button type='button' style={{ background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setFooterJanelas(footerJanelas.filter((_, i) => i !== idx))}>Remover</button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <textarea
                                                value={j.texto}
                                                onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, texto: e.target.value } : j2))}
                                                style={{ width: '100%', minHeight: 24, fontSize: j.fontSize, color: j.cor, background: 'transparent', border: 'none', resize: 'vertical' }}
                                            />
                                            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 2 }}>
                                                <label style={{ color: '#fff', fontSize: 12 }}>Cor:</label>
                                                <input type='color' value={j.cor} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, cor: e.target.value } : j2))} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Tamanho:</label>
                                                <input type='number' min='10' value={j.fontSize} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, fontSize: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                                <input type='number' value={j.x} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, x: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                                <input type='number' value={j.y} onChange={e => setFooterJanelas(footerJanelas.map((j2, i) => i === idx ? { ...j2, y: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                <button type='button' style={{ background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setFooterJanelas(footerJanelas.filter((_, i) => i !== idx))}>Remover</button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                            <div style={{ border: '1px dashed #888', borderRadius: 6, padding: 6, marginTop: 6 }}>
                                <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                                    <button type='button' style={{ background: novaJanelaFooter.tipo === 'texto' ? '#27ae60' : '#888', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setNovaJanelaFooter({ ...novaJanelaFooter, tipo: 'texto' })}>Texto</button>
                                    <button type='button' style={{ background: novaJanelaFooter.tipo === 'imagem' ? '#27ae60' : '#888', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setNovaJanelaFooter({ ...novaJanelaFooter, tipo: 'imagem' })}>Imagem</button>
                                </div>
                                {novaJanelaFooter.tipo === 'imagem' ? (
                                    <>
                                        <input type='text' placeholder='URL da imagem' value={novaJanelaFooter.url} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, url: e.target.value })} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                        <UploadImage
                                            label='Upload imagem'
                                            onUpload={url => setNovaJanelaFooter(n => ({ ...n, url }))}
                                            style={{ marginBottom: 8 }}
                                            buttonStyle={{ background: '#a0f', color: '#fff', borderRadius: 6, padding: '6px 12px', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}
                                        />
                                        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                            <label style={{ color: '#fff', fontSize: 12 }}>Largura:</label>
                                            <input type='number' min='10' value={novaJanelaFooter.width} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, width: Number(e.target.value) })} style={{ width: 50 }} />
                                            <label style={{ color: '#fff', fontSize: 12 }}>Altura:</label>
                                            <input type='number' min='10' value={novaJanelaFooter.height} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, height: Number(e.target.value) })} style={{ width: 50 }} />
                                            <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                            <input type='number' value={novaJanelaFooter.x} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, x: Number(e.target.value) })} style={{ width: 50 }} />
                                            <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                            <input type='number' value={novaJanelaFooter.y} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, y: Number(e.target.value) })} style={{ width: 50 }} />
                                            <button type='button' style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => {
                                                if (novaJanelaFooter.url.trim()) {
                                                    setFooterJanelas([...footerJanelas, { ...novaJanelaFooter, id: Date.now() }]);
                                                    setNovaJanelaFooter({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#fff', fontSize: 16, width: 120, height: 120 });
                                                }
                                            }}>Adicionar</button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <input type='text' placeholder='Novo texto' value={novaJanelaFooter.texto} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, texto: e.target.value })} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                            <label style={{ color: '#fff', fontSize: 12 }}>Cor:</label>
                                            <input type='color' value={novaJanelaFooter.cor} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, cor: e.target.value })} />
                                            <label style={{ color: '#fff', fontSize: 12 }}>Tamanho:</label>
                                            <input type='number' min='10' value={novaJanelaFooter.fontSize} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, fontSize: Number(e.target.value) })} style={{ width: 50 }} />
                                            <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                            <input type='number' value={novaJanelaFooter.x} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, x: Number(e.target.value) })} style={{ width: 50 }} />
                                            <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                            <input type='number' value={novaJanelaFooter.y} onChange={e => setNovaJanelaFooter({ ...novaJanelaFooter, y: Number(e.target.value) })} style={{ width: 50 }} />
                                            <button type='button' style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => {
                                                if (novaJanelaFooter.texto.trim()) {
                                                    setFooterJanelas([...footerJanelas, { ...novaJanelaFooter, id: Date.now() }]);
                                                    setNovaJanelaFooter({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#fff', fontSize: 16, width: 120, height: 120 });
                                                }
                                            }}>Adicionar</button>
                                        </div>
                                    </>
                                )}
                            </div>
                            <div style={{ marginTop: 8 }}>
                                <button className='btn' style={{ marginRight: 8 }} onClick={handleFooterSave}>Salvar</button>
                                <button className='btn' style={{ background: '#888' }} onClick={() => setEditFooter(false)}>Cancelar</button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div style={{
                                fontSize: footerSizeDraft,
                                textAlign: footerAlignDraft,
                                position: 'relative',
                                minHeight: 40,
                            }}
                                dangerouslySetInnerHTML={{ __html: footer }}
                            />
                            {/* Renderizar janelas de texto e imagem posicionáveis no footer */}
                            {footerJanelas.map((j, idx) => (
                                j.tipo === 'imagem' ? (
                                    <img
                                        key={j.id || idx}
                                        src={j.url}
                                        alt="Janela imagem"
                                        style={{
                                            position: 'absolute',
                                            left: j.x + 'px',
                                            top: j.y + 'px',
                                            width: j.width,
                                            height: j.height,
                                            borderRadius: 8,
                                            border: '2px solid #a0f',
                                            zIndex: 2,
                                            objectFit: 'cover',
                                            background: '#222',
                                            pointerEvents: 'none',
                                        }}
                                    />
                                ) : (
                                    <div
                                        key={j.id || idx}
                                        style={{
                                            position: 'absolute',
                                            left: j.x + 'px',
                                            top: j.y + 'px',
                                            color: j.cor,
                                            fontSize: j.fontSize,
                                            background: 'rgba(0,0,0,0.5)',
                                            borderRadius: 6,
                                            padding: '2px 8px',
                                            pointerEvents: 'none',
                                            zIndex: 2,
                                            maxWidth: 200,
                                            whiteSpace: 'pre-line',
                                        }}
                                    >
                                        {j.texto}
                                    </div>
                                )
                            ))}
                            {isAdmin && (
                                <button className='btn' style={{ position: 'absolute', top: 18, right: 18, background: '#a0f', color: '#fff' }}
                                    onClick={() => {
                                        setFooterDraft(footer);
                                        setEditFooter(true);
                                    }}>
                                    Editar
                                </button>
                            )}
                        </>
                    )}
                </footer>
            </div>
        </div>
    );
}


// NavLinkEx: NavLink customizado para efeito de "aba" colorida
import { useLocation } from 'react-router-dom';
function NavLinkEx({ to, children }) {
    const location = useLocation();
    const active = location.pathname === to;
    return (
        <Link
            to={to}
            style={{
                color: active ? '#fff' : '#eee',
                background: active ? 'linear-gradient(90deg,#a0f,#5ff)' : 'none',
                borderRadius: active ? 10 : 0,
                padding: active ? '2px 12px' : '2px 8px',
                fontWeight: active ? 600 : 400,
                marginRight: 2,
                boxShadow: active ? '0 2px 8px #a0f2' : 'none',
                transition: 'all .2s',
                textDecoration: 'none',
                fontSize: 16
            }}
        >
            {children}
        </Link>
    );
}


