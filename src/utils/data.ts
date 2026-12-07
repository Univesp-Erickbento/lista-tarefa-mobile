export interface Intervalo {
  inicio: string; // ISO-8601 em UTC, inclusivo
  fim: string; // ISO-8601 em UTC, exclusivo
}

/**
 * "Hoje" no fuso do celular: da meia-noite local até a meia-noite local seguinte,
 * já convertido para instantes (UTC). É isto que o backend recebe em ?inicio=&fim=.
 */
export function intervaloDeHoje(): Intervalo {
  const agora = new Date();
  const inicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const fim = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
  return { inicio: inicio.toISOString(), fim: fim.toISOString() };
}
