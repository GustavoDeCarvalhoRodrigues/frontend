import React from 'react';
import SobreSection from '../components/SobreSection';

// Página Sobre separada, com edição habilitada
export default function Sobre() {
    return (
        <SobreSection endpoint="/paginas/sobre-pagina" editable={true} />
    );
}