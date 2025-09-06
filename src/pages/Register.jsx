import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Register() {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [err, setErr] = useState('');
    const [ok, setOk] = useState(false);
    const nav = useNavigate();

    const submit = async e => {
        e.preventDefault();
        setErr('');
        setOk(false);
        try {
            const { data } = await api.post('/auth/register', { nome, email, senha });
            setOk(true);
            setTimeout(() => nav('/login'), 1500);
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
                <h2 style={{ marginBottom: 18 }}>Registrar</h2>
                {ok && <div className='card' style={{ background: '#efe', marginBottom: 12 }}>Conta criada! Redirecionando...</div>}
                {err && <div className='card' style={{ background: '#fee', marginBottom: 12 }}>{err}</div>}
                <form onSubmit={submit} style={{ width: '100%' }}>
                    <input
                        className='inp'
                        placeholder='Nome'
                        value={nome}
                        onChange={e => setNome(e.target.value)}
                        style={{ marginBottom: 12, width: '100%' }}
                    />
                    <input
                        className='inp'
                        type='email'
                        placeholder='E-mail'
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        style={{ marginBottom: 12, width: '100%' }}
                    />
                    <input
                        className='inp'
                        type='password'
                        placeholder='Senha'
                        value={senha}
                        onChange={e => setSenha(e.target.value)}
                        style={{ marginBottom: 18, width: '100%' }}
                    />
                    <button className='btn' type='submit' style={{ width: '100%' }}>Registrar</button>
                </form>
                <button
                    type='button'
                    className='btn'
                    style={{ width: '100%', marginTop: 16, background: '#a0f', color: '#fff' }}
                    onClick={() => nav('/login')}
                >
                    Já tem conta? Entrar
                </button>
            </div>
        </div>
    );
}
