// Função para formatar valores em reais
function formatarValor(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
// Adicione o SDK do Mercado Pago no index.html do frontend:
// <script src="https://sdk.mercadopago.com/js/v2"></script>

import React, { useState, useEffect, useRef } from 'react';
import api from '../api';
import { apiBase } from '../api';

// Função para obter o token do banco salvo pelo admin
function getDbToken() {
    return localStorage.getItem('dbToken') || '';
}
// Simple modal component
function Modal({ open, onClose, children }) {
    if (!open) return null;
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.25)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        }}>
            <div style={{
                background: '#fff',
                borderRadius: 10,
                boxShadow: '0 4px 32px #0003',
                minWidth: 320,
                maxWidth: 420,
                width: '90vw',
                padding: 28,
                position: 'relative',
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute',
                    top: 10,
                    right: 14,
                    background: 'none',
                    border: 'none',
                    fontSize: 26,
                    color: '#c0392b',
                    cursor: 'pointer',
                    fontWeight: 700,
                }}>&times;</button>
                {children}
            </div>
        </div>
    );
}
import { consultarCep } from '../utils/cep';

export default function CartDrawer({
    open,
    onClose,
    onCancel,
    handlePagamento,
    cartItems,
    setCartItems,
    handleQtyChange,
    handleRemove,
    pagamentoSucesso,
    setPagamentoSucesso,
    metodo,
    setMetodo,
    cep,
    setCep,
    frete,
    setFrete,
    valorFrete,
    setValorFrete,
    totalProdutos,
    total,
}) {
    // Estados agora vêm via props do App.jsx
    // Local state for modals
    const [pagamentoOpen, setPagamentoOpen] = useState(false);
    const [pixQr, setPixQr] = useState(null); // chave Pix
    const [pixQrImg, setPixQrImg] = useState(null); // imagem base64
    const [pixStatus, setPixStatus] = useState(null);
    const [pixId, setPixId] = useState(null); // id do pagamento Pix
    const pollingRef = useRef(null);
    const [checkoutOpen, setCheckoutOpen] = useState(false);
    const [pedidoId, setPedidoId] = useState(null);
    const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
    const [address, setAddress] = useState({
        nome: '',
        email: '',
        telefone: '',
        rua: '',
        numero: '',
        complemento: '',
        bairro: '',
        cidade: '',
        uf: '',
        cep: '',
    });
    const [addressError, setAddressError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Estado para cartão de crédito
    const [card, setCard] = useState({ number: '', exp: '', cvv: '', name: '' });
    const [cardError, setCardError] = useState('');
    // Autofill address from CEP
    async function autofillAddressFromCep() {
        if (address.cep.length < 8) return;
        const res = await consultarCep(address.cep);
        if (res.valido) {
            setAddress(a => ({
                ...a,
                cidade: res.localidade,
                uf: res.uf,
                bairro: res.bairro || '',
            }));
        }
    }

    // Validate address fields
    function validateAddress() {
        if (!address.nome || !address.email || !address.telefone || !address.rua || !address.numero || !address.bairro || !address.cidade || !address.uf || !address.cep) {
            return 'Preencha todos os campos obrigatórios.';
        }
        if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(address.email)) {
            return 'E-mail inválido.';
        }
        if (address.cep.length < 8) {
            return 'CEP inválido.';
        }
        return '';
    }

    // Simulate order creation and email (replace with backend call)
    async function handleCheckoutSubmit(e) {
        e.preventDefault();
        setAddressError('');
        const err = validateAddress();
        if (err) {
            setAddressError(err);
            return;
        }
        setIsSubmitting(true);
        try {
            // Monta endereço formatado
            const enderecoStr = `${address.rua}, ${address.numero}${address.complemento ? ' - ' + address.complemento : ''}\n${address.bairro} - ${address.cidade}/${address.uf}\nCEP: ${address.cep}`;
            const res = await api.post('/pedidos/checkout', {
                produtos: cartItems.map(p => ({
                    id: p.id,
                    nome: p.nome,
                    preco: p.preco,
                    quantidade: p.quantidade || 1,
                })),
                total,
                frete: valorFrete,
                endereco: enderecoStr,
                nome: address.nome,
                email: address.email,
                telefone: address.telefone,
            });
            setIsSubmitting(false);
            setCheckoutOpen(false);
            setPedidoId(res.data.pedidoId || res.data.id || res.data.pedido_id);
            setPagamentoOpen(true);
        } catch (err) {
            setIsSubmitting(false);
            setAddressError(err?.response?.data?.error || 'Erro ao finalizar pedido.');
        }
    }

    // Função para processar pagamento Mercado Pago
    async function handleConfirmarPagamento() {
        if (!pedidoId) return;
        setIsConfirmingPayment(true);
        const dbToken = getDbToken();
        try {
            if (metodo === 'pix') {
                // Chama rota Pix real
                const res = await api.post('/pagamento/pix', {
                    valor: total,
                    descricao: `Pedido #${pedidoId}`,
                    nome: address.nome,
                    email: address.email,
                    token: dbToken,
                });
                if (res.data && res.data.qr && res.data.qrImg && res.data.id) {
                    setPixQr(res.data.qr);
                    setPixQrImg(res.data.qrImg);
                    setPixId(res.data.id);
                    setPixStatus('Aguardando pagamento...');
                } else {
                    alert('Erro ao gerar Pix: ' + (res.data?.error || 'Erro desconhecido.'));
                }
                // Polling para verificar status do Pix
                useEffect(() => {
                    if (pixId && metodo === 'pix' && pagamentoOpen) {
                        const dbToken = getDbToken();
                        pollingRef.current = setInterval(async () => {
                            try {
                                const res = await api.get(`/pagamento/pix-status/${pixId}?token=${dbToken}`);
                                if (res.data && res.data.status) {
                                    if (res.data.status === 'approved') {
                                        setPixStatus('Pagamento aprovado!');
                                        setPagamentoOpen(false);
                                        setPagamentoSucesso(true);
                                        // Confirma pagamento e envia e-mail
                                        try {
                                            await api.post(`/pedidos/${pedidoId}/confirmar-pagamento`);
                                        } catch (e) {
                                            // Pode exibir erro se quiser
                                        }
                                        onCancel();
                                        clearInterval(pollingRef.current);
                                    } else if (res.data.status === 'rejected') {
                                        setPixStatus('Pagamento rejeitado.');
                                        clearInterval(pollingRef.current);
                                    } else {
                                        setPixStatus('Aguardando pagamento...');
                                    }
                                }
                            } catch { }
                        }, 4000);
                        return () => clearInterval(pollingRef.current);
                    }
                    return () => clearInterval(pollingRef.current);
                }, [pixId, metodo, pagamentoOpen]);
            } else {
                // Cartão de crédito: tokenizar e enviar para backend
                setCardError('');
                if (!card.number || !card.exp || !card.cvv || !card.name) {
                    setCardError('Preencha todos os dados do cartão.');
                    setIsConfirmingPayment(false);
                    return;
                }
                // Tokenização com Mercado Pago JS SDK
                if (!window.MercadoPago) {
                    setCardError('SDK Mercado Pago não carregado.');
                    setIsConfirmingPayment(false);
                    return;
                }
                const mpEnv = localStorage.getItem('mpEnv') || 'production';
                const mpPublicKey = mpEnv === 'sandbox'
                    ? (localStorage.getItem('mpSandboxKey') || '')
                    : (localStorage.getItem('mpPublicKey') || '');
                if (!mpPublicKey) {
                    setCardError('Public Key do Mercado Pago não configurada para o ambiente selecionado. Configure na página de admin.');
                    setIsConfirmingPayment(false);
                    return;
                }
                const mp = new window.MercadoPago(mpPublicKey);
                const [exp_month, exp_year] = card.exp.split('/').map(s => s.trim());
                let cardToken = '';
                try {
                    const result = await mp.cardToken.create({
                        cardNumber: card.number.replace(/\s/g, ''),
                        cardholderName: card.name,
                        securityCode: card.cvv,
                        identificationType: 'CPF',
                        identificationNumber: '12345678909', // opcional: pode pedir ao usuário
                        expirationMonth: exp_month,
                        expirationYear: exp_year,
                    });
                    if (result.status !== 200) throw new Error(result.message || 'Erro ao tokenizar cartão');
                    cardToken = result.body.id;
                } catch (err) {
                    setCardError('Cartão inválido ou recusado.');
                    setIsConfirmingPayment(false);
                    return;
                }
                // Chama backend
                const res = await api.post('/pagamento/credito', {
                    valor: total,
                    descricao: `Pedido #${pedidoId}`,
                    cardToken,
                    email: address.email,
                    nome: address.nome,
                    token: dbToken,
                });
                if (res.data && res.data.status === 'approved') {
                    setPixStatus('Pagamento aprovado!');
                    setPagamentoOpen(false);
                    setPagamentoSucesso(true);
                    // Confirma pagamento e envia e-mail
                    try {
                        await api.post(`/pedidos/${pedidoId}/confirmar-pagamento`);
                    } catch (e) {
                        // Pode exibir erro se quiser
                    }
                    onCancel();
                } else if (res.data && res.data.status === 'rejected') {
                    setCardError('Cartão recusado: ' + (res.data.status_detail || 'Verifique os dados.'));
                } else {
                    setCardError('Erro ao processar pagamento: ' + (res.data?.error || 'Erro desconhecido.'));
                }
            }
        } catch (err) {
            alert('Erro ao confirmar pagamento: ' + (err?.response?.data?.error || err.message));
        }
        setIsConfirmingPayment(false);
    }

    // Endereço da empresa (exemplo):
    const empresa = {
        cep: '14801-100',
        cidade: 'Araraquara',
        uf: 'SP',
    };

    async function calcularFrete() {
        if (!cep || cep.length < 8) {
            setFrete("Digite um CEP válido");
            setValorFrete(0);
            return;
        }
        setFrete('Consultando...');
        setValorFrete(0);
        const res = await consultarCep(cep);
        if (!res.valido) {
            setFrete("CEP não encontrado");
            setValorFrete(0);
            return;
        }
        // Lógica de frete baseada na distância (cidade/UF)
        let valor = 0;
        if (res.localidade === empresa.cidade && res.uf === empresa.uf) {
            valor = 0; // Frete grátis para mesma cidade
            setFrete("Frete grátis para Araraquara!");
        } else if (res.uf === empresa.uf) {
            valor = 20; // Mesmo estado
            setFrete("R$ 20,00 (SP)");
        } else {
            valor = 40; // Outros estados
            setFrete(`R$ 40,00 (${res.uf})`);
        }
        setValorFrete(valor);
    }

    if (!open) return null;

    return (
        <>
            {/* Pagamento Modal */}
            <Modal open={pagamentoOpen} onClose={() => setPagamentoOpen(false)}>
                <h2 style={{ color: '#d32f2f', marginBottom: 12 }}>Pagamento</h2>
                <div style={{ fontSize: 18, marginBottom: 18 }}>
                    {metodo === 'pix' ? (
                        pixQr && pixQrImg ? (
                            <div>
                                <div>Escaneie o QR Code Pix abaixo para pagar:</div>
                                <img
                                    src={`data:image/png;base64,${pixQrImg}`}
                                    alt="QR Code Pix"
                                    style={{ margin: '18px auto', display: 'block', width: 180, height: 180 }}
                                />
                                <div style={{ fontSize: 15, color: '#222', marginTop: 8 }}>
                                    Chave Pix: <b>{pixQr}</b>
                                </div>
                                <div style={{ color: pixStatus === 'Pagamento aprovado!' ? '#27ae60' : '#d32f2f', marginTop: 8 }}>{pixStatus}</div>
                            </div>
                        ) : (
                            <button
                                className="btn"
                                style={{ marginTop: 10, background: '#d32f2f', color: '#fff', fontWeight: 700, fontSize: 17 }}
                                onClick={handleConfirmarPagamento}
                                disabled={isConfirmingPayment}
                            >
                                {isConfirmingPayment ? 'Gerando Pix...' : 'Gerar QR Code Pix'}
                            </button>
                        )
                    ) : (
                        <div>
                            <div style={{ marginBottom: 12 }}>
                                <input type="text" placeholder="Número do cartão" value={card.number} onChange={e => setCard(c => ({ ...c, number: e.target.value }))} style={{ width: '100%', marginBottom: 6, padding: 8, border: '1px solid #ccc', borderRadius: 6 }} />
                                <input type="text" placeholder="Validade (MM/AA)" value={card.exp} onChange={e => setCard(c => ({ ...c, exp: e.target.value }))} style={{ width: 110, marginRight: 8, padding: 8, border: '1px solid #ccc', borderRadius: 6 }} />
                                <input type="text" placeholder="CVV" value={card.cvv} onChange={e => setCard(c => ({ ...c, cvv: e.target.value }))} style={{ width: 70, marginRight: 8, padding: 8, border: '1px solid #ccc', borderRadius: 6 }} />
                                <input type="text" placeholder="Nome impresso no cartão" value={card.name} onChange={e => setCard(c => ({ ...c, name: e.target.value }))} style={{ width: '100%', marginTop: 6, padding: 8, border: '1px solid #ccc', borderRadius: 6 }} />
                                {cardError && <div style={{ color: '#d32f2f', fontWeight: 600, marginTop: 6 }}>{cardError}</div>}
                            </div>
                            <button
                                className="btn"
                                style={{ marginTop: 10, background: '#d32f2f', color: '#fff', fontWeight: 700, fontSize: 17 }}
                                onClick={handleConfirmarPagamento}
                                disabled={isConfirmingPayment}
                            >
                                {isConfirmingPayment ? 'Confirmando...' : 'Confirmar pagamento'}
                            </button>
                            {pixStatus && (
                                <div style={{ color: pixStatus === 'Pagamento aprovado!' ? '#27ae60' : '#d32f2f', marginTop: 12, fontWeight: 600 }}>
                                    {pixStatus}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Modal>

            {/* Checkout Modal */}
            <Modal open={checkoutOpen} onClose={() => setCheckoutOpen(false)}>
                <h2 style={{ color: '#d32f2f', marginBottom: 12 }}>Finalizar compra</h2>
                <form onSubmit={handleCheckoutSubmit}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <input
                            type="text"
                            placeholder="Nome completo*"
                            value={address.nome}
                            onChange={e => setAddress(a => ({ ...a, nome: e.target.value }))}
                            style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                        />
                        <input
                            type="email"
                            placeholder="E-mail*"
                            value={address.email}
                            onChange={e => setAddress(a => ({ ...a, email: e.target.value }))}
                            style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                        />
                        <input
                            type="text"
                            placeholder="Telefone*"
                            value={address.telefone}
                            onChange={e => setAddress(a => ({ ...a, telefone: e.target.value.replace(/\D/g, '').slice(0, 11) }))}
                            style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input
                                type="text"
                                placeholder="CEP*"
                                value={address.cep}
                                onChange={e => setAddress(a => ({ ...a, cep: e.target.value.replace(/\D/g, '').slice(0, 8) }))}
                                onBlur={autofillAddressFromCep}
                                style={{ flex: 1, padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                            />
                            <input
                                type="text"
                                placeholder="UF*"
                                value={address.uf}
                                onChange={e => setAddress(a => ({ ...a, uf: e.target.value.slice(0, 2).toUpperCase() }))}
                                style={{ width: 48, padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                            />
                        </div>
                        <input
                            type="text"
                            placeholder="Cidade*"
                            value={address.cidade}
                            onChange={e => setAddress(a => ({ ...a, cidade: e.target.value }))}
                            style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                        />
                        <input
                            type="text"
                            placeholder="Bairro*"
                            value={address.bairro}
                            onChange={e => setAddress(a => ({ ...a, bairro: e.target.value }))}
                            style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input
                                type="text"
                                placeholder="Rua*"
                                value={address.rua}
                                onChange={e => setAddress(a => ({ ...a, rua: e.target.value }))}
                                style={{ flex: 2, padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                            />
                            <input
                                type="text"
                                placeholder="Nº*"
                                value={address.numero}
                                onChange={e => setAddress(a => ({ ...a, numero: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                                style={{ width: 60, padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                            />
                        </div>
                        <input
                            type="text"
                            placeholder="Complemento (opcional)"
                            value={address.complemento}
                            onChange={e => setAddress(a => ({ ...a, complemento: e.target.value }))}
                            style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 15 }}
                        />
                        {/* Payment summary */}
                        <div style={{ margin: '10px 0 0 0', fontWeight: 600, color: '#222' }}>
                            <div>Pagamento: <span style={{ color: '#d32f2f' }}>{metodo === 'pix' ? 'Pix' : 'Crédito'}</span></div>
                            <div>Total: <span style={{ color: '#d32f2f' }}>R$ {total.toFixed(2)}</span></div>
                        </div>
                        {addressError && <div style={{ color: '#d32f2f', fontWeight: 600 }}>{addressError}</div>}
                        <button
                            type="submit"
                            className="btn"
                            style={{ marginTop: 10, background: '#d32f2f', color: '#fff', fontWeight: 700, fontSize: 17 }}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Enviando...' : 'Confirmar pedido'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Drawer principal */}
            <div
                className="cart-drawer"
                style={{
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    height: '100vh',
                    width: '48vw',
                    maxWidth: 480,
                    minWidth: 320,
                    background: '#fff',
                    boxShadow: '-4px 0 24px #0004',
                    zIndex: 1000,
                    transition:
                        'width 0.35s cubic-bezier(.7,0,.3,1), max-width 0.35s cubic-bezier(.7,0,.3,1), min-width 0.35s cubic-bezier(.7,0,.3,1)',
                    overflow: 'auto',
                    borderLeft: '2px solid #c0392b44',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {pagamentoSucesso ? (
                    <div style={{ padding: 40, textAlign: 'center' }}>
                        <h2 style={{ color: '#27ae60', marginBottom: 16 }}>Pedido realizado!</h2>
                        <div style={{ fontSize: 18, marginBottom: 18 }}>
                            {metodo === 'pix' ? (
                                <div>
                                    <div>Use o QR Code Pix abaixo para pagar:</div>
                                    <img
                                        src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=chave-pix-ficticia-123456"
                                        alt="QR Code Pix"
                                        style={{ margin: '18px auto', display: 'block' }}
                                    />
                                    <div style={{ fontSize: 15, color: '#222', marginTop: 8 }}>
                                        Chave Pix: <b>chave-pix-ficticia-123456</b>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div>Pagamento simulado no cartão de crédito em até 3x.</div>
                                    <div style={{ fontSize: 15, color: '#222', marginTop: 8 }}>
                                        Aprovação instantânea (teste).
                                    </div>
                                </div>
                            )}
                        </div>
                        <button
                            className="btn"
                            style={{ marginTop: 18 }}
                            onClick={() => {
                                setPagamentoSucesso(false);
                                onClose();
                            }}
                        >
                            Fechar
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        {/* Header */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: 20,
                                borderBottom: '1px solid #eee',
                                background: '#fafafa',
                            }}
                        >
                            <h2 style={{ margin: 0, fontSize: 22, color: '#d32f2f', textShadow: '0 1px 2px #fff8' }}>
                                Carrinho
                            </h2>
                            <button
                                onClick={onClose}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: 26,
                                    color: '#c0392b',
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                }}
                            >
                                &times;
                            </button>
                        </div>

                        {/* Itens do carrinho */}
                        <div className="cart-items-list" style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
                            {cartItems.length === 0 ? (
                                <div
                                    style={{
                                        color: '#222',
                                        textAlign: 'center',
                                        marginTop: 40,
                                        fontWeight: 600,
                                    }}
                                >
                                    Seu carrinho está vazio.
                                </div>
                            ) : (
                                cartItems.map((item, i) => (
                                    <div
                                        key={i}
                                        className="cart-item"
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            marginBottom: 18,
                                            borderBottom: '1px solid #eee',
                                            paddingBottom: 12,
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <img
                                            src={`${apiBase}${item.imagens?.[0]?.caminho || ''}`}
                                            alt={item.nome}
                                            className="cart-item-img"
                                            style={{
                                                width: 64,
                                                height: 64,
                                                objectFit: 'cover',
                                                borderRadius: 8,
                                                background: '#eee',
                                                marginRight: 16,
                                                marginBottom: 8,
                                            }}
                                        />
                                        <div style={{ flex: 1, minWidth: 180 }}>
                                            <div style={{ fontWeight: 600, fontSize: 16, color: '#222' }}>{item.nome}</div>
                                            <div style={{ fontSize: 13, color: '#444', marginBottom: 2 }}>
                                                {item.descricao?.slice(0, 40) || 'Sem descrição.'}
                                            </div>
                                            <div style={{ fontWeight: 700, color: '#d32f2f', fontSize: 15 }}>
                                                {formatarValor(item.preco)}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                                                <button
                                                    style={{
                                                        background: '#eee',
                                                        border: 'none',
                                                        borderRadius: 4,
                                                        fontSize: 18,
                                                        width: 28,
                                                        height: 28,
                                                        cursor: 'pointer',
                                                        color: '#c0392b',
                                                        fontWeight: 700,
                                                    }}
                                                    onClick={() => handleQtyChange(i, Math.max(1, (item.quantidade || 1) - 1))}
                                                    disabled={item.quantidade <= 1}
                                                    title="Diminuir quantidade"
                                                >-</button>
                                                <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 600 }}>{item.quantidade || 1}</span>
                                                <button
                                                    style={{
                                                        background: '#eee',
                                                        border: 'none',
                                                        borderRadius: 4,
                                                        fontSize: 18,
                                                        width: 28,
                                                        height: 28,
                                                        cursor: 'pointer',
                                                        color: '#27ae60',
                                                        fontWeight: 700,
                                                    }}
                                                    onClick={() => handleQtyChange(i, (item.quantidade || 1) + 1)}
                                                    title="Aumentar quantidade"
                                                >+</button>
                                                <button
                                                    style={{
                                                        background: '#d32f2f',
                                                        color: '#fff',
                                                        border: 'none',
                                                        borderRadius: 4,
                                                        fontSize: 14,
                                                        padding: '4px 10px',
                                                        marginLeft: 10,
                                                        cursor: 'pointer',
                                                        fontWeight: 600,
                                                    }}
                                                    onClick={() => handleRemove(i)}
                                                    title="Remover do carrinho"
                                                >Remover</button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Resumo e pagamento */}
                        <div style={{ padding: 20, borderTop: '1px solid #eee', background: '#fafafa' }}>
                            {/* Frete */}
                            <div style={{ marginBottom: 18 }}>
                                <label style={{ fontWeight: 600, color: '#222', fontSize: 15 }}>Calcule o frete:</label>
                                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                                    <input
                                        type="text"
                                        placeholder="Digite seu CEP"
                                        value={cep}
                                        onChange={e => setCep(e.target.value.replace(/\D/g, '').slice(0, 8))}
                                        style={{
                                            padding: 8,
                                            border: '1px solid #ccc',
                                            borderRadius: 6,
                                            fontSize: 15,
                                            width: 120,
                                        }}
                                    />
                                    <button
                                        className="btn"
                                        style={{ fontSize: 15, padding: '6px 16px' }}
                                        onClick={calcularFrete}
                                    >
                                        Calcular
                                    </button>
                                </div>
                                {frete && (
                                    <div
                                        style={{
                                            color: frete.startsWith('R$') ? '#27ae60' : '#d32f2f',
                                            marginTop: 4,
                                            fontWeight: 600,
                                        }}
                                    >
                                        {frete}
                                    </div>
                                )}
                            </div>

                            {/* Totais */}
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'flex-end',
                                    marginBottom: 12,
                                }}
                            >
                                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontWeight: 700, fontSize: 15, color: '#222' }}>Subtotal:</span>
                                    <span style={{ fontWeight: 700, fontSize: 16, color: '#222' }}>
                                        {formatarValor(totalProdutos)}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginTop: 2,
                                    }}
                                >
                                    <span style={{ fontWeight: 600, fontSize: 14, color: '#222' }}>Frete:</span>
                                    <span
                                        style={{
                                            fontWeight: 600,
                                            fontSize: 15,
                                            color: valorFrete ? '#27ae60' : '#d32f2f',
                                        }}
                                    >
                                        {valorFrete ? formatarValor(valorFrete) : '--'}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginTop: 6,
                                        borderTop: '1px solid #eee',
                                        paddingTop: 6,
                                    }}
                                >
                                    <span style={{ fontWeight: 700, fontSize: 17, color: '#222' }}>Total:</span>
                                    <span
                                        style={{
                                            fontWeight: 700,
                                            fontSize: 18,
                                            color: '#d32f2f',
                                            textShadow: '0 1px 2px #fff8',
                                        }}
                                    >
                                        {formatarValor(total)}
                                    </span>
                                </div>
                            </div>

                            {/* Método de pagamento */}
                            <div style={{ marginBottom: 18 }}>
                                <label style={{ fontWeight: 600, color: '#222', fontSize: 15 }}>
                                    Método de pagamento:
                                </label>
                                <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <input
                                            type="radio"
                                            name="metodo-pagamento"
                                            value="pix"
                                            checked={metodo === 'pix'}
                                            onChange={() => setMetodo('pix')}
                                        />{' '}
                                        Pix
                                    </label>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <input
                                            type="radio"
                                            name="metodo-pagamento"
                                            value="credito"
                                            checked={metodo === 'credito'}
                                            onChange={() => setMetodo('credito')}
                                        />{' '}
                                        Crédito em até 3x
                                    </label>
                                </div>
                            </div>

                            {/* Botões */}
                            <div style={{ display: 'flex', gap: 12 }}>
                                <button
                                    className="btn"
                                    style={{ flex: 1, background: '#bbb', color: '#fff', fontWeight: 600, fontSize: 16 }}
                                    onClick={onCancel}
                                >
                                    Limpar carrinho
                                </button>
                                <button
                                    className="btn"
                                    style={{
                                        flex: 2,
                                        background: '#d32f2f',
                                        color: '#fff',
                                        fontWeight: 700,
                                        fontSize: 17,
                                    }}
                                    onClick={() => setCheckoutOpen(true)}
                                    disabled={cartItems.length === 0 || !valorFrete}
                                    title={!valorFrete ? 'Calcule o frete antes de finalizar' : ''}
                                >
                                    Finalizar compra
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
