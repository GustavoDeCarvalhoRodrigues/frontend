import React, { useState } from 'react';
import api from '../api';

export default function ContatoForm({ style = {}, showTitle = true }) {
    const [form, setForm] = useState({ nome: '', email: '', mensagem: '' });
    const [enviando, setEnviando] = useState(false);
    const [enviado, setEnviado] = useState(false);
    const [erro, setErro] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        setEnviando(true);
        setErro('');
        try {
            await api.post('/contato', form);
            setEnviado(true);
            setForm({ nome: '', email: '', mensagem: '' });
        } catch {
            setErro('Erro ao enviar mensagem. Tente novamente.');
        }
        setEnviando(false);
    }

    return (
        <div style={{ maxWidth: 500, margin: '0 auto', padding: 32, background: '#fff', borderRadius: 16, boxShadow: '0 4px 24px #0001', ...style }}>
            {showTitle && <h2 style={{ fontSize: 28, color: 'var(--brand)', marginBottom: 18, textAlign: 'center', letterSpacing: 1, textShadow: '0 2px 8px #0001' }}>Contato</h2>}
            {enviado ? (
                <div style={{ color: '#27ae60', fontWeight: 600, fontSize: 18, textAlign: 'center' }}>Mensagem enviada com sucesso!</div>
            ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <input
                        type='text'
                        placeholder='Seu nome'
                        value={form.nome}
                        onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                        required
                        style={{ padding: 10, borderRadius: 8, border: '1.5px solid #a0f', fontSize: 16, background: '#f7f7f7', color: '#222' }}
                    />
                    <input
                        type='email'
                        placeholder='Seu e-mail'
                        value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        required
                        style={{ padding: 10, borderRadius: 8, border: '1.5px solid #a0f', fontSize: 16, background: '#f7f7f7', color: '#222' }}
                    />
                    <textarea
                        placeholder='Sua mensagem'
                        value={form.mensagem}
                        onChange={e => setForm(f => ({ ...f, mensagem: e.target.value }))}
                        required
                        style={{ padding: 10, borderRadius: 8, border: '1.5px solid #a0f', fontSize: 16, background: '#f7f7f7', color: '#222', minHeight: 80 }}
                    />
                    {erro && <div style={{ color: '#d32f2f', fontWeight: 600, fontSize: 15 }}>{erro}</div>}
                    <button
                        type='submit'
                        className='btn'
                        style={{ background: '#a0f', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '10px 0', border: 'none', fontSize: 17, cursor: 'pointer', marginTop: 8 }}
                        disabled={enviando}
                    >
                        {enviando ? 'Enviando...' : 'Enviar'}
                    </button>
                </form>
            )}
        </div>
    );
}
