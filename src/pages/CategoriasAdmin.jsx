
import React, { useEffect, useState } from 'react';
import api from '../api';
import { apiBase } from '../api';

export default function CategoriasAdmin() {
    const [categorias, setCategorias] = useState([]);
    const [nova, setNova] = useState('');
    const [imagem, setImagem] = useState(null);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState(null);

    const fetchCategorias = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/categorias');
            setCategorias(data);
        } catch {
            setErro('Erro ao carregar categorias');
        }
        setLoading(false);
    };

    useEffect(() => { fetchCategorias(); }, []);

    const criarCategoria = async e => {
        e.preventDefault();
        if (!nova.trim()) return;
        const formData = new FormData();
        formData.append('nome', nova);
        if (imagem) formData.append('imagem', imagem);
        try {
            await api.post('/categorias', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setNova('');
            setImagem(null);
            fetchCategorias();
        } catch {
            setErro('Erro ao criar categoria');
        }
    };

    const deletarCategoria = async id => {
        if (!window.confirm('Remover esta categoria?')) return;
        try {
            await api.delete(`/categorias/${id}`);
            fetchCategorias();
        } catch {
            setErro('Erro ao remover categoria');
        }
    };

    return (
        <div style={{ maxWidth: 500, margin: '0 auto', padding: 24 }}>
            <h2>Categorias</h2>
            <form onSubmit={criarCategoria} style={{ display: 'flex', gap: 8, marginBottom: 24, flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input value={nova} onChange={e => setNova(e.target.value)} placeholder="Nova categoria" style={{ flex: 1, padding: 8 }} />
                    <input type="file" accept="image/*" onChange={e => setImagem(e.target.files[0])} />
                    <button type="submit" style={{ padding: '8px 16px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 700 }}>Adicionar</button>
                </div>
                {imagem && <div style={{ marginTop: 8 }}><img src={URL.createObjectURL(imagem)} alt="Prévia" style={{ maxHeight: 60, borderRadius: 6 }} /></div>}
            </form>
            {erro && <div style={{ color: '#c0392b', marginBottom: 12 }}>{erro}</div>}
            {loading ? <div>Carregando...</div> : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {categorias.map(cat => (
                        <li key={cat.id} style={{ display: 'flex', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eee', gap: 16 }}>
                            {cat.imagem && cat.imagem !== '' && (
                                <img src={cat.imagem.startsWith('http') ? cat.imagem : `${apiBase}${cat.imagem}`} alt={cat.nome} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8, background: '#eee' }} />
                            )}
                            <span style={{ flex: 1 }}>{cat.nome}</span>
                            <button onClick={() => deletarCategoria(cat.id)} style={{ background: '#c0392b', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}>Remover</button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
