import React, { useState, useEffect } from 'react';
import api from '../api';
import UploadImage from './UploadImage';

export default function SobreSection({ endpoint = '/paginas/sobre-pagina', editable = false, style = {} }) {
    const [sobre, setSobre] = useState({
        texto: '',
        imagem: '',
        textoSize: 20,
        imagemSize: 320,
        textoAlign: 'center',
        janelas: [],
        mostrarTexto: true,
        mostrarImagem: true,
    });
    const [editSobre, setEditSobre] = useState(false);
    const [sobreDraft, setSobreDraft] = useState(sobre.texto);
    const [imagemDraft, setImagemDraft] = useState(sobre.imagem);
    const [textoSizeDraft, setTextoSizeDraft] = useState(sobre.textoSize || 20);
    const [imagemSizeDraft, setImagemSizeDraft] = useState(sobre.imagemSize || 320);
    const [textoAlignDraft, setTextoAlignDraft] = useState(sobre.textoAlign || 'center');
    const [janelas, setJanelas] = useState(sobre.janelas || []);
    const [novaJanela, setNovaJanela] = useState({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#222', fontSize: 18, width: 120, height: 120 });
    const [mostrarTexto, setMostrarTexto] = useState(sobre.mostrarTexto !== false);
    const [mostrarImagem, setMostrarImagem] = useState(sobre.mostrarImagem !== false);

    useEffect(() => {
        api.get(endpoint).then(res => {
            if (res.data && res.data.conteudo) {
                try {
                    const obj = typeof res.data.conteudo === 'string' ? JSON.parse(res.data.conteudo) : res.data.conteudo;
                    setSobre(obj);
                    setSobreDraft(obj.texto || '');
                    setImagemDraft(obj.imagem || '');
                    setTextoSizeDraft(obj.textoSize || 20);
                    setImagemSizeDraft(obj.imagemSize || 320);
                    setTextoAlignDraft(obj.textoAlign || 'center');
                    setJanelas(obj.janelas || []);
                    setMostrarTexto(obj.mostrarTexto !== false);
                    setMostrarImagem(obj.mostrarImagem !== false);
                } catch (e) {
                    setSobre({ texto: res.data.conteudo, imagem: '', textoSize: 20, imagemSize: 320, textoAlign: 'center', janelas: [], mostrarTexto: true, mostrarImagem: true });
                }
            }
        }).catch(() => { });
    }, [endpoint]);

    if (editSobre && editable) {
        return (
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
                        mostrarTexto,
                        mostrarImagem,
                    };
                    setSobre(novoSobre);
                    setEditSobre(false);
                    try {
                        await api.put(endpoint, { conteudo: JSON.stringify(novoSobre) });
                    } catch {
                        alert('Erro ao salvar o Sobre no banco.');
                    }
                }}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 24, marginTop: 18, position: 'relative', ...style }}
            >
                <div style={{ flex: 1 }}>
                    <div style={{ marginBottom: 8 }}>
                        <label style={{ color: '#222', fontWeight: 600, marginRight: 12 }}>
                            <input type='checkbox' checked={mostrarTexto} onChange={e => setMostrarTexto(e.target.checked)} /> Mostrar texto
                        </label>
                        <label style={{ color: '#222', fontWeight: 600, marginLeft: 18 }}>
                            <input type='checkbox' checked={mostrarImagem} onChange={e => setMostrarImagem(e.target.checked)} /> Mostrar imagem
                        </label>
                    </div>
                    {mostrarTexto && <>
                        <label style={{ color: '#222', fontWeight: 600 }}>Texto principal:</label>
                        <textarea
                            value={sobreDraft}
                            onChange={e => setSobreDraft(e.target.value)}
                            style={{ width: '100%', minHeight: 80, fontSize: textoSizeDraft, borderRadius: 8, padding: 12, background: '#f7f7f7', color: '#222', border: '1.5px solid #a0f', marginBottom: 8, textAlign: textoAlignDraft }}
                        />
                    </>}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                        <label style={{ color: '#222' }}>Tamanho texto:</label>
                        <input type='range' min='12' max='48' value={textoSizeDraft} onChange={e => setTextoSizeDraft(Number(e.target.value))} />
                        <span style={{ color: '#222' }}>{textoSizeDraft}px</span>
                        <label style={{ color: '#222', marginLeft: 16 }}>Alinhamento:</label>
                        <select value={textoAlignDraft} onChange={e => setTextoAlignDraft(e.target.value)} style={{ borderRadius: 6, padding: 4 }}>
                            <option value='left'>Esquerda</option>
                            <option value='center'>Centro</option>
                            <option value='right'>Direita</option>
                        </select>
                    </div>
                    <div style={{ color: '#222', fontSize: 13, marginBottom: 8 }}>
                        <b>Dica:</b> Para mudar cor/estilo de palavras, use tags HTML como <code>&lt;span style="color:red;font-weight:bold"&gt;palavra&lt;/span&gt;</code>.
                    </div>
                </div>
                {mostrarImagem && <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <label style={{ color: '#222', fontWeight: 600 }}>Imagem:</label>
                    <img
                        src={imagemDraft}
                        alt="Sobre preview"
                        style={{ maxWidth: imagemSizeDraft, borderRadius: 8, border: '2px solid #a0f', marginBottom: 8 }}
                    />
                    <input
                        type='text'
                        value={imagemDraft}
                        onChange={e => setImagemDraft(e.target.value)}
                        placeholder='URL da imagem'
                        style={{ width: 220, fontSize: 14, borderRadius: 6, padding: 6, border: '1.5px solid #a0f', background: '#f7f7f7', color: '#222', marginBottom: 6 }}
                    />
                    <UploadImage
                        label='Upload imagem'
                        onUpload={url => setImagemDraft(url)}
                        style={{ marginBottom: 8 }}
                        buttonStyle={{ background: '#a0f', color: '#fff', borderRadius: 6, padding: '6px 12px', border: 'none', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}
                    />
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <label style={{ color: '#222' }}>Tamanho imagem:</label>
                        <input type='range' min='80' max='600' value={imagemSizeDraft} onChange={e => setImagemSizeDraft(Number(e.target.value))} />
                        <span style={{ color: '#222' }}>{imagemSizeDraft}px</span>
                    </div>
                </div>}
                {/* Janelas customizadas: texto e imagem */}
                <div style={{ minWidth: 220, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <label style={{ color: '#222', fontWeight: 600 }}>Janelas customizadas:</label>
                    {janelas.map((j, idx) => (
                        <div key={j.id || idx} style={{ border: '1px solid #a0f', borderRadius: 6, padding: 6, marginBottom: 4, background: '#f7f7f7', color: j.cor, position: 'relative' }}>
                            {j.tipo === 'imagem' ? (
                                <>
                                    <input type='text' placeholder='URL da imagem' value={j.url} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, url: e.target.value } : j2))} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                    <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                        <label style={{ color: '#222', fontSize: 12 }}>Largura:</label>
                                        <input type='number' min='10' value={j.width} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, width: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                        <label style={{ color: '#222', fontSize: 12 }}>Altura:</label>
                                        <input type='number' min='10' value={j.height} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, height: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                        <label style={{ color: '#222', fontSize: 12 }}>X:</label>
                                        <input type='number' value={j.x} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, x: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                        <label style={{ color: '#222', fontSize: 12 }}>Y:</label>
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
                                        <label style={{ color: '#222', fontSize: 12 }}>Cor:</label>
                                        <input type='color' value={j.cor} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, cor: e.target.value } : j2))} />
                                        <label style={{ color: '#222', fontSize: 12 }}>Tamanho:</label>
                                        <input type='number' min='10' value={j.fontSize} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, fontSize: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                        <label style={{ color: '#222', fontSize: 12 }}>X:</label>
                                        <input type='number' value={j.x} onChange={e => setJanelas(janelas.map((j2, i) => i === idx ? { ...j2, x: Number(e.target.value) } : j2))} style={{ width: 50 }} />
                                        <label style={{ color: '#222', fontSize: 12 }}>Y:</label>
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
                                    <label style={{ color: '#222', fontSize: 12 }}>Largura:</label>
                                    <input type='number' min='10' value={novaJanela.width} onChange={e => setNovaJanela({ ...novaJanela, width: Number(e.target.value) })} style={{ width: 50 }} />
                                    <label style={{ color: '#222', fontSize: 12 }}>Altura:</label>
                                    <input type='number' min='10' value={novaJanela.height} onChange={e => setNovaJanela({ ...novaJanela, height: Number(e.target.value) })} style={{ width: 50 }} />
                                    <label style={{ color: '#222', fontSize: 12 }}>X:</label>
                                    <input type='number' value={novaJanela.x} onChange={e => setNovaJanela({ ...novaJanela, x: Number(e.target.value) })} style={{ width: 50 }} />
                                    <label style={{ color: '#222', fontSize: 12 }}>Y:</label>
                                    <input type='number' value={novaJanela.y} onChange={e => setNovaJanela({ ...novaJanela, y: Number(e.target.value) })} style={{ width: 50 }} />
                                    <button type='button' style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => {
                                        if (novaJanela.url.trim()) {
                                            setJanelas([...janelas, { ...novaJanela, id: Date.now() }]);
                                            setNovaJanela({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#222', fontSize: 18, width: 120, height: 120 });
                                        }
                                    }}>Adicionar</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <input type='text' placeholder='Novo texto' value={novaJanela.texto} onChange={e => setNovaJanela({ ...novaJanela, texto: e.target.value })} style={{ width: '100%', marginBottom: 4, borderRadius: 4, border: '1px solid #888', padding: 4 }} />
                                <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginBottom: 4 }}>
                                    <label style={{ color: '#222', fontSize: 12 }}>Cor:</label>
                                    <input type='color' value={novaJanela.cor} onChange={e => setNovaJanela({ ...novaJanela, cor: e.target.value })} />
                                    <label style={{ color: '#222', fontSize: 12 }}>Tamanho:</label>
                                    <input type='number' min='10' value={novaJanela.fontSize} onChange={e => setNovaJanela({ ...novaJanela, fontSize: Number(e.target.value) })} style={{ width: 50 }} />
                                    <label style={{ color: '#222', fontSize: 12 }}>X:</label>
                                    <input type='number' value={novaJanela.x} onChange={e => setNovaJanela({ ...novaJanela, x: Number(e.target.value) })} style={{ width: 50 }} />
                                    <label style={{ color: '#222', fontSize: 12 }}>Y:</label>
                                    <input type='number' value={novaJanela.y} onChange={e => setNovaJanela({ ...novaJanela, y: Number(e.target.value) })} style={{ width: 50 }} />
                                    <button type='button' style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', fontSize: 12, cursor: 'pointer' }} onClick={() => {
                                        if (novaJanela.texto.trim()) {
                                            setJanelas([...janelas, { ...novaJanela, id: Date.now() }]);
                                            setNovaJanela({ tipo: 'texto', texto: '', url: '', x: 0, y: 0, cor: '#222', fontSize: 18, width: 120, height: 120 });
                                        }
                                    }}>Adicionar</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 24, justifyContent: 'flex-end' }}>
                    <button
                        type="submit"
                        style={{ background: '#27ae60', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '8px 24px', border: 'none', fontSize: 16, cursor: 'pointer' }}
                    >Salvar</button>
                    <button
                        type="button"
                        style={{ background: '#d32f2f', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '8px 24px', border: 'none', fontSize: 16, cursor: 'pointer' }}
                        onClick={() => setEditSobre(false)}
                    >Cancelar</button>
                </div>
            </form>
        );
    }

    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: 32, background: '#fff', borderRadius: 16, boxShadow: '0 4px 24px #0001', marginTop: 32, ...style }}>
            <h2 style={{ fontSize: 32, color: 'var(--brand)', marginBottom: 18, textAlign: 'center', letterSpacing: 1, textShadow: '0 2px 8px #0001' }}>Sobre</h2>
            <div
                className="sobre-flex"
                style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 18, position: 'relative', justifyContent: 'center', flexDirection: 'row' }}
            >
                {/* Imagem em cima no mobile, ao lado no desktop */}
                {sobre.mostrarImagem !== false && (
                    <img
                        src={sobre.imagem}
                        alt="Sobre"
                        style={{ maxWidth: sobre.imagemSize, borderRadius: 8, border: '2px solid #a0f', width: '100%', maxHeight: 400, objectFit: 'contain' }}
                        className="sobre-img"
                    />
                )}
                <div style={{ flex: 1, position: 'relative' }}>
                    {sobre.mostrarTexto !== false && (
                        <div
                            style={{
                                color: '#222',
                                whiteSpace: 'pre-line',
                                fontSize: sobre.textoSize,
                                textAlign: sobre.textoAlign,
                                minHeight: 40,
                                position: 'relative',
                            }}
                            dangerouslySetInnerHTML={{ __html: sobre.texto }}
                        />
                    )}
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
                                    background: '#fff',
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
                                    background: 'rgba(0,0,0,0.05)',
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
                {editable && (
                    <button className='btn sobre-editar-btn' style={{ background: '#a0f', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '7px 18px', border: 'none', fontSize: 15, cursor: 'pointer', marginLeft: 24, height: 48 }} onClick={() => {
                        setEditSobre(true);
                        setSobreDraft(sobre.texto);
                        setImagemDraft(sobre.imagem);
                        setTextoSizeDraft(sobre.textoSize || 20);
                        setImagemSizeDraft(sobre.imagemSize || 320);
                        setTextoAlignDraft(sobre.textoAlign || 'center');
                        setJanelas(sobre.janelas || []);
                        setMostrarTexto(sobre.mostrarTexto !== false);
                        setMostrarImagem(sobre.mostrarImagem !== false);
                    }}>Editar</button>
                )}
            </div>

        </div>
    );
}
