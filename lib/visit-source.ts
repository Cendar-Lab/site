import { sourceCategory } from "./intake";

let known: string | undefined;

/**
 * Canal da visita, para o pedido enviado de outra página ainda contar para o anúncio ou post que trouxe a pessoa.
 * Fica só na memória da aba: nada é gravado no aparelho, e recarregar a página zera.
 */
export function visitSource(): string {
  const tagged = new URLSearchParams(location.search).get("utm_source");
  if (tagged) known = sourceCategory(tagged);
  return known ?? "direct";
}
