


import React, { useEffect, useState } from 'react';
import api from '../api';
import { apiBase } from '../api';
import { useNavigate } from 'react-router-dom';

export default function FavoritosPage({ addToCart }) {
    const [produtos, setProdutos] = useState([]);
    const [favoritos, setFavoritos] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        setLoading(true);
        Promise.all([
            api.get('/products'),
            api.get('/userdata/favoritos'),
        ])
            .then(([prodRes, favRes]) => {
                setProdutos(prodRes.data);
                setFavoritos(favRes.data.map(String));
            })
            .catch(() => {
                setProdutos([]);
                setFavoritos([]);
            })
            .finally(() => setLoading(false));
    }, []);

    const favoritosProdutos = produtos.filter(p => favoritos.includes(String(p.id)));

    function formatarPreco(preco) {
        if (preco === undefined || preco === null) return 'R$ Indisponível';
        const n = Number(preco);
        if (isNaN(n)) return 'R$ Indisponível';
        return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function verDetalhes(produto) {
        navigate(`/produtos/${produto.id}`);
    }

    async function removerFavorito(produto) {
        try {
            await api.delete(`/userdata/favoritos/${produto.id}`);
            setFavoritos(favs => favs.filter(id => id !== String(produto.id)));
        } catch {
            alert('Erro ao remover dos favoritos!');
        }
    }

    return (
        <div style={{ padding: 24 }}>
            <h2 style={{ color: '#d32f2f', textAlign: 'center', marginBottom: 24 }}>Seus Favoritos</h2>
            {loading ? (
                <div style={{ textAlign: 'center', color: '#888' }}>Carregando...</div>
            ) : favoritosProdutos.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#888' }}>Nenhum favorito encontrado.</div>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {favoritosProdutos.map(produto => (
                        <li key={produto.id} style={{ marginBottom: 16, background: '#fff', borderRadius: 12, padding: 16, display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 8px #0002' }}>
                            {/* Imagem do produto, se houver */}
                            {produto.imagens && produto.imagens.length > 0 && (
                                <img src={`${apiBase}${produto.imagens[0].caminho}`} alt={produto.nome} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8, marginRight: 12 }} />
                            )}
                            <span style={{ color: '#d32f2f', fontWeight: 700, minWidth: 80 }}>{formatarPreco(produto.preco)}</span>
                            <span style={{ flex: 1, color: '#222', fontWeight: 600 }}>{produto.nome}</span>
                            <button onClick={() => verDetalhes(produto)} style={{ background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 700, marginRight: 8 }}>Ver +</button>
                            <button onClick={() => addToCart(produto)} style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 700, marginRight: 8 }}>Carrinho</button>
                            <button onClick={() => removerFavorito(produto)} style={{ background: '#888', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', fontWeight: 700 }}>Remover</button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
