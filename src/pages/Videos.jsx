
import React, { useEffect, useState } from 'react';
import api from '../api';
import { apiBase } from '../api';
import '../styles.css';

export default function Videos() {
    // Função para formatar valores em reais
    function formatarValor(valor) {
        return valor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    const [list, setList] = useState([]);
    const [busca, setBusca] = useState('');

    useEffect(() => {
        api.get('/videos')
            .then(r => setList(r.data))
            .catch(() => setList([]));
    }, []);

    const filtrados = list.filter(v =>
        (v.titulo || '').toLowerCase().includes(busca.toLowerCase()) ||
        (v.descricao || '').toLowerCase().includes(busca.toLowerCase())
    );

    return (
        <div className='container'>
            <h2 style={{ fontSize: 32, color: 'var(--brand)', margin: '32px 0 18px 0', textAlign: 'center', letterSpacing: 1, textShadow: '0 2px 8px #0001' }}>Vídeos</h2>
            <div className='grid' style={{ gap: 24 }}>
                {filtrados.length === 0 && (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#888', fontSize: 18 }}>Nenhum vídeo encontrado.</div>
                )}
                {filtrados.map(v => (
                    <div className='card card-hover' key={v.id} style={{ boxShadow: '0 4px 16px #0001', transition: 'box-shadow .2s' }}>
                        <h3 style={{ color: 'var(--brand)', fontSize: 22, margin: '8px 0 12px 0', textAlign: 'center', fontWeight: 700 }}>{v.titulo}</h3>
                        {/* Exibe o preço formatado, se existir */}
                        {v.preco !== undefined && (
                            <p style={{ color: '#222', fontWeight: 600, textAlign: 'center', margin: '0 0 8px 0' }}>{formatarValor(v.preco)}</p>
                        )}
                        {v.caminho && v.caminho.startsWith('http') ? (
                            <div style={{ position: 'relative', width: '100%', maxWidth: '100%', background: '#000', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <iframe
                                    src={v.caminho}
                                    title={v.titulo}
                                    style={{
                                        width: 'auto',
                                        height: 'auto',
                                        maxWidth: '100%',
                                        maxHeight: '500px',
                                        border: 0,
                                        background: '#000',
                                    }}
                                    allowFullScreen
                                ></iframe>
                            </div>
                        ) : (
                            <div style={{ position: 'relative', width: '100%', maxWidth: '100%', background: '#000', marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <video
                                    className='thumb'
                                    controls
                                    muted={false}
                                    src={`${apiBase}${v.caminho}`}
                                    style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '500px', objectFit: 'contain', background: '#000' }}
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
                                                    // Desbloqueia o contexto de áudio na interação do usuário
                                                    const unlock = () => {
                                                        if (el._audioCtx && el._audioCtx.state === 'suspended') {
                                                            el._audioCtx.resume();
                                                        }
                                                        window.removeEventListener('click', unlock);
                                                        window.removeEventListener('touchstart', unlock);
                                                    };
                                                    window.addEventListener('click', unlock);
                                                    window.addEventListener('touchstart', unlock);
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
                                ></video>
                            </div>
                        )}
                        <p style={{ color: '#444', minHeight: 40 }}>{v.descricao}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
