
import React, { useEffect, useState } from "react";
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function PerfilVenda() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [favoritos, setFavoritos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/userdata'),
      api.get('/pedidos'),
      api.get('/userdata/favoritos'),
      api.get('/products'),
    ])
      .then(([userRes, pedidosRes, favRes, prodRes]) => {
        setUser(userRes.data);
        setOrders(pedidosRes.data);
        setFavoritos(favRes.data.map(String));
        setProdutos(prodRes.data);
      })
      .catch(() => {
        setUser(null);
        setOrders([]);
        setFavoritos([]);
        setProdutos([]);
      })
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  function formatarPreco(preco) {
    if (preco === undefined || preco === null) return 'R$ Indisponível';
    const n = Number(preco);
    if (isNaN(n)) return 'R$ Indisponível';
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  async function removerFavorito(produto) {
    try {
      await api.delete(`/userdata/favoritos/${produto.id}`);
      setFavoritos(favs => favs.filter(id => id !== String(produto.id)));
    } catch {
      alert('Erro ao remover dos favoritos!');
    }
  }

  async function addToCart(produto) {
    try {
      await api.post('/userdata/carrinho', { produto_id: produto.id, quantidade: 1 });
      alert('Produto adicionado ao carrinho!');
    } catch {
      alert('Erro ao adicionar ao carrinho!');
    }
  }

  if (loading) {
    return <div style={{ color: '#fff', textAlign: 'center', marginTop: 60 }}>Carregando...</div>;
  }
  if (!user) {
    return <div style={{ color: '#fff', textAlign: 'center', marginTop: 60 }}>Você precisa estar logado para acessar o perfil.</div>;
  }

  // Monta lista de favoritos
  const favoritosProdutos = produtos.filter(p => favoritos.includes(String(p.id)));

  return (
    <div style={{ minHeight: '100vh', background: '#181818', padding: '32px 0', color: '#fff' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 0 }}>
        <header style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: '#fff', letterSpacing: 1 }}>Minha Conta</h1>
          <p style={{ fontSize: 16, color: '#a0a0a0', marginTop: 6 }}>Gerencie suas informações, pedidos e preferências.</p>
        </header>
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          {/* Painel lateral */}
          <aside style={{ flex: '1 1 320px', maxWidth: 350 }}>
            <div style={{ background: '#111', borderRadius: 18, padding: 28, boxShadow: '0 2px 12px #a000ff22', border: '2px solid #a000ff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <img
                  src={user.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.nome || user.name || user.email)}
                  alt="Avatar"
                  style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid #a000ff', background: '#222' }}
                />
                <div>
                  <h2 style={{ fontSize: 22, fontWeight: 600, color: '#fff' }}>{user.nome || user.name || '-'}</h2>
                  <p style={{ fontSize: 15, color: '#a0a0a0' }}>{user.email}</p>
                  <p style={{ fontSize: 15, color: '#a0a0a0' }}>{user.telefone || user.phone || ''}</p>
                </div>
              </div>
              <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button style={{ width: '100%', textAlign: 'left', padding: '10px 0 10px 16px', borderRadius: 10, border: '2px solid #a000ff', background: 'transparent', color: '#fff', fontWeight: 500, fontSize: 16, cursor: 'pointer', transition: '0.2s', marginBottom: 2 }}>Editar perfil</button>
                <button style={{ width: '100%', textAlign: 'left', padding: '10px 0 10px 16px', borderRadius: 10, border: 'none', background: 'linear-gradient(90deg,#a000ff,#ff0080)', color: '#fff', fontWeight: 600, fontSize: 16, cursor: 'pointer', transition: '0.2s', marginBottom: 2 }}>Alterar senha</button>
                <button onClick={handleLogout} style={{ width: '100%', textAlign: 'left', padding: '10px 0 10px 16px', borderRadius: 10, border: '2px solid #c0392b', background: 'transparent', color: '#c0392b', fontWeight: 600, fontSize: 16, cursor: 'pointer', transition: '0.2s' }}>Sair</button>
              </div>
              <div style={{ marginTop: 28, fontSize: 15, color: '#fff' }}>
                <h3 style={{ fontWeight: 600, color: '#a000ff', marginBottom: 6 }}>Endereço principal</h3>
                <p style={{ marginBottom: 2 }}>{user.endereco || '-'}</p>
                {/* Se quiser detalhar endereço, adapte aqui */}
              </div>
            </div>
            <div style={{ marginTop: 18, background: '#111', borderRadius: 18, padding: 18, boxShadow: '0 2px 8px #a000ff22', border: '2px solid #a000ff' }}>
              <h3 style={{ fontWeight: 600, color: '#a000ff', fontSize: 15 }}>Preferências</h3>
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 15, color: '#a0a0a0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" defaultChecked style={{ accentColor: '#a000ff' }} /> Receber novidades por e-mail
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" style={{ accentColor: '#a000ff' }} /> Usar endereço comercial por padrão
                </label>
              </div>
            </div>
          </aside>
          {/* Conteúdo principal */}
          <section style={{ flex: '2 1 500px', minWidth: 320, display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ background: '#111', borderRadius: 18, padding: 28, boxShadow: '0 2px 12px #a000ff22', border: '2px solid #a000ff' }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#fff' }}>Resumo da conta</h2>
              <div style={{ marginTop: 18, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 120, background: '#181818', borderRadius: 10, border: '2px solid #a000ff', padding: 18, textAlign: 'center' }}>
                  <p style={{ fontSize: 13, color: '#a0a0a0' }}>Pedidos</p>
                  <p style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>{orders.length}</p>
                </div>
                <div style={{ flex: 1, minWidth: 120, background: '#181818', borderRadius: 10, border: '2px solid #a000ff', padding: 18, textAlign: 'center' }}>
                  <p style={{ fontSize: 13, color: '#a0a0a0' }}>Pedidos abertos</p>
                  <p style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>{orders.filter(o => o.status_pagamento !== 'pago' && o.status !== 'Entregue').length}</p>
                </div>
                <div style={{ flex: 1, minWidth: 120, background: '#181818', borderRadius: 10, border: '2px solid #a000ff', padding: 18, textAlign: 'center' }}>
                  <p style={{ fontSize: 13, color: '#a0a0a0' }}>Gastos totais</p>
                  <p style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>{formatarPreco(orders.reduce((acc, o) => acc + Number(o.total || 0), 0))}</p>
                </div>
              </div>
            </div>
            <div style={{ background: '#111', borderRadius: 18, padding: 28, boxShadow: '0 2px 12px #a000ff22', border: '2px solid #a000ff' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <h2 style={{ fontSize: 20, fontWeight: 600, color: '#fff' }}>Histórico de pedidos</h2>
                <button style={{ fontSize: 15, padding: '6px 18px', borderRadius: 8, border: '2px solid #a000ff', background: 'transparent', color: '#a000ff', fontWeight: 600, cursor: 'pointer' }}>Ver todos</button>
              </div>
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {orders.length === 0 ? (
                  <div style={{ color: '#a0a0a0', textAlign: 'center' }}>Nenhum pedido encontrado.</div>
                ) : orders.map(order => (
                  <article key={order.id} style={{ border: '2px solid #a000ff', borderRadius: 10, padding: 16, background: '#181818', color: '#fff', boxShadow: '0 2px 8px #a000ff11', marginBottom: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: 14, color: '#a0a0a0', marginBottom: 2 }}>{order.criado_em ? new Date(order.criado_em).toLocaleDateString() : ''}</p>
                        <h3 style={{ fontWeight: 600, fontSize: 17 }}>#{order.id}</h3>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 14, color: '#a0a0a0', marginBottom: 2 }}>{order.status_pagamento || order.status}</p>
                        <p style={{ fontWeight: 700, fontSize: 17 }}>{formatarPreco(order.total)}</p>
                      </div>
                    </div>
                    <div style={{ marginTop: 8, fontSize: 15, color: '#fff' }}>
                      {order.itens && order.itens.map((it, i) => (
                        <span key={i} style={{ display: 'inline-block', marginRight: 12 }}>{(it.quantidade || it.qty || 1)}× {it.nome || it.name}</span>
                      ))}
                    </div>
                    <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                      <button style={{ padding: '6px 14px', borderRadius: 8, border: '2px solid #a000ff', background: 'transparent', color: '#a000ff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>Detalhes</button>
                      <button style={{ padding: '6px 14px', borderRadius: 8, border: '2px solid #a000ff', background: 'transparent', color: '#a000ff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>Rastrear</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div style={{ background: '#111', borderRadius: 18, padding: 28, boxShadow: '0 2px 12px #a000ff22', border: '2px solid #a000ff' }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#fff' }}>Lista de desejos</h2>
              <p style={{ marginTop: 8, fontSize: 15, color: '#a0a0a0' }}>Seus produtos favoritos.</p>
              <div style={{ marginTop: 18, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                {favoritosProdutos.length === 0 ? (
                  <div style={{ color: '#a0a0a0', textAlign: 'center' }}>Nenhum favorito encontrado.</div>
                ) : favoritosProdutos.map(produto => (
                  <div key={produto.id} style={{ flex: '1 1 180px', minWidth: 180, background: '#181818', borderRadius: 10, border: '2px solid #a000ff', padding: 18, textAlign: 'center', marginBottom: 0 }}>
                    <div style={{ height: 120, background: '#222', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a0a0a0', fontSize: 15, marginBottom: 8 }}>
                      {produto.imagem ? <img src={produto.imagem} alt={produto.nome} style={{ maxHeight: 100, maxWidth: '100%', borderRadius: 6 }} /> : 'Sem imagem'}
                    </div>
                    <h3 style={{ marginTop: 12, fontWeight: 600, color: '#fff' }}>{produto.nome}</h3>
                    <p style={{ fontSize: 15, color: '#a0a0a0' }}>{formatarPreco(produto.preco)}</p>
                    <div style={{ marginTop: 10, display: 'flex', gap: 8, justifyContent: 'center' }}>
                      <button onClick={() => addToCart(produto)} style={{ padding: '6px 14px', borderRadius: 8, border: '2px solid #a000ff', background: 'transparent', color: '#a000ff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>Adicionar ao carrinho</button>
                      <button onClick={() => removerFavorito(produto)} style={{ padding: '6px 14px', borderRadius: 8, border: '2px solid #c0392b', background: 'transparent', color: '#c0392b', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>Remover</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
