// Função para formatar valores em reais
function formatarValor(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
import React, { useEffect, useState } from 'react';
import api from '../api';

const API_URL = ''; // not used; kept to preserve structure

export default function ProdutosDetalhados() {
    const [produtos, setProdutos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/products`)
            .then(res => {
                setProdutos(res.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    if (loading) return <div>Carregando...</div>;

    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
            <h1>Produtos Detalhados</h1>
            {produtos.length === 0 && <div>Nenhum produto encontrado.</div>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
                {produtos.map(produto => (
                    <div key={produto.id} style={{ border: '1px solid #ccc', borderRadius: 8, padding: 16, width: 300 }}>
                        <h2>{produto.nome}</h2>
                        <p><b>Preço:</b> {formatarValor(produto.preco)}</p>
                        <div>
                            {produto.imagens && produto.imagens.length > 0 ? (
                                <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
                                    {produto.imagens.map((img, idx) => (
                                        <div key={idx} style={{ width: 80, height: 80, background: '#fff', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <img
                                                src={`${API_URL}/uploads/products/${img}`}
                                                alt={produto.nome}
                                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 4, background: '#fff' }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ color: '#888' }}>Sem imagens</div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
