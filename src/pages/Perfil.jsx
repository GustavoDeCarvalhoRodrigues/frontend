
import React, { useState } from 'react';

function getUser() {
	try {
		const t = localStorage.getItem('token');
		if (!t) return null;
		const payload = JSON.parse(atob(t.split('.')[1]));
		return payload;
	} catch {
		return null;
	}
}

export default function Perfil() {
	const user = getUser();
	const [showChangePassword, setShowChangePassword] = useState(false);
	const [oldPassword, setOldPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [msg, setMsg] = useState('');

	const handleChangePassword = (e) => {
		e.preventDefault();
		if (newPassword !== confirmPassword) {
			setMsg('As senhas não coincidem.');
			return;
		}
		// Aqui você faria a chamada para a API de troca de senha
		setMsg('Senha alterada com sucesso!');
		setOldPassword('');
		setNewPassword('');
		setConfirmPassword('');
		setShowChangePassword(false);
	};

	if (!user) {
		return (
			<div style={{ maxWidth: 500, margin: '40px auto', background: '#181818', color: '#fff', borderRadius: 12, padding: 32, boxShadow: '0 2px 12px #0004', textAlign: 'center' }}>
				<h2>Você não está logado.</h2>
			</div>
		);
	}

	return (
		<div style={{ maxWidth: 500, margin: '40px auto', background: '#181818', color: '#fff', borderRadius: 12, padding: 32, boxShadow: '0 2px 12px #0004' }}>
			<h2 style={{ marginBottom: 24 }}>Perfil do Usuário</h2>
			<div style={{ marginBottom: 16 }}>
				<b>Nome:</b> {user.nome || user.name || '-'}
			</div>
			<div style={{ marginBottom: 16 }}>
				<b>Email:</b> {user.email || '-'}
			</div>
			<button onClick={() => setShowChangePassword(v => !v)} style={{ background: '#a0f', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 600, cursor: 'pointer', marginBottom: 24 }}>
				{showChangePassword ? 'Cancelar' : 'Trocar senha'}
			</button>
			{showChangePassword && (
				<form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
					<input
						type="password"
						placeholder="Senha atual"
						value={oldPassword}
						onChange={e => setOldPassword(e.target.value)}
						required
						style={{ padding: 8, borderRadius: 6, border: '1px solid #888', background: '#222', color: '#fff' }}
					/>
					<input
						type="password"
						placeholder="Nova senha"
						value={newPassword}
						onChange={e => setNewPassword(e.target.value)}
						required
						style={{ padding: 8, borderRadius: 6, border: '1px solid #888', background: '#222', color: '#fff' }}
					/>
					<input
						type="password"
						placeholder="Confirmar nova senha"
						value={confirmPassword}
						onChange={e => setConfirmPassword(e.target.value)}
						required
						style={{ padding: 8, borderRadius: 6, border: '1px solid #888', background: '#222', color: '#fff' }}
					/>
					<button type="submit" style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 600, cursor: 'pointer' }}>
						Salvar nova senha
					</button>
				</form>
			)}
			{msg && <div style={{ marginTop: 18, color: msg.includes('sucesso') ? '#27ae60' : '#f44', fontWeight: 600 }}>{msg}</div>}
		</div>
	);
}
