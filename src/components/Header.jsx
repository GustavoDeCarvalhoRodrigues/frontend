import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Logo from '../Logo.jpg';

export default function Header({
  search, setSearch, handleGlobalSearch, user, isAdmin, cartItems, setCartOpen
}) {
  const navigate = useNavigate();
  return (
    <header className='header' style={{
      width: '100vw',
      left: 0,
      top: 0,
      background: '#000',
      color: '#fff',
      borderBottom: '2px solid #a0f',
      boxShadow: '0 2px 8px #c0392b22',
      padding: 0,
      margin: 0,
      position: 'relative',
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      {/* Linha 1: logo, pesquisa, botões usuário */}
      <div style={{
        width: '100%',
        maxWidth: 1200,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 70,
        gap: 24,
        flexWrap: 'wrap',
        boxSizing: 'border-box',
        padding: '10px 32px 0 32px',
      }}>
        {/* Logo */}
        <Link to='/' style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={Logo} alt='Logo' style={{ height: 54, width: 'auto', borderRadius: 8, boxShadow: '0 2px 8px #0006', background: '#fff' }} />
        </Link>
        {/* Barra de pesquisa centralizada */}
        <form onSubmit={handleGlobalSearch} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'center', maxWidth: 400 }}>
          <input
            className='inp'
            type='text'
            placeholder='Buscar produtos ou vídeos...'
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', fontSize: 16, padding: '6px 12px', borderRadius: 8, border: '1.5px solid #fff', background: '#fff', color: '#222', boxShadow: '0 2px 8px #c0392b11' }}
          />
          <button type='submit' className='btn' style={{ background: 'linear-gradient(90deg,#d32f2f,#a0f)', color: '#fff', fontWeight: 700, borderRadius: 8, padding: '7px 18px', border: 'none', fontSize: 16, cursor: 'pointer', letterSpacing: 1 }}>Buscar</button>
        </form>
        {/* Botões à direita */}
        <div className='header-actions desktop-header-actions' style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {user ? (
            <>
              <Link to='/favoritos' title='Favoritos' style={{ display: 'inline-flex', alignItems: 'center', color: '#fff', fontSize: 22, marginRight: 2 }}>
                {/* ícone de favoritos */}
                <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M20.8 4.6c-1.5-1.4-3.9-1.3-5.3.2l-.5.5-.5-.5c-1.4-1.5-3.8-1.6-5.3-.2-1.6 1.5-1.7 4.1-.1 5.7l5.4 5.6 5.4-5.6c1.6-1.6 1.5-4.2-.1-5.7z'></path></svg>
              </Link>
              <span title='Carrinho' style={{ display: 'inline-flex', alignItems: 'center', color: '#fff', fontSize: 22, marginRight: 2, cursor: 'pointer', position: 'relative' }} onClick={() => setCartOpen(true)}>
                {/* ícone de carrinho */}
                <svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><circle cx='9' cy='21' r='1'></circle><circle cx='20' cy='21' r='1'></circle><path d='M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6'></path></svg>
                {cartItems.length > 0 && (
                  <span style={{ position: 'absolute', top: -4, right: -8, background: '#c0392b', color: '#fff', borderRadius: '50%', fontSize: 12, width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{cartItems.length}</span>
                )}
              </span>
              <Link to='/perfil' style={{ color: '#fff', fontWeight: 500, fontSize: 20, textDecoration: 'none', marginLeft: 8 }}>Perfil</Link>
              <button onClick={() => {/* lógica de logout */ }} style={{ color: '#fff', background: 'none', border: 'none', fontWeight: 500, fontSize: 20, marginLeft: 8, cursor: 'pointer' }}>Sair</button>
            </>
          ) : (
            <>
              <Link to='/login' style={{ color: '#fff', fontWeight: 500, fontSize: 20, textDecoration: 'none', marginRight: 4 }}>Login</Link>
              <span style={{ color: '#fff', fontSize: 22 }}>|</span>
              <Link to='/register' style={{ color: '#fff', fontWeight: 500, fontSize: 20, textDecoration: 'none', marginLeft: 4 }}>Registrar</Link>
            </>
          )}
        </div>
      </div>
      {/* Linha 2: barra de navegação */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 10,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 24,
            background: '#111',
            border: '2px solid #a0f',
            borderRadius: 22,
            padding: '8px 32px',
            boxShadow: '0 2px 8px #a0f2',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 320,
            maxWidth: 700,
          }}
        >
          <Link to='/' style={{ color: '#fff', fontWeight: 700 }}>Home</Link>
          <Link to='/products' style={{ color: '#fff', fontWeight: 700 }}>Produtos</Link>
          <Link to='/videos' style={{ color: '#fff', fontWeight: 700 }}>Vídeos</Link>
          <Link to='/sobre' style={{ color: '#fff', fontWeight: 700 }}>Sobre</Link>
          <Link to='/contato' style={{ color: '#fff', fontWeight: 700 }}>Contato</Link>
          {isAdmin && <Link to='/admin' style={{ color: '#fff', fontWeight: 700 }}>Admin</Link>}
        </div>
      </div>
    </header>
  );
}
