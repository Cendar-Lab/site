/**
 * Roda o teste pelo Claude Code instalado na máquina (`claude -p`).
 * Sem ferramentas, sem memória e sem CLAUDE.md: a IA só vê o que o agente manda.
 */
import type { Modelo } from "@/lib/agente/agente";

export type Uso = { chamadas: number; entrada: number; saida: number; dolares: number; milissegundos: number; modelos: Set<string>; repetidas: number };
export const novoUso = (): Uso => ({ chamadas: 0, entrada: 0, saida: 0, dolares: 0, milissegundos: 0, modelos: new Set(), repetidas: 0 });

type Resultado = { is_error?: boolean; result?: string; structured_output?: unknown; total_cost_usd?: number; duration_api_ms?: number; usage?: Record<string, number>; modelUsage?: Record<string, unknown> };

export function claude(nome: string, uso: Uso, limite = 90_000): Modelo {
  return async ({ sistema, mensagem, esquema }) => {
    let motivo = "";
    for (let tentativa = 0; tentativa < 3; tentativa++) {
      if (tentativa) { uso.repetidas++; await Bun.sleep(2000 * tentativa); }
      const processo = Bun.spawn(
        ["claude", "-p", "--model", nome, "--system-prompt", sistema, "--tools", "", "--setting-sources", "", "--strict-mcp-config",
          "--disable-slash-commands", "--no-session-persistence", "--output-format", "json", "--json-schema", JSON.stringify(esquema)],
        { stdin: new Blob([mensagem]), stdout: "pipe", stderr: "pipe", timeout: limite },
      );
      const [texto, erro] = await Promise.all([new Response(processo.stdout).text(), new Response(processo.stderr).text(), processo.exited]);
      try {
        const lido = JSON.parse(texto) as Resultado | (Resultado & { type?: string })[];
        const r = Array.isArray(lido) ? lido.findLast((x) => x.type === "result")! : lido;
        uso.chamadas++;
        uso.entrada += (r.usage?.input_tokens ?? 0) + (r.usage?.cache_creation_input_tokens ?? 0) + (r.usage?.cache_read_input_tokens ?? 0);
        uso.saida += r.usage?.output_tokens ?? 0;
        uso.dolares += r.total_cost_usd ?? 0;
        uso.milissegundos += r.duration_api_ms ?? 0;
        for (const m of Object.keys(r.modelUsage ?? {})) uso.modelos.add(m);
        if (!r.is_error && r.structured_output) return r.structured_output;
        motivo = String(r.result ?? "sem resposta estruturada").slice(0, 300);
      } catch { motivo = (erro || texto || "sem saída").slice(0, 300); }
    }
    throw new Error(`claude ${nome}: ${motivo}`);
  };
}
