/**
 * A fronteira da equipe em `lib/api.ts`.
 *
 * O que quebraria em silêncio, e por isso tem teste: uma resposta de quem está
 * logado guardada em cache (e servida a outra pessoa), um cookie do navegador
 * além do `sessionid` vazando para o Django, e um 403 virando tela de erro em
 * vez de "não é da equipe".
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookiesDoNavegador = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nome: string) =>
      cookiesDoNavegador.has(nome)
        ? { name: nome, value: cookiesDoNavegador.get(nome) }
        : undefined,
  }),
}));

const {
  ErroDaApi,
  buscarDistribuicaoDoRelatorio,
  buscarIndicadoresDoRelatorio,
  buscarUsuarioDaEquipe,
} = await import("@/lib/api");

function respondeCom(status: number, corpo: unknown = {}) {
  const fetch = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(corpo), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

beforeEach(() => {
  cookiesDoNavegador.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("buscarUsuarioDaEquipe", () => {
  it("sem cookie de sessão, devolve null sem chamar a API", async () => {
    const fetch = respondeCom(200, { nome: "Ana" });

    expect(await buscarUsuarioDaEquipe()).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([401, 403])("com %i, devolve null (não é da equipe)", async (status) => {
    cookiesDoNavegador.set("sessionid", "abc");
    respondeCom(status, { detail: "..." });

    expect(await buscarUsuarioDaEquipe()).toBeNull();
  });

  it("com 200, devolve o nome", async () => {
    cookiesDoNavegador.set("sessionid", "abc");
    respondeCom(200, { nome: "Ana" });

    expect(await buscarUsuarioDaEquipe()).toEqual({ nome: "Ana" });
  });

  it("com 500, lança ErroDaApi (cai no error.tsx)", async () => {
    cookiesDoNavegador.set("sessionid", "abc");
    respondeCom(500);

    const erro = await buscarUsuarioDaEquipe().catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroDaApi);
    expect((erro as InstanceType<typeof ErroDaApi>).status).toBe(500);
  });

  it("consulta /api/equipe/eu/ sem cache e repassando só o sessionid", async () => {
    cookiesDoNavegador.set("sessionid", "abc");
    // Outros cookies do navegador não podem chegar ao Django.
    cookiesDoNavegador.set("csrftoken", "xyz");
    cookiesDoNavegador.set("preferencia", "1");
    const fetch = respondeCom(200, { nome: "Ana" });

    await buscarUsuarioDaEquipe();

    expect(fetch).toHaveBeenCalledOnce();
    const [url, opcoes] = fetch.mock.calls[0];
    expect(url).toBe("http://localhost:8001/api/equipe/eu/");
    expect(opcoes).toEqual({
      headers: { cookie: "sessionid=abc" },
      cache: "no-store",
    });
  });
});

describe.each([
  ["buscarIndicadoresDoRelatorio", buscarIndicadoresDoRelatorio, "/api/equipe/relatorio/indicadores/"],
  ["buscarDistribuicaoDoRelatorio", buscarDistribuicaoDoRelatorio, "/api/equipe/relatorio/distribuicao/"],
] as const)("%s", (_nome, buscarDoRelatorio, caminho) => {
  it("sem cookie de sessão, devolve null sem chamar a API", async () => {
    const fetch = respondeCom(200, {});

    expect(await buscarDoRelatorio({})).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("repassa só o sessionid, sem cache", async () => {
    cookiesDoNavegador.set("sessionid", "abc");
    cookiesDoNavegador.set("csrftoken", "xyz");
    const fetch = respondeCom(200, { total: 0 });

    expect(await buscarDoRelatorio({})).toEqual({ total: 0 });
    const [url, opcoes] = fetch.mock.calls[0];
    expect(url).toBe(`http://localhost:8001${caminho}`);
    expect(opcoes).toEqual({ headers: { cookie: "sessionid=abc" }, cache: "no-store" });
  });

  it("leva de, ate e situacao na URL", async () => {
    cookiesDoNavegador.set("sessionid", "abc");
    const fetch = respondeCom(200, {});

    await buscarDoRelatorio({ de: "2026-06-01", ate: "2026-11-30", situacao: "regular" });

    const url = new URL(fetch.mock.calls[0][0]);
    expect(url.pathname).toBe(caminho);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      de: "2026-06-01",
      ate: "2026-11-30",
      situacao: "regular",
    });
  });

  it("não leva filtro vazio", async () => {
    cookiesDoNavegador.set("sessionid", "abc");
    const fetch = respondeCom(200, {});

    await buscarDoRelatorio({ de: "", ate: undefined });

    expect(fetch.mock.calls[0][0]).toBe(`http://localhost:8001${caminho}`);
  });

  it.each([401, 403])("com %i, devolve null (sessão expirou)", async (status) => {
    cookiesDoNavegador.set("sessionid", "abc");
    respondeCom(status, { detail: "..." });

    expect(await buscarDoRelatorio({})).toBeNull();
  });

  it("com 500, lança ErroDaApi", async () => {
    cookiesDoNavegador.set("sessionid", "abc");
    respondeCom(500);

    const erro = await buscarDoRelatorio({}).catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroDaApi);
    expect((erro as InstanceType<typeof ErroDaApi>).status).toBe(500);
  });
});
