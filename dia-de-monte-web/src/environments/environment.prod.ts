// La dirección de la API se fija al compilar: ng build --define API_URL="'https://.../api'"
declare const API_URL: string;

export const environment = {
  production: true,
  apiUrl: API_URL,
};
