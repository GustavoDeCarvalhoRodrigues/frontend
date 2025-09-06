
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { apiBase } from '../api';

// Mock de lista de vídeos (substitua por props ou API se necessário)
const mockVideos = [
    // Exemplo: { id: 1, titulo: 'Churrasqueira Premium', caminho: '/uploads/videos/1.mp4', descricao: 'Churrasqueira top!', produto_id: 1 }
];


export default function VideoDetalhe({ videos: propVideos, onAddToCart }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [videos, setVideos] = useState(propVideos || []);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(null);
    // Controle de pausa/play e cor dos botões
    const videoRef = useRef(null);
    const [paused, setPaused] = useState(false);
    // Controle de volume/mute
    const [volume, setVolume] = useState(0.35);
    const [muted, setMuted] = useState(false);

    // Carrega vídeos se não vierem por props
    useEffect(() => {
        if (propVideos && propVideos.length) {
            setVideos(propVideos);
            return;
        }
        api.get('/videos')
            .then(r => setVideos(r.data))
            .catch(() => setVideos([]));
    }, [propVideos]);

    // Embaralha vídeos, mas mantém o escolhido pelo cliente como primeiro
    useEffect(() => {
        if (!videos.length) return;
        const idx = videos.findIndex(v => String(v.id) === String(id));
        if (idx === -1) {
            setCurrentIdx(0);
            setLoading(false);
            return;
        }
        // Se só tem um vídeo, nada a fazer
        if (videos.length === 1) {
            setCurrentIdx(0);
            setLoading(false);
            return;
        }
        // Separa o vídeo escolhido e embaralha o resto
        const chosen = videos[idx];
        const rest = videos.filter((_, i) => i !== idx);
        // Fisher-Yates shuffle
        for (let i = rest.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        const newList = [chosen, ...rest];
        setVideos(newList);
        setCurrentIdx(0);
        setLoading(false);
    }, [videos.length, id]);

    if (loading) return <div>Carregando...</div>;
    if (!videos.length || currentIdx < 0 || currentIdx >= videos.length) return <div style={{ color: '#c0392b', fontWeight: 600 }}>Vídeo não encontrado.</div>;
    const video = videos[currentIdx];

    // Responsivo: colunas lado a lado, empilha em telas pequenas
    return (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'row', width: '100%', maxWidth: 900, minHeight: 420, boxShadow: '0 4px 24px #0001', borderRadius: 18, background: '#fff', position: 'relative', overflow: 'hidden', flexWrap: 'wrap', alignItems: 'center' }}>
                {/* Coluna esquerda: player */}
                <div style={{ flex: '1 1 350px', minWidth: 0, width: '50%', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: 440, maxHeight: 440, minHeight: 440, padding: 0, margin: 0, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 12 }}>
                    <div style={{ width: 420, height: 420, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', borderRadius: 12 }}>
                        {/* Tarja preta superior */}
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 0, background: '#000', zIndex: 1 }} id='tarja-top'></div>
                        {video.caminho && video.caminho.startsWith('http') ? (
                            <iframe
                                src={video.caminho}
                                title={video.titulo}
                                style={{ maxWidth: '100%', maxHeight: '100%', border: 0, background: '#000', borderRadius: 0, objectFit: 'contain', display: 'block', margin: 'auto', boxSizing: 'border-box', zIndex: 2 }}
                                allowFullScreen
                            />
                        ) : (
                            <video
                                ref={el => {
                                    if (el) {
                                        videoRef.current = el;
                                        el.muted = muted;
                                        el.volume = volume;
                                    }
                                }}
                                muted={muted}
                                src={`${apiBase}${video.caminho}`}
                                style={{ maxWidth: '100%', maxHeight: '100%', background: '#000', borderRadius: 0, objectFit: 'contain', display: 'block', margin: 'auto', boxSizing: 'border-box', zIndex: 2, cursor: 'pointer', pointerEvents: 'auto' }}
                                autoPlay
                                loop
                                tabIndex={-1}
                                onContextMenu={e => e.preventDefault()}
                                onClick={() => {
                                    if (videoRef.current) {
                                        if (videoRef.current.paused) {
                                            videoRef.current.play();
                                            setPaused(false);
                                        } else {
                                            videoRef.current.pause();
                                            setPaused(true);
                                        }
                                    }
                                }}
                                onPlay={() => setPaused(false)}
                                onPause={() => setPaused(true)}
                                disablePictureInPicture
                                controlsList="nodownload nofullscreen noremoteplayback nofullscreen noautoplay disablepictureinpicture"
                            />
                        )}
                        {/* Controle de som/setas centralizado entre vídeo e texto */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 440, minWidth: 60, margin: '0 12px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'rgba(0,0,0,0.7)', borderRadius: 8, padding: 4, boxShadow: '0 0 4px #e50914', border: '1.5px solid #e50914', maxWidth: 36, position: 'relative', overflow: 'visible' }}>
                                {/* Seta para cima */}
                                {currentIdx > 0 && (
                                    <button
                                        aria-label='Vídeo anterior'
                                        onClick={() => setCurrentIdx(i => i - 1)}
                                        style={{
                                            width: 36,
                                            height: 36,
                                            background: '#e50914',
                                            border: 'none',
                                            borderRadius: 8,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            marginBottom: 2,
                                            padding: 0,
                                            color: '#fff',
                                            outline: 'none',
                                            filter: 'drop-shadow(0 1px 2px #0008)',
                                            pointerEvents: 'auto',
                                        }}
                                    >
                                        <svg width="26" height="26" viewBox="0 0 24 24" style={{ display: 'block' }} fill="none">
                                            <polyline points="6 15 12 9 18 15" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </button>
                                )}
                                <button
                                    onClick={() => {
                                        if (videoRef.current) {
                                            if (muted || volume === 0) {
                                                setMuted(false);
                                                videoRef.current.muted = false;
                                                if (videoRef.current.volume === 0) {
                                                    setVolume(0.35);
                                                    videoRef.current.volume = 0.35;
                                                }
                                            } else {
                                                setMuted(true);
                                                videoRef.current.muted = true;
                                            }
                                        }
                                    }}
                                    style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer', outline: 'none', marginBottom: 2 }}
                                    tabIndex={-1}
                                >
                                    {muted || volume === 0 ? (
                                        // Ícone de som com X
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ display: 'block' }}>
                                            <path d="M3 9v6h4l5 5V4L7 9H3z" fill="#fff" />
                                            <line x1="16" y1="8" x2="22" y2="14" stroke="#e50914" strokeWidth="2.5" strokeLinecap="round" />
                                            <line x1="22" y1="8" x2="16" y2="14" stroke="#e50914" strokeWidth="2.5" strokeLinecap="round" />
                                        </svg>
                                    ) : (
                                        // Ícone de som normal
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ display: 'block' }}>
                                            <path d="M3 9v6h4l5 5V4L7 9H3z" fill="#fff" />
                                            <path d="M16.5 12c0-1.77-1-3.29-2.5-4.03" stroke="#00bfff" strokeWidth="2" strokeLinecap="round" />
                                            <path d="M16.5 12c0 1.77-1 3.29-2.5 4.03" stroke="#00bfff" strokeWidth="2" strokeLinecap="round" />
                                        </svg>
                                    )}
                                </button>
                                <input
                                    type="range"
                                    min={0}
                                    max={1}
                                    step={0.01}
                                    value={volume}
                                    style={{
                                        writingMode: 'bt-lr',
                                        WebkitAppearance: 'slider-vertical',
                                        width: 16,
                                        height: 60,
                                        accentColor: '#e50914',
                                        borderRadius: 6,
                                        background: '#eee',
                                        boxShadow: '0 0 2px #e50914',
                                    }}
                                    onChange={e => {
                                        const v = Number(e.target.value);
                                        setVolume(v);
                                        if (videoRef.current) {
                                            videoRef.current.volume = v;
                                            if (v === 0) {
                                                setMuted(true);
                                                videoRef.current.muted = true;
                                            } else {
                                                setMuted(false);
                                                videoRef.current.muted = false;
                                            }
                                        }
                                    }}
                                />
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={Math.round(volume * 100)}
                                    onChange={e => {
                                        let val = Number(e.target.value);
                                        if (isNaN(val)) val = 0;
                                        val = Math.max(0, Math.min(100, val));
                                        setVolume(val / 100);
                                        if (videoRef.current) {
                                            videoRef.current.volume = val / 100;
                                            if (val === 0) {
                                                setMuted(true);
                                                videoRef.current.muted = true;
                                            } else {
                                                setMuted(false);
                                                videoRef.current.muted = false;
                                            }
                                        }
                                    }}
                                    style={{
                                        width: 36,
                                        marginTop: 2,
                                        textAlign: 'center',
                                        fontWeight: 700,
                                        fontSize: 15,
                                        color: '#fff',
                                        background: 'transparent',
                                        border: 'none',
                                        textShadow: '0 1px 2px #000',
                                        outline: 'none',
                                    }}
                                />
                                {/* Seta para baixo */}
                                {currentIdx < videos.length - 1 && (
                                    <button
                                        aria-label='Próximo vídeo'
                                        onClick={() => setCurrentIdx(i => i + 1)}
                                        style={{
                                            width: 36,
                                            height: 36,
                                            background: '#e50914',
                                            border: 'none',
                                            borderRadius: 8,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            marginTop: 2,
                                            padding: 0,
                                            color: '#fff',
                                            outline: 'none',
                                            filter: 'drop-shadow(0 1px 2px #0008)',
                                            pointerEvents: 'auto',
                                        }}
                                    >
                                        <svg width="26" height="26" viewBox="0 0 24 24" style={{ display: 'block' }} fill="none">
                                            <polyline points="6 9 12 15 18 9" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>                                <script src="https://sdk.mercadopago.com/js/v2"></script>
                    </div>
                </div>
                {/* Coluna direita: info e ações */}
                <div style={{ flex: '1 1 350px', minWidth: 0, width: '50%', padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18 }}>
                    <h2 style={{ fontSize: 28, marginBottom: 8, color: 'var(--brand)' }}>{video.titulo || 'Vídeo'}</h2>
                    <div style={{ fontSize: 18, color: '#222', marginBottom: 18 }}>{video.descricao || 'Sem descrição.'}</div>
                    <div style={{ display: 'flex', flexDirection: 'row', gap: 18, marginTop: 18, justifyContent: 'center' }}>
                        <button
                            className='btn'
                            style={{
                                flex: 1,
                                fontSize: 18,
                                minWidth: 0,
                                maxWidth: 180,
                                padding: '12px 0',
                                background: video.produto_id != null && video.produto_id !== '' ? '#e50914' : '#eee',
                                color: video.produto_id != null && video.produto_id !== '' ? '#fff' : '#aaa',
                                border: video.produto_id != null && video.produto_id !== '' ? '2px solid #e50914' : '2px solid #ccc',
                                fontWeight: 800,
                                boxShadow: video.produto_id != null && video.produto_id !== '' ? '0 2px 8px #b0060f44' : 'none',
                                opacity: video.produto_id != null && video.produto_id !== '' ? 1 : 0.6,
                                cursor: video.produto_id != null && video.produto_id !== '' ? 'pointer' : 'not-allowed',
                                borderRadius: 12,
                                letterSpacing: 1,
                                transition: 'all .2s',
                                outline: 'none',
                                boxSizing: 'border-box',
                                textShadow: video.produto_id != null && video.produto_id !== '' ? '0 1px 2px #b0060f99' : 'none',
                            }}
                            onClick={() => { if (video.produto_id != null && video.produto_id !== '') navigate(`/produtos/${video.produto_id}`); }}
                            disabled={video.produto_id == null || video.produto_id === ''}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 3v4" /><path d="M8 3v4" /></svg>
                                Ver produto
                            </span>
                        </button>
                        <button
                            className='btn'
                            style={{
                                flex: 1,
                                fontSize: 18,
                                minWidth: 0,
                                maxWidth: 180,
                                padding: '12px 0',
                                background: video.produto_id != null && video.produto_id !== '' ? '#e50914' : '#eee',
                                color: video.produto_id != null && video.produto_id !== '' ? '#fff' : '#aaa',
                                border: video.produto_id != null && video.produto_id !== '' ? '2px solid #e50914' : '2px solid #ccc',
                                fontWeight: 800,
                                boxShadow: video.produto_id != null && video.produto_id !== '' ? '0 2px 8px #b0060f44' : 'none',
                                opacity: video.produto_id != null && video.produto_id !== '' ? 1 : 0.6,
                                cursor: video.produto_id != null && video.produto_id !== '' ? 'pointer' : 'not-allowed',
                                borderRadius: 12,
                                letterSpacing: 1,
                                transition: 'all .2s',
                                outline: 'none',
                                boxSizing: 'border-box',
                                textShadow: video.produto_id != null && video.produto_id !== '' ? '0 1px 2px #b0060f99' : 'none',
                            }}
                            onClick={() => {
                                if (video.produto_id == null || video.produto_id === '') return;
                                if (typeof onAddToCart === 'function') {
                                    onAddToCart({ id: video.produto_id });
                                }
                            }}
                            disabled={video.produto_id == null || video.produto_id === ''}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                                Carrinho
                            </span>
                        </button>
                    </div>
                </div>
            </div>
            {/* Voltar */}
            <button
                onClick={() => navigate(-1)}
                style={{
                    marginTop: 32,
                    background: '#e50914',
                    border: '2px solid #e50914',
                    borderRadius: 12,
                    padding: '10px 32px',
                    cursor: 'pointer',
                    fontSize: 18,
                    color: '#fff',
                    fontWeight: 800,
                    letterSpacing: 1,
                    boxShadow: '0 2px 8px #b0060f44',
                    transition: 'all .2s',
                    outline: 'none',
                    textShadow: '0 1px 2px #b0060f99',
                }}
            >
                ← Voltar
            </button>
        </div>
    );
}
