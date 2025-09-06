import React, { useEffect, useState } from 'react';
import api from '../api';
import { apiBase } from '../api';

export default function CategoriaFiltro({ onChange }) {
    const [categorias, setCategorias] = useState([]);
    const [selecionada, setSelecionada] = useState('');
    const [start, setStart] = useState(0);
    const maxVisiveis = 5;
    useEffect(() => {
        api.get('/categorias').then(r => setCategorias(r.data)).catch(() => setCategorias([]));
    }, []);

    // Se o total de opções (categorias + Todas) for menor ou igual a maxVisiveis, centraliza e esconde setas
    const totalOpcoes = categorias.length + 1;
    const mostrarSetas = totalOpcoes > maxVisiveis;
    const visiveis = mostrarSetas ? categorias.slice(start, start + maxVisiveis) : categorias;

    return (
        <div style={{ width: '100%', overflow: 'hidden', margin: '8px 0', position: 'relative', maxWidth: 900, marginLeft: 'auto', marginRight: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, justifyContent: !mostrarSetas ? 'center' : 'flex-start' }}>
                {/* Botão prev */}
                {mostrarSetas && (
                    <button onClick={() => setStart(s => Math.max(0, s - 1))} disabled={start === 0} style={{ background: 'none', border: 'none', fontSize: 28, color: '#d32f2f', cursor: start === 0 ? 'default' : 'pointer', opacity: start === 0 ? 0.3 : 1, width: 36, height: 150, padding: 0 }}>&lt;</button>
                )}
                <div style={{ display: 'flex', gap: 18, overflow: 'hidden', width: mostrarSetas ? 750 : 'auto', justifyContent: !mostrarSetas ? 'center' : 'flex-start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 120, minWidth: 120, maxWidth: 120 }}>
                        <button
                            className='btn'
                            style={{
                                background: !selecionada ? '#d32f2f' : '#fff',
                                color: !selecionada ? '#fff' : '#d32f2f',
                                border: '1.5px solid #d32f2f',
                                fontWeight: 700,
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                padding: '8px 10px 2px 10px', borderRadius: 12, cursor: 'pointer', width: 120, height: 150, minWidth: 120, minHeight: 150, maxWidth: 120, maxHeight: 150
                            }}
                            onClick={() => { setSelecionada(''); onChange(''); }}
                        >
                            <div style={{ marginBottom: 6 }}>
                                <span style={{ display: 'block', width: 100, height: 100, borderRadius: 18, background: '#eee', lineHeight: '44px', textAlign: 'center', fontWeight: 900, fontSize: 22, color: '#d32f2f' }}>+</span>
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 700 }}>Todas</span>
                        </button>
                    </div>
                    {visiveis.map(cat => (
                        <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 120, minWidth: 120, maxWidth: 180 }}>
                            <button
                                className='btn'
                                style={{
                                    background: selecionada === String(cat.id) ? '#d32f2f' : '#fff',
                                    color: selecionada === String(cat.id) ? '#fff' : '#d32f2f',
                                    border: '1.5px solid #d32f2f',
                                    fontWeight: 700,
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                    padding: '8px 10px 2px 10px', borderRadius: 12, cursor: 'pointer', width: 120, height: 150, minWidth: 120, minHeight: 150, maxWidth: 120, maxHeight: 150
                                }}
                                onClick={() => { setSelecionada(String(cat.id)); onChange(cat.id); }}
                            >
                                <div style={{ marginBottom: 6 }}>
                                    {cat.imagem ? (
                                        <img src={cat.imagem.startsWith('http') ? cat.imagem : `${apiBase}${cat.imagem}`} alt={cat.nome} style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '1.5px solid #ccc', background: '#fff' }} />
                                    ) : (
                                        <span style={{ display: 'block', width: 100, height: 100, borderRadius: 8, background: '#eee', lineHeight: '44px', textAlign: 'center', fontWeight: 900, fontSize: 22 }}>{cat.nome[0]}</span>
                                    )}
                                </div>
                                <span style={{ fontSize: 13, fontWeight: 700 }}>{cat.nome}</span>
                            </button>
                        </div>
                    ))}
                </div>
                {/* Botão next */}
                {mostrarSetas && (
                    <button onClick={() => setStart(s => Math.min(categorias.length - maxVisiveis, s + 1))} disabled={start >= categorias.length - maxVisiveis} style={{ background: 'none', border: 'none', fontSize: 28, color: '#d32f2f', cursor: start >= categorias.length - maxVisiveis ? 'default' : 'pointer', opacity: start >= categorias.length - maxVisiveis ? 0.3 : 1, width: 36, height: 150, padding: 0 }}>&gt;</button>
                )}
            </div>
        </div>
    );
}
