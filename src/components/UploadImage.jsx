import React, { useRef } from 'react';
import api from '../api';

export default function UploadImage({ onUpload, label = 'Enviar imagem', style = {}, buttonStyle = {} }) {
    const fileInput = useRef();
    const handleFile = async e => {
        const file = e.target.files[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('arquivo', file);
        // Envia para backend genérico de upload (ajuste se necessário)
        const { data } = await api.post('/uploads', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (onUpload) onUpload(data.url || data.caminho || data);
        fileInput.current.value = '';
    };
    return (
        <div style={style}>
            <input type="file" accept="image/*" ref={fileInput} style={{ display: 'none' }} onChange={handleFile} />
            <button type="button" style={{ ...buttonStyle }} onClick={() => fileInput.current && fileInput.current.click()}>{label}</button>
        </div>
    );
}
