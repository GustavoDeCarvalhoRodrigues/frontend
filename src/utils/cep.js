import axios from 'axios';

export async function consultarCep(cep) {
  try {
    const { data } = await axios.get(`https://viacep.com.br/ws/${cep}/json/`);
    if (data.erro) return { valido: false };
    return { valido: true, ...data };
  } catch {
    return { valido: false };
  }
}
