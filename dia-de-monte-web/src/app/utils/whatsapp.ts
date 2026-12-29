/** Abre la conversación con el mensaje ya escrito. El número viene de la API como lo pide wa.me: con prefijo y sin «+». */
export const enlaceWhatsapp = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
