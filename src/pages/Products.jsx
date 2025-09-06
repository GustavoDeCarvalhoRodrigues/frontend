

import React, { useEffect, useState } from 'react';

// Função para formatar valores em reais (padrão brasileiro)
function formatarValor(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
import api from '../api';
import { apiBase } from '../api';
import { Link, useNavigate } from 'react-router-dom';
import CategoriaFiltro from '../components/CategoriaFiltro.jsx';
import '../styles.css';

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

export default function Products() {
    const navigate = useNavigate();
    const [list, setList] = useState([]);
    const [busca, setBusca] = useState('');
    const [favoritos, setFavoritos] = useState([]);
    const [categoria, setCategoria] = useState('');
    // Carregar produtos e favoritos do backend
    useEffect(() => {
        api.get('/products')
            .then(r => setList(r.data))
            .catch(() => setList([]));
        api.get('/userdata/favoritos')
            .then(r => setFavoritos(r.data.map(String)))
            .catch(() => setFavoritos([]));
    }, []);

    const filtrados = list.filter(p => {
        const buscaOk = p.nome.toLowerCase().includes(busca.toLowerCase()) || (p.descricao || '').toLowerCase().includes(busca.toLowerCase());
        const catOk = !categoria || (p.categorias && p.categorias.some(c => String(c.id) === String(categoria)));
        return buscaOk && catOk;
    });

    const toggleFavorito = async (id) => {
        const t = localStorage.getItem('token');
        if (!t) {
            alert('Você precisa estar logado para favoritar produtos!');
            navigate('/login');
            return;
        }
        try {
            if (favoritos.includes(String(id))) {
                // Remover favorito
                await api.delete(`/userdata/favoritos/${id}`);
                setFavoritos(favs => favs.filter(pid => pid !== String(id)));
            } else {
                // Adicionar favorito
                await api.post('/userdata/favoritos', { produto_id: id });
                setFavoritos(favs => [...favs, String(id)]);
            }
        } catch (err) {
            if (err?.response?.status === 401) {
                alert('Faça login para favoritar produtos!');
                navigate('/login');
            } else {
                alert('Erro ao favoritar. Tente novamente.');
            }
        }
    };

    // Função para adicionar ao carrinho (exemplo)
    const handleAddToCart = (produto) => {
        const t = localStorage.getItem('token');
        if (!t) {
            alert('Você precisa estar logado para adicionar ao carrinho!');
            navigate('/login');
            return;
        }
        // lógica de adicionar ao carrinho aqui
        alert('Adicionado ao carrinho! (exemplo)');
    };

    return (
        <div className='container'>
            <h2 style={{ fontSize: 32, color: 'var(--brand)', margin: '32px 0 18px 0', textAlign: 'center', letterSpacing: 1, textShadow: '0 2px 8px #0001' }}>Produtos</h2>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 24, gap: 8 }}>
                <CategoriaFiltro onChange={setCategoria} />
            </div>
            <div className='grid' style={{ gap: 24 }}>
                {filtrados.length === 0 && (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#888', fontSize: 18 }}>Nenhum produto encontrado.</div>
                )}
                {filtrados.map(p => {
                    const isFav = favoritos.includes(String(p.id));
                    return (
                        <div key={p.id} className='card card-hover' style={{ position: 'relative', boxShadow: '0 4px 16px #0001', transition: 'box-shadow .2s', textDecoration: 'none', color: 'inherit' }}>
                            {/* Botão de favorito no canto superior direito */}
                            <button
                                onClick={e => { e.stopPropagation(); e.preventDefault(); toggleFavorito(p.id); }}
                                style={{
                                    position: 'absolute',
                                    top: 10,
                                    right: 10,
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    zIndex: 2,
                                    padding: 0,
                                }}
                                title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                            >
                                <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 32 32"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    style={{ display: 'block', verticalAlign: 'middle' }}
                                >
                                    <defs>
                                        <linearGradient id={`fireHeart${p.id}`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="#ff9800" />
                                            <stop offset="0.6" stopColor="#ff3c00" />
                                            <stop offset="1" stopColor="#ffd700" />
                                        </linearGradient>
                                    </defs>
                                    <path
                                        d="M16 28.5c-4.5-3.5-12-9.2-12-14.1C4 9.2 7.1 6.5 11 7.5c2.1.5 3.7 2.1 5 3.7 1.3-1.6 2.9-3.2 5-3.7 3.9-1 7 1.7 7 6.9 0 4.9-7.5 10.6-12 14.1z"
                                        fill={isFav ? `url(#fireHeart${p.id})` : '#bbb'}
                                        stroke="#c0392b"
                                        strokeWidth="1.2"
                                    />
                                </svg>
                            </button>
                            <span
                                style={{ display: 'block', textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
                                onClick={() => {
                                    const t = localStorage.getItem('token');
                                    if (!t) {
                                        alert('Você precisa estar logado para ver detalhes do produto!');
                                        navigate('/login');
                                        return;
                                    }
                                    navigate(`/produtos/${p.id}`);
                                }}
                            >
                                <h3 style={{ color: 'var(--brand)', fontSize: 22, margin: '8px 0 12px 0', textAlign: 'center', fontWeight: 700 }}>
                                    {p.nome}
                                    {Number(p.estoque) === 0 && (
                                        <span style={{ color: '#c0392b', fontWeight: 800, marginLeft: 10, fontSize: 16 }}>
                                            Esgotado
                                        </span>
                                    )}
                                </h3>
                                {p.imagens?.[0] && (
                                    <div style={{ position: 'relative', width: '100%', maxWidth: '100%', aspectRatio: '16/9', background: '#ffffffff', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, overflow: 'hidden' }}>
                                        <img
                                            className='thumb'
                                            src={`${apiBase}${p.imagens[0].caminho}`}
                                            alt={p.nome}
                                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', background: 'transparent', border: 'none', boxShadow: 'none', borderRadius: 0 }}
                                        />
                                        {Number(p.estoque) === 0 && (
                                            <span style={{
                                                position: 'absolute',
                                                top: '50%',
                                                left: '50%',
                                                transform: 'translate(-50%, -50%) rotate(-25deg)',
                                                background: '#fff',
                                                color: '#c0392b',
                                                fontWeight: 900,
                                                fontSize: 28,
                                                padding: '10px 40px',
                                                borderRadius: 16,
                                                boxShadow: '0 2px 12px #0008',
                                                zIndex: 3,
                                                pointerEvents: 'none',
                                                textShadow: '0 2px 8px #0002',
                                                letterSpacing: 2,
                                                border: '2px solid #c0392b',
                                            }}>Esgotado</span>
                                        )}
                                    </div>
                                )}

                                {/* Categorias do produto: imagem acima do nome */}
                                {Array.isArray(p.categorias) && p.categorias.length > 0 && (
                                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', margin: '10px 0 8px 0' }}>
                                        {p.categorias.map(cat => (
                                            <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 80 }}>
                                                {cat.imagem && (
                                                    <div style={{ position: 'relative', width: 48, height: 48, marginBottom: 4 }}>
                                                        <img src={cat.imagem} alt={cat.nome} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 8, boxShadow: '0 2px 8px #0001', background: '#fff' }} />
                                                        <span style={{
                                                            position: 'absolute',
                                                            bottom: 0,
                                                            left: 0,
                                                            width: '100%',
                                                            background: '#fff',
                                                            color: '#c0392b',
                                                            fontWeight: 700,
                                                            fontSize: 13,
                                                            borderBottomLeftRadius: 8,
                                                            borderBottomRightRadius: 8,
                                                            textAlign: 'center',
                                                            padding: '2px 0',
                                                            boxShadow: '0 1px 4px #0002',
                                                            zIndex: 2
                                                        }}>{cat.nome}</span>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <p style={{ color: '#dbdbdbff', minHeight: 40 }}>{p.descricao}</p>
                                <p style={{ color: 'var(--brand)', fontWeight: 700, fontSize: 18, marginTop: 8 }}>{formatarValor(p.preco)}</p>
                                {/* Botão Comprar pelo WhatsApp */}
                                {p.descricao && p.descricao.includes('wa.me') && (
                                    <a
                                        href={(() => {
                                            // Extrai o primeiro link wa.me do texto
                                            const match = p.descricao.match(/https:\/\/wa\.me\/[\w\d\/?=]+/);
                                            return match ? match[0] : 'https://wa.me/5518996817723';
                                        })()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'inline-block',
                                            marginTop: 12,
                                            background: '#25D366',
                                            color: '#fff',
                                            fontWeight: 700,
                                            padding: '10px 18px',
                                            borderRadius: 8,
                                            textDecoration: 'none',
                                            fontSize: 16,
                                            boxShadow: '0 2px 8px #0002',
                                            transition: 'background .2s',
                                        }}
                                    >
                                        Comprar pelo WhatsApp
                                    </a>
                                )}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
