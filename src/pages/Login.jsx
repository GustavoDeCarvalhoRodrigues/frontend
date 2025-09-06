
import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [err, setErr] = useState('');
    const nav = useNavigate();

    const submit = async e => {
        e.preventDefault();
        try {
            const { data } = await api.post('/auth/login', { email, senha });
            localStorage.setItem('token', data.token);
            window.location = '/admin';
        } catch (er) {
            setErr(er?.response?.data?.error || 'Erro');
        }
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.35)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
        }}>
            <div style={{
                background: '#fff',
                borderRadius: 16,
                boxShadow: '0 8px 32px #0004',
                padding: 36,
                minWidth: 340,
                maxWidth: 420,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
            }}>
                <h2 style={{ marginBottom: 18 }}>Entrar</h2>
                {err && (
                    <div className='card' style={{ background: '#fee', marginBottom: 12 }}>{err}</div>
                )}
                <form onSubmit={submit} style={{ width: '100%' }}>
                    <input
                        placeholder='E-mail'
                        className='inp'
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        style={{ marginBottom: 14, width: '100%' }}
                    />
                    <input
                        placeholder='Senha'
                        className='inp'
                        type='password'
                        value={senha}
                        onChange={e => setSenha(e.target.value)}
                        style={{ marginBottom: 18, width: '100%' }}
                    />
                    <button className='btn' type='submit' style={{ width: '100%' }}>Entrar</button>
                </form>
                <button
                    type='button'
                    className='btn'
                    style={{ width: '100%', marginTop: 16, background: '#a0f', color: '#fff' }}
                    onClick={() => nav('/register')}
                >
                    Não tem conta? Cadastre-se
                </button>
            </div>
        </div>
    );
}
