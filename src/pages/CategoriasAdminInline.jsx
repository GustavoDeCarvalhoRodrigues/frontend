import React, { useEffect, useState } from 'react';
import api from '../api';

export default function CategoriasAdminInline() {
    const [categorias, setCategorias] = useState([]);
    const [nova, setNova] = useState('');
    const [novaImg, setNovaImg] = useState(null);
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
        try {
            const fd = new FormData();
            fd.append('nome', nova);
            if (novaImg) fd.append('imagem', novaImg);
            await api.post('/categorias', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setNova('');
            setNovaImg(null);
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
        <div style={{ margin: '32px 0', background: '#fafafa', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: 16 }}>
            <h3>Categorias</h3>
            <form onSubmit={criarCategoria} style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
                <input value={nova} onChange={e => setNova(e.target.value)} placeholder="Nova categoria" style={{ flex: 1, padding: 8 }} />
                <input type="file" accept="image/*" onChange={e => setNovaImg(e.target.files[0] || null)} style={{ maxWidth: 160 }} />
                <button type="submit" style={{ padding: '8px 16px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 700 }}>Adicionar</button>
            </form>
            {erro && <div style={{ color: '#c0392b', marginBottom: 12 }}>{erro}</div>}
            {loading ? <div>Carregando...</div> : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                    {categorias.map(cat => (
                        <li key={cat.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #eee', gap: 8 }}>
                            {cat.imagem && (
                                <img src={cat.imagem} alt={cat.nome} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, marginBottom: 6, boxShadow: '0 2px 8px #0001' }} />
                            )}
                            <span style={{ fontWeight: 600, fontSize: 17, color: '#222', marginBottom: 4 }}>{cat.nome}</span>
                            <button onClick={() => deletarCategoria(cat.id)} style={{ background: '#c0392b', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', marginTop: 4 }}>Remover</button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
