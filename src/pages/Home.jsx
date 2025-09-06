// Função para formatar valores em reais
function formatarValor(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { apiBase } from '../api';
import Carousel from '../components/Carousel';

export default function Home({ addToCart }) {
    const audioRef = React.useRef(null);
    const navigate = useNavigate();
    // Sobre (editável)
    const [sobre, setSobre] = React.useState({
        texto: 'Surpreenda seu pai com uma parrilla personalizada com o nome dele! Fábrica própria, envio para todo o Brasil, loja 100% confiável.',
        imagem: 'https://www.churrasqueirasnogueira.com.br/arquivos/2023/08/parrilla-personalizada-dia-dos-pais.jpg',
        textoSize: 20,
        imagemSize: 320,
        textoAlign: 'left',
        janelas: [], // {id, tipo: 'texto'|'imagem', texto, x, y, cor, fontSize, url, width, height}
    });
    const [editSobre, setEditSobre] = React.useState(false);
    const [sobreDraft, setSobreDraft] = React.useState(sobre.texto);
    const [imagemDraft, setImagemDraft] = React.useState(sobre.imagem);
    const [textoSizeDraft, setTextoSizeDraft] = React.useState(sobre.textoSize || 20);
    const [imagemSizeDraft, setImagemSizeDraft] = React.useState(sobre.imagemSize || 320);
    const [textoAlignDraft, setTextoAlignDraft] = React.useState(sobre.textoAlign || 'left');
    const [janelas, setJanelas] = React.useState(sobre.janelas || []);
    const [novaJanela, setNovaJanela] = React.useState({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#fff', fontSize: 18, width: 120, height: 120 });

    // Produtos do banco
    const [produtos, setProdutos] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    // Vídeos do banco
    const [videos, setVideos] = React.useState([]);
    const [loadingVideos, setLoadingVideos] = React.useState(true);
    const [errorVideos, setErrorVideos] = React.useState(null);

    React.useEffect(() => {
        // Carregar dados do sobre do backend
        api.get('/paginas/sobre')
            .then(res => {
                if (res.data && res.data.conteudo) {
                    try {
                        const obj = typeof res.data.conteudo === 'string' ? JSON.parse(res.data.conteudo) : res.data.conteudo;
                        setSobre(obj);
                        setSobreDraft(obj.texto || '');
                        setImagemDraft(obj.imagem || '');
                        setTextoSizeDraft(obj.textoSize || 20);
                        setImagemSizeDraft(obj.imagemSize || 320);
                        setTextoAlignDraft(obj.textoAlign || 'left');
                        setJanelas(obj.janelas || []);
                    } catch (e) {
                        // fallback para texto simples
                        setSobre({ texto: res.data.conteudo, imagem: '', textoSize: 20, imagemSize: 320, textoAlign: 'left', janelas: [] });
                    }
                }
            })
            .catch(() => { });

        setLoading(true);
        api.get('/products')
            .then(res => {
                setProdutos(res.data);
                setError(null);
            })
            .catch(err => {
                setError('Erro ao carregar produtos');
            })
            .finally(() => setLoading(false));

        setLoadingVideos(true);
        api.get('/videos')
            .then(res => {
                setVideos(res.data);
                setErrorVideos(null);
            })
            .catch(err => {
                setErrorVideos('Erro ao carregar vídeos');
            })
            .finally(() => setLoadingVideos(false));
    }, []);

    const favoritos = [];
    const toggleFavorito = () => { };
    // addToCart agora vem por props
    // ...existing code...

    // Responsive: determine cards per view
    const [cardsPerView, setCardsPerView] = React.useState(4);
    React.useEffect(() => {
        function handleResize() {
            if (window.innerWidth <= 600) setCardsPerView(1);
            else if (window.innerWidth <= 900) setCardsPerView(2);
            else if (window.innerWidth <= 1200) setCardsPerView(3);
            else setCardsPerView(4);
        }
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    function agruparEmGrupos(arr, n) {
        const res = [];
        for (let i = 0; i < arr.length; i += n) {
            res.push(arr.slice(i, i + n));
        }
        return res;
    }

    // Filtra produtos esgotados
    const produtosDisponiveis = produtos.filter(p => Number(p.estoque) > 0);

    // Estado para compra rápida (modal)
    const [compraRapidaOpen, setCompraRapidaOpen] = React.useState(false);
    const [compraRapidaProduto, setCompraRapidaProduto] = React.useState(null);
    const [compraRapidaQtd, setCompraRapidaQtd] = React.useState(1);

    function handleComprar(produto) {
        setCompraRapidaProduto(produto);
        setCompraRapidaQtd(1);
        setCompraRapidaOpen(true);
    }

    function handleFinalizarCompraRapida() {
        // Simples: redireciona para checkout com produto e quantidade
        // Pode ser melhorado para abrir o CartDrawer em modo "compra direta"
        // Aqui, só um alerta para simular
        setCompraRapidaOpen(false);
        navigate('/checkout', { state: { produtos: [{ ...compraRapidaProduto, quantidade: compraRapidaQtd }] } });
    }

    return (
        <>
            {/* Modal de compra rápida */}
            {compraRapidaOpen && compraRapidaProduto && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.25)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 4px 32px #0003', minWidth: 320, maxWidth: 420, width: '90vw', padding: 28, position: 'relative' }}>
                        <button onClick={() => setCompraRapidaOpen(false)} style={{ position: 'absolute', top: 10, right: 14, background: 'none', border: 'none', fontSize: 26, color: '#c0392b', cursor: 'pointer', fontWeight: 700 }}>&times;</button>
                        <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>{compraRapidaProduto.nome}</div>
                        <div style={{ color: '#888', fontSize: 15, marginBottom: 8 }}>{compraRapidaProduto.descricao}</div>
                        <div style={{ fontWeight: 700, color: '#c0392b', fontSize: 22, marginBottom: 18 }}>{formatarValor(compraRapidaProduto.preco)}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                            <button style={{ background: '#eee', border: 'none', borderRadius: 4, fontSize: 18, width: 28, height: 28, cursor: 'pointer', color: '#c0392b', fontWeight: 700 }} onClick={() => setCompraRapidaQtd(q => Math.max(1, q - 1))} disabled={compraRapidaQtd <= 1}>-</button>
                            <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 600 }}>{compraRapidaQtd}</span>
                            <button style={{ background: '#eee', border: 'none', borderRadius: 4, fontSize: 18, width: 28, height: 28, cursor: 'pointer', color: '#27ae60', fontWeight: 700 }} onClick={() => setCompraRapidaQtd(q => q + 1)}>+</button>
                        </div>
                        <button className='btn' style={{ background: '#27ae60', color: '#fff', fontWeight: 700, fontSize: 16, padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', width: '100%' }} onClick={handleFinalizarCompraRapida}>Comprar agora</button>
                    </div>
                </div>
            )}
            <div
                style={{
                    maxWidth: 1400,
                    margin: '0 auto',
                    padding: '24px 16px 0 16px',
                    minHeight: '100vh',
                    background: '#111',
                }}
            >
                {/* Som ao favoritar */}
                <audio
                    ref={audioRef}
                    src="https://cdn.pixabay.com/audio/2022/07/26/audio_124bfae7c7.mp3"
                    preload="auto"
                />
                {/* Sobre */}
                <section
                    style={{
                        marginBottom: 32,
                        maxWidth: 1100,
                        marginLeft: 'auto',
                        marginRight: 'auto',
                        background: '#181818',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px #0008',
                        padding: 24,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
                        <h2 style={{ color: '#d32f2f', margin: 0 }}>Sobre</h2>
                        <button
                            className='btn'
                            style={{ background: '#d32f2f', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '7px 18px', border: 'none', fontSize: 15, cursor: 'pointer' }}
                            onClick={() => {
                                setEditSobre(true);
                                setSobreDraft(sobre.texto);
                                setImagemDraft(sobre.imagem);
                            }}
                        >Editar</button>
                    </div>
                    {editSobre ? (
                        <form
                            onSubmit={async e => {
                                e.preventDefault();
                                const novoSobre = {
                                    texto: sobreDraft,
                                    imagem: imagemDraft,
                                    textoSize: textoSizeDraft,
                                    imagemSize: imagemSizeDraft,
                                    textoAlign: textoAlignDraft,
                                    janelas: janelas,
                                };
                                setSobre(novoSobre);
                                setEditSobre(false);
                                // Salvar no backend
                                try {
                                    await api.put('/paginas/sobre', { conteudo: JSON.stringify(novoSobre) });
                                } catch (err) {
                                    alert('Erro ao salvar o Sobre no banco.');
                                }
                            }}
                            style={{ display: 'flex', alignItems: 'flex-start', gap: 24, marginTop: 18, position: 'relative' }}
                        >
                            <div style={{ flex: 1 }}>
                                <label style={{ color: '#fff', fontWeight: 600 }}>Texto principal:</label>
                                <textarea
                                    value={sobreDraft}
                                    onChange={e => setSobreDraft(e.target.value)}
                                    style={{ width: '100%', minHeight: 80, fontSize: textoSizeDraft, borderRadius: 8, padding: 12, background: '#222', color: '#fff', border: '1.5px solid #d32f2f', marginBottom: 8, textAlign: textoAlignDraft }}
                                />
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                                    <label style={{ color: '#fff' }}>Tamanho texto:</label>
                                    <input type='range' min='12' max='48' value={textoSizeDraft} onChange={e => setTextoSizeDraft(Number(e.target.value))} />
                                    <span style={{ color: '#fff' }}>{textoSizeDraft}px</span>
                                    <label style={{ color: '#fff', marginLeft: 16 }}>Alinhamento:</label>
                                    <select value={textoAlignDraft} onChange={e => setTextoAlignDraft(e.target.value)} style={{ borderRadius: 6, padding: 4 }}>
                                        <option value='left'>Esquerda</option>
                                        <option value='center'>Centro</option>
                                        <option value='right'>Direita</option>
                                    </select>
                                </div>
                                <div style={{ color: '#fff', fontSize: 13, marginBottom: 8 }}>
                                    <b>Dica:</b> Para mudar cor/estilo de palavras, use tags HTML como <code>&lt;span style="color:red;font-weight:bold"&gt;palavra&lt;/span&gt;</code>.
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                                <label style={{ color: '#fff', fontWeight: 600 }}>Imagem:</label>
                                <img
                                    src={imagemDraft}
                                    alt="Sobre preview"
                                    style={{ maxWidth: imagemSizeDraft, borderRadius: 8, border: '2px solid #d32f2f', marginBottom: 8 }}
                                />
                                <input
                                    type='text'
                                    value={imagemDraft}
                                    onChange={e => setImagemDraft(e.target.value)}
                                    placeholder='URL da imagem'
                                    style={{ width: 220, fontSize: 14, borderRadius: 6, padding: 6, border: '1.5px solid #d32f2f', background: '#222', color: '#fff', marginBottom: 6 }}
                                />
                                <input
                                    type='file'
                                    accept='image/*'
                                    style={{ color: '#fff', marginBottom: 6 }}
                                    onChange={e => {
                                        const file = e.target.files && e.target.files[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onload = ev => {
                                                setImagemDraft(ev.target.result);
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                                <span style={{ color: '#aaa', fontSize: 12, marginBottom: 4 }}>Escolha uma imagem do computador ou insira uma URL acima.</span>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    <label style={{ color: '#fff' }}>Tamanho imagem:</label>
                                    <input type='range' min='80' max='600' value={imagemSizeDraft} onChange={e => setImagemSizeDraft(Number(e.target.value))} />
                                    <span style={{ color: '#fff' }}>{imagemSizeDraft}px</span>
                                </div>
                            </div>
                            {/* Janelas customizadas: texto e imagem */}
                            <div style={{ minWidth: 220, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <label style={{ color: '#fff', fontWeight: 600 }}>Janelas customizadas:</label>
                                {janelas.map((j, idx) => (
                                    <div key={j.id || idx} style={{ border: '1px solid #a0f', borderRadius: 6, padding: 6, marginBottom: 4, background: '#222', color: j.cor, position: 'relative' }}>
                                        {j.tipo === 'imagem' ? (
                                            <>
                                                <input type='text' placeholder='URL da imagem' value={j.url} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, url: e.target.value } : j2))} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                                <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                                    <label style={{ color: '#fff', fontSize: 12 }}>Largura:</label>
                                                    <input type='number' min='10' value={j.width} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, width: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                    <label style={{ color: '#fff', fontSize: 12 }}>Altura:</label>
                                                    <input type='number' min='10' value={j.height} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, height: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                    <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                                    <input type='number' value={j.x} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, x: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                    <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                                    <input type='number' value={j.y} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, y: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                    <button type='button' style={{ background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setJanelas(janelas.filter((_, i) => i !== idx))}>Remover</button>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <textarea
                                                    value={j.texto}
                                                    onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, texto: e.target.value } : j2))}
                                                    style={{ width: '100%', minHeight: 32, fontSize: j.fontSize, color: j.cor, background: 'transparent', border: 'none', resize: 'vertical' }}
                                                />
                                                <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 2 }}>
                                                    <label style={{ color: '#fff', fontSize: 12 }}>Cor:</label>
                                                    <input type='color' value={j.cor} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, cor: e.target.value } : j2))} />
                                                    <label style={{ color: '#fff', fontSize: 12 }}>Tamanho:</label>
                                                    <input type='number' min='10' value={j.fontSize} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, fontSize: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                    <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                                    <input type='number' value={j.x} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, x: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                    <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                                    <input type='number' value={j.y} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, y: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                                    <button type='button' style={{ background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setJanelas(janelas.filter((_, i) => i !== idx))}>Remover</button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                                <div style={{ border: '1px dashed #888', borderRadius: 6, padding: 6, marginTop: 6 }}>
                                    <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                                        <button type='button' style={{ background: novaJanela.tipo === 'texto' ? '#27ae60' : '#888', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setNovaJanela({ ...novaJanela, tipo: 'texto' })}>Texto</button>
                                        <button type='button' style={{ background: novaJanela.tipo === 'imagem' ? '#27ae60' : '#888', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => setNovaJanela({ ...novaJanela, tipo: 'imagem' })}>Imagem</button>
                                    </div>
                                    {novaJanela.tipo === 'imagem' ? (
                                        <>
                                            <input type='text' placeholder='URL da imagem' value={novaJanela.url} onChange={e => setNovaJanela({ ...novaJanela, url: e.target.value })} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                                <label style={{ color: '#fff', fontSize: 12 }}>Largura:</label>
                                                <input type='number' min='10' value={novaJanela.width} onChange={e => setNovaJanela({ ...novaJanela, width: Number(e.target.value) })} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Altura:</label>
                                                <input type='number' min='10' value={novaJanela.height} onChange={e => setNovaJanela({ ...novaJanela, height: Number(e.target.value) })} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                                <input type='number' value={novaJanela.x} onChange={e => setNovaJanela({ ...novaJanela, x: Number(e.target.value) })} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                                <input type='number' value={novaJanela.y} onChange={e => setNovaJanela({ ...novaJanela, y: Number(e.target.value) })} style={{ width: 50 }} />
                                                <button type='button' style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => {
                                                    if (novaJanela.url.trim()) {
                                                        setJanelas([...janelas, { ...novaJanela, id: Date.now() }]);
                                                        setNovaJanela({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#fff', fontSize: 18, width: 120, height: 120 });
                                                    }
                                                }}>Adicionar</button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <input type='text' placeholder='Novo texto' value={novaJanela.texto} onChange={e => setNovaJanela({ ...novaJanela, texto: e.target.value })} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                                <label style={{ color: '#fff', fontSize: 12 }}>Cor:</label>
                                                <input type='color' value={novaJanela.cor} onChange={e => setNovaJanela({ ...novaJanela, cor: e.target.value })} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Tamanho:</label>
                                                <input type='number' min='10' value={novaJanela.fontSize} onChange={e => setNovaJanela({ ...novaJanela, fontSize: Number(e.target.value) })} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>X:</label>
                                                <input type='number' value={novaJanela.x} onChange={e => setNovaJanela({ ...novaJanela, x: Number(e.target.value) })} style={{ width: 50 }} />
                                                <label style={{ color: '#fff', fontSize: 12 }}>Y:</label>
                                                <input type='number' value={novaJanela.y} onChange={e => setNovaJanela({ ...novaJanela, y: Number(e.target.value) })} style={{ width: 50 }} />
                                                <button type='button' style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => {
                                                    if (novaJanela.texto.trim()) {
                                                        setJanelas([...janelas, { ...novaJanela, id: Date.now() }]);
                                                        setNovaJanela({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#fff', fontSize: 18, width: 120, height: 120 });
                                                    }
                                                }}>Adicionar</button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <button type='submit' className='btn' style={{ background: '#27ae60', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '7px 18px', border: 'none', fontSize: 15, cursor: 'pointer' }}>Salvar</button>
                                <button type='button' className='btn' style={{ background: '#888', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '7px 18px', border: 'none', fontSize: 15, cursor: 'pointer' }} onClick={() => setEditSobre(false)}>Cancelar</button>
                            </div>
                        </form>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, marginTop: 18, position: 'relative' }}>
                            <div style={{ width: '100%', position: 'relative' }}>
                                <div
                                    style={{
                                        color: '#fff',
                                        whiteSpace: 'pre-line',
                                        fontSize: sobre.textoSize,
                                        textAlign: sobre.textoAlign,
                                        minHeight: 40,
                                        position: 'relative',
                                    }}
                                    dangerouslySetInnerHTML={{ __html: sobre.texto }}
                                />
                                {/* Renderizar janelas de texto e imagem posicionáveis */}
                                {sobre.janelas && sobre.janelas.map((j, idx) => (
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
                            </div>
                            {sobre.imagem && (
                                <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: 12 }}>
                                    <img
                                        src={sobre.imagem}
                                        alt="Sobre"
                                        style={{
                                            maxWidth: '100%',
                                            width: sobre.imagemSize || 320,
                                            maxHeight: 400,
                                            objectFit: 'contain',
                                            borderRadius: 8,
                                            border: '2px solid #d32f2f',
                                            background: '#111',
                                            boxShadow: '0 2px 8px #0008'
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </section>

                {/* Produtos */}
                <section
                    style={{
                        marginBottom: 32,
                        maxWidth: 1100,
                        marginLeft: 'auto',
                        marginRight: 'auto',
                        background: '#181818',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px #0008',
                        padding: 24,
                    }}
                >
                    <h2 style={{ color: '#d32f2f' }}>Produtos</h2>
                    {loading ? (
                        <div style={{ color: '#fff', fontWeight: 600, fontSize: 18 }}>Carregando produtos...</div>
                    ) : error ? (
                        <div style={{ color: '#d32f2f', fontWeight: 600, fontSize: 18 }}>{error}</div>
                    ) : produtosDisponiveis.length === 0 ? (
                        <div style={{ color: '#fff', fontWeight: 600, fontSize: 18 }}>Nenhum produto disponível.</div>
                    ) : (
                        <Carousel
                            items={produtosDisponiveis}
                            cardsPerView={cardsPerView}
                            renderItem={p => (
                                <div key={p.id} style={{
                                    width: 270,
                                    background: '#fff',
                                    borderRadius: 12,
                                    boxShadow: '0 2px 8px #0002',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    border: '1.5px solid #eee',
                                    position: 'relative',
                                    transition: 'box-shadow .2s',
                                }}>
                                    <div style={{ width: '100%', height: 180, background: '#f7f7f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <img src={`${apiBase}${p.imagens?.[0]?.caminho || ''}`} alt={p.nome} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                    </div>
                                    <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                        <div style={{ fontWeight: 700, fontSize: 17, color: '#222', marginBottom: 6 }}>{p.nome}</div>
                                        <div style={{
                                            color: '#888',
                                            fontSize: 14,
                                            marginBottom: 8,
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            maxHeight: '60px',
                                        }}>{p.descricao}</div>
                                        <div style={{ fontWeight: 700, color: '#d32f2f', fontSize: 18, marginBottom: 8 }}>{formatarValor(p.preco)}</div>
                                        <div style={{ display: 'flex', gap: 8 }}>
                                            <button className="btn" style={{ flex: 1, background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 0', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} onClick={() => navigate(`/produtos/${p.id}`)}>Ver detalhes</button>
                                            <button className="btn" style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 12px', fontWeight: 600, fontSize: 15, cursor: 'pointer', transition: 'background 0.2s' }} onClick={() => handleComprar(p)}>
                                                Comprar
                                            </button>
                                            <button className="btn" style={{ background: '#f39c12', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 12px', fontWeight: 600, fontSize: 15, cursor: 'pointer', transition: 'background 0.2s' }} onClick={() => {
                                                const t = localStorage.getItem('token');
                                                if (!t) {
                                                    alert('Você precisa estar logado para adicionar ao carrinho!');
                                                    navigate('/login');
                                                    return;
                                                }
                                                addToCart({ ...p, quantidade: 1 });
                                            }}>
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                                            </button>
                                        </div>
                                    </div>
                                    <span style={{ position: 'absolute', top: 12, left: 12, background: '#d32f2f', color: '#fff', fontWeight: 700, fontSize: 12, borderRadius: 4, padding: '2px 8px' }}>Destaque</span>
                                </div>
                            )}
                        />
                    )}
                </section>

                {/* Vídeos */}
                <section
                    style={{
                        marginBottom: 32,
                        maxWidth: 1100,
                        marginLeft: 'auto',
                        marginRight: 'auto',
                        background: '#181818',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px #0008',
                        padding: 24,
                    }}
                >
                    <h2 style={{ color: '#d32f2f' }}>Vídeos</h2>
                    {loadingVideos ? (
                        <div style={{ color: '#fff', fontWeight: 600, fontSize: 18 }}>Carregando vídeos...</div>
                    ) : errorVideos ? (
                        <div style={{ color: '#d32f2f', fontWeight: 600, fontSize: 18 }}>{errorVideos}</div>
                    ) : videos.length === 0 ? (
                        <div style={{ color: '#fff', fontWeight: 600, fontSize: 18 }}>Nenhum vídeo encontrado.</div>
                    ) : (
                        <Carousel
                            items={videos}
                            cardsPerView={Math.max(1, Math.min(cardsPerView, 3))}
                            renderItem={v => (
                                <div
                                    key={v.id}
                                    style={{
                                        width: 270,
                                        background: '#fff',
                                        borderRadius: 12,
                                        boxShadow: '0 2px 8px #0002',
                                        overflow: 'hidden',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        border: '1.5px solid #eee',
                                        position: 'relative',
                                        transition: 'box-shadow .2s',
                                        cursor: 'pointer',
                                    }}
                                    onClick={() => navigate(`/videos/${v.id}`)}
                                >
                                    <div style={{ width: '100%', height: 180, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <video
                                            src={`${apiBase}${v.caminho}`}
                                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', background: '#000', pointerEvents: 'none', filter: 'grayscale(0.2) brightness(0.7)' }}
                                            muted
                                            playsInline
                                            autoPlay
                                            loop
                                            tabIndex={-1}
                                            onContextMenu={e => e.preventDefault()}
                                            ref={el => {
                                                if (el && !el._normalized) {
                                                    try {
                                                        const AudioContext = window.AudioContext || window.webkitAudioContext;
                                                        if (!AudioContext) return;
                                                        if (!el._audioCtx) {
                                                            el._audioCtx = new AudioContext();
                                                            el._source = el._audioCtx.createMediaElementSource(el);
                                                            el._compressor = el._audioCtx.createDynamicsCompressor();
                                                            el._compressor.threshold.setValueAtTime(-30, el._audioCtx.currentTime);
                                                            el._compressor.knee.setValueAtTime(20, el._audioCtx.currentTime);
                                                            el._compressor.ratio.setValueAtTime(12, el._audioCtx.currentTime);
                                                            el._compressor.attack.setValueAtTime(0.003, el._audioCtx.currentTime);
                                                            el._compressor.release.setValueAtTime(0.25, el._audioCtx.currentTime);
                                                            el._gain = el._audioCtx.createGain();
                                                            el._gain.gain.value = 0.5;
                                                            el._source.connect(el._compressor);
                                                            el._compressor.connect(el._gain);
                                                            el._gain.connect(el._audioCtx.destination);
                                                            el._normalized = true;
                                                            // Real-time normalization loop
                                                            const analyser = el._audioCtx.createAnalyser();
                                                            el._compressor.connect(analyser);
                                                            analyser.fftSize = 2048;
                                                            const dataArray = new Uint8Array(analyser.fftSize);
                                                            function normalize() {
                                                                if (!el._normalized) return;
                                                                analyser.getByteTimeDomainData(dataArray);
                                                                let sum = 0;
                                                                for (let i = 0; i < dataArray.length; i++) {
                                                                    const val = (dataArray[i] - 128) / 128;
                                                                    sum += val * val;
                                                                }
                                                                const rms = Math.sqrt(sum / dataArray.length);
                                                                const target = 0.12;
                                                                if (el._gain) {
                                                                    const current = el._gain.gain.value;
                                                                    let next = current;
                                                                    if (rms > 0.01) {
                                                                        next = current * (target / rms);
                                                                        next = Math.max(0.15, Math.min(1.2, next));
                                                                    }
                                                                    el._gain.gain.setValueAtTime(next, el._audioCtx.currentTime + 0.1);
                                                                }
                                                                if (!el.paused && !el.ended) {
                                                                    requestAnimationFrame(normalize);
                                                                }
                                                            }
                                                            el.addEventListener('play', normalize);
                                                            el.addEventListener('pause', () => { });
                                                            if (!el.paused) normalize();
                                                        }
                                                    } catch (e) { }
                                                }
                                            }}
                                        />
                                    </div>
                                    <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <div style={{ fontWeight: 700, fontSize: 17, color: '#222', marginBottom: 6 }}>{v.titulo}</div>
                                    </div>
                                </div>
                            )}
                        />
                    )}
                </section>
            </div>
        </>
    );
}
