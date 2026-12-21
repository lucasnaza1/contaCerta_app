"use client";

import { useRef, useState } from "react";
import { Download, Pencil, Trash, Upload } from "pixelarticons/react";
import { Abas } from "@/components/Abas";
import { IconeBanco } from "@/components/IconeBanco";
import { exportarBackup, lerBackup, type ResumoBackup } from "@/lib/db";
import { adicionarCartao, atualizarCartao, removerCartao } from "@/lib/repositorio";
import { diaValido } from "@/lib/mes";
import { registrarBackupFeito, useUltimoBackup } from "@/lib/useUltimoBackup";
import { useDados } from "@/lib/useDados";
import { useModoEscuro } from "@/lib/useModoEscuro";

const inputClasse =
  "botao-min pixel-box--fina w-full min-w-0 bg-campo px-4 py-2.5 text-[15px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-previsao";
const inputDiaClasse =
  "botao-min pixel-box--fina w-full min-w-0 bg-campo px-3 py-2.5 text-center text-[15px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-previsao";
const botaoAcao =
  "pixel-botao pixel-box--fina botao-min inline-flex items-center justify-center gap-2 px-4 py-2.5 font-pixel text-sm font-semibold";

/** Estado do formulário de cartão (usado no cadastro e na edição). */
interface FormCartao {
  nome: string;
  fechamento: string;
  vencimento: string;
}

const FORM_VAZIO: FormCartao = { nome: "", fechamento: "", vencimento: "" };

export default function PaginaAjustes() {
  const { carregando, config, cartoes, despesas } = useDados();
  const { escuro, alternar } = useModoEscuro();
  const { ultimo } = useUltimoBackup();
  const [novo, setNovo] = useState<FormCartao>(FORM_VAZIO);
  // Cartão em edição inline (nome + dias da fatura em um formulário só).
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [edicao, setEdicao] = useState<FormCartao>(FORM_VAZIO);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const inputArquivo = useRef<HTMLInputElement>(null);

  // Estado da importação: arquivo lido, aguardando confirmação.
  const [previa, setPrevia] = useState<{ resumo: ResumoBackup; importar: () => Promise<void> } | null>(
    null
  );
  const [importando, setImportando] = useState(false);

  if (carregando) {
    return (
      <div className="flex flex-1 items-center justify-center" role="status" aria-label="Carregando">
        <p className="animate-pulse text-sm text-foreground/50">Carregando…</p>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex flex-1 flex-col">
        <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-6">
          <h1 className="pb-4 font-pixel text-lg font-bold">Ajustes</h1>
          <p className="text-sm text-foreground/60">
            Faça o cadastro inicial na tela Mês para começar.
          </p>
        </main>
        <Abas />
      </div>
    );
  }

  function paraDia(texto: string): number | undefined {
    return texto ? Number(texto) : undefined;
  }

  /** Valida o formulário; retorna os dias ou mensagem de erro. */
  function validarDias(form: FormCartao): { ok: true; f?: number; v?: number } | { ok: false; msg: string } {
    const f = paraDia(form.fechamento);
    const v = paraDia(form.vencimento);
    if ((f !== undefined && !diaValido(f)) || (v !== undefined && !diaValido(v))) {
      return { ok: false, msg: "Os dias devem ser entre 1 e 31." };
    }
    return { ok: true, f, v };
  }

  async function aoAdicionarCartao() {
    const nome = novo.nome.trim();
    if (!nome) return;
    if (cartoes.some((c) => c.nome.toLowerCase() === nome.toLowerCase())) {
      setNovo({ ...FORM_VAZIO });
      return;
    }
    const dias = validarDias(novo);
    if (!dias.ok) {
      setErro(dias.msg);
      return;
    }
    setErro("");
    await adicionarCartao(nome, dias.f, dias.v);
    setNovo(FORM_VAZIO);
  }

  function abrirEdicao(id: string) {
    const c = cartoes.find((x) => x.id === id);
    setEditandoId(id);
    setEdicao({
      nome: c?.nome ?? "",
      fechamento: c?.diaFechamento ? String(c.diaFechamento) : "",
      vencimento: c?.diaVencimento ? String(c.diaVencimento) : "",
    });
    setErro("");
    setAviso("");
  }

  async function salvarEdicao() {
    if (!editandoId) return;
    const nome = edicao.nome.trim();
    if (!nome) {
      setErro("Escreva o nome do cartão.");
      return;
    }
    const dias = validarDias(edicao);
    if (!dias.ok) {
      setErro(dias.msg);
      return;
    }
    setErro("");
    await atualizarCartao(editandoId, {
      nome,
      diaFechamento: dias.f,
      diaVencimento: dias.v,
    });
    setEditandoId(null);
    setEdicao(FORM_VAZIO);
    setAviso("Cartão atualizado.");
  }

  async function aoRemoverCartao(id: string, nome: string) {
    const emUso = despesas.filter((d) => d.cartaoId === id).length;
    const confirmou = window.confirm(
      emUso > 0
        ? `Existem ${emUso} despesa(s) neste cartão. Elas continuam existindo, mas ficam sem cartão. Remover "${nome}"?`
        : `Remover o cartão "${nome}"?`
    );
    if (!confirmou) return;
    await removerCartao(id);
  }

  async function baixarBackup() {
    const blob = await exportarBackup();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `conta-certa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    registrarBackupFeito();
    setAviso("Backup exportado.");
  }

  async function aoEscolherArquivo(arquivo: File) {
    setAviso("");
    setErro("");
    try {
      const leitura = await lerBackup(arquivo);
      setPrevia(leitura);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível ler o arquivo.");
    } finally {
      if (inputArquivo.current) inputArquivo.current.value = "";
    }
  }

  async function confirmarImportacao() {
    if (!previa) return;
    setImportando(true);
    try {
      await previa.importar();
      setPrevia(null);
      setAviso("Backup importado com sucesso.");
    } catch {
      setErro("Falha ao importar o backup. Nada foi alterado.");
    } finally {
      setImportando(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-4 pb-6">
        <h1 className="pb-4 font-pixel text-lg font-bold">Ajustes</h1>

        <div className="flex flex-col gap-6">
          {/* Aparência */}
          <section aria-labelledby="titulo-aparencia" className="flex flex-col gap-2">
            <h2 id="titulo-aparencia" className="font-pixel text-[15px] font-bold">
              Aparência
            </h2>
            <label className="pixel-box flex items-center justify-between gap-3 p-4">
              <span className="text-[15px] font-medium">Modo escuro</span>
              <span className="relative inline-flex">
                <input
                  type="checkbox"
                  checked={escuro}
                  onChange={(e) => alternar(e.target.checked)}
                  className="peer sr-only"
                  aria-label="Ativar modo escuro"
                />
                {/* Trilha e knob quadrados (sem border-radius, guia 3.5). */}
                <span
                  aria-hidden
                  className="h-7 w-12 border-2 border-borda bg-background transition-colors peer-checked:border-previsao peer-checked:bg-previsao peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-menta"
                />
                <span
                  aria-hidden
                  className="absolute top-1 left-1 h-5 w-5 bg-foreground/70 transition-transform peer-checked:translate-x-5 peer-checked:bg-white"
                />
              </span>
            </label>
          </section>

          {/* Cartões */}
          <section aria-labelledby="titulo-cartoes" className="flex flex-col gap-2">
            <h2 id="titulo-cartoes" className="font-pixel text-[15px] font-bold">
              Cartões
            </h2>
            <ul className="pixel-box flex flex-col gap-1 p-4">
              {cartoes.length === 0 ? (
                <li className="text-sm text-foreground/50">Nenhum cartão cadastrado.</li>
              ) : (
                cartoes.map((c) => (
                  <li key={c.id} className="flex flex-col gap-2 py-1">
                    {editandoId === c.id ? (
                      /* Edição inline: nome + dias da fatura em um formulário só */
                      <div className="flex flex-col gap-2 pixel-box--fina bg-background/60 p-3">
                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor={`editar-nome-${c.id}`}
                            className="font-pixel text-xs font-medium text-foreground/60"
                          >
                            Nome
                          </label>
                          <input
                            id={`editar-nome-${c.id}`}
                            value={edicao.nome}
                            onChange={(e) => {
                              setEdicao({ ...edicao, nome: e.target.value });
                              setErro("");
                            }}
                            className={inputClasse}
                          />
                        </div>
                        <div className="flex flex-wrap items-end gap-2">
                          <div className="w-28">
                            <label
                              htmlFor={`editar-fechamento-${c.id}`}
                              className="font-pixel text-xs font-medium text-foreground/60"
                            >
                              Fecha dia
                            </label>
                            <input
                              id={`editar-fechamento-${c.id}`}
                              inputMode="numeric"
                              value={edicao.fechamento}
                              onChange={(e) =>
                                setEdicao({
                                  ...edicao,
                                  fechamento: e.target.value.replace(/\D/g, "").slice(0, 2),
                                })
                              }
                              placeholder="1–31"
                              className={inputDiaClasse}
                            />
                          </div>
                          <div className="w-28">
                            <label
                              htmlFor={`editar-vencimento-${c.id}`}
                              className="font-pixel text-xs font-medium text-foreground/60"
                            >
                              Vence dia
                            </label>
                            <input
                              id={`editar-vencimento-${c.id}`}
                              inputMode="numeric"
                              value={edicao.vencimento}
                              onChange={(e) =>
                                setEdicao({
                                  ...edicao,
                                  vencimento: e.target.value.replace(/\D/g, "").slice(0, 2),
                                })
                              }
                              placeholder="1–31"
                              className={inputDiaClasse}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={salvarEdicao}
                            className="pixel-botao pixel-box--fina botao-min shrink-0 bg-menta px-4 py-2.5 font-pixel text-sm font-semibold text-foreground"
                          >
                            Salvar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditandoId(null)}
                            className="botao-min shrink-0 px-3 py-2.5 font-pixel text-sm font-medium text-foreground/60 hover:text-foreground"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2">
                            <IconeBanco nome={c.nome} tamanho={24} />
                            <span className="truncate text-[15px]">{c.nome}</span>
                          </span>
                          <span className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              onClick={() => abrirEdicao(c.id)}
                              aria-label={`Editar ${c.nome}`}
                              className="botao-min px-2 text-foreground/50 hover:text-foreground"
                            >
                              <Pencil aria-hidden className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => aoRemoverCartao(c.id, c.nome)}
                              aria-label={`Remover ${c.nome}`}
                              className="botao-min px-2 text-foreground/40 hover:text-despesa"
                            >
                              <Trash aria-hidden className="h-4 w-4" />
                            </button>
                          </span>
                        </div>
                        {(c.diaFechamento || c.diaVencimento) && (
                          <p className="flex flex-wrap gap-1.5 text-xs text-foreground/50">
                            {c.diaFechamento && (
                              <span className="pixel-box--fina bg-previsao/10 px-2 py-0.5 font-medium text-previsao">
                                fecha dia {c.diaFechamento}
                              </span>
                            )}
                            {c.diaVencimento && (
                              <span className="pixel-box--fina bg-despesa/10 px-2 py-0.5 font-medium text-despesa">
                                vence dia {c.diaVencimento}
                              </span>
                            )}
                          </p>
                        )}
                      </>
                    )}
                  </li>
                ))
              )}
            </ul>

            {/* Cadastro: nome + dias da fatura no ato */}
            <div className="pixel-box flex flex-col gap-2 p-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="novo-cartao" className="font-pixel text-sm font-medium">
                  Novo cartão
                </label>
                <input
                  id="novo-cartao"
                  aria-label="Nome do novo cartão"
                  value={novo.nome}
                  onChange={(e) => {
                    setNovo({ ...novo, nome: e.target.value });
                    setErro("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      aoAdicionarCartao();
                    }
                  }}
                  placeholder="Ex.: Nubank"
                  className={inputClasse}
                />
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <div className="w-28">
                  <label
                    htmlFor="novo-fechamento"
                    className="block pb-1 font-pixel text-xs font-medium text-foreground/60"
                  >
                    Fecha dia
                  </label>
                  <input
                    id="novo-fechamento"
                    inputMode="numeric"
                    value={novo.fechamento}
                    onChange={(e) =>
                      setNovo({ ...novo, fechamento: e.target.value.replace(/\D/g, "").slice(0, 2) })
                    }
                    placeholder="1–31"
                    aria-label="Dia de fechamento da fatura"
                    className={inputDiaClasse}
                  />
                </div>
                <div className="w-28">
                  <label
                    htmlFor="novo-vencimento"
                    className="block pb-1 font-pixel text-xs font-medium text-foreground/60"
                  >
                    Vence dia
                  </label>
                  <input
                    id="novo-vencimento"
                    inputMode="numeric"
                    value={novo.vencimento}
                    onChange={(e) =>
                      setNovo({ ...novo, vencimento: e.target.value.replace(/\D/g, "").slice(0, 2) })
                    }
                    placeholder="1–31"
                    aria-label="Dia de vencimento da fatura"
                    className={inputDiaClasse}
                  />
                </div>
                <button
                  type="button"
                  onClick={aoAdicionarCartao}
                  className="pixel-botao pixel-box--fina botao-min shrink-0 bg-menta px-4 py-2.5 font-pixel text-sm font-semibold text-foreground"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </section>

          {/* Backup */}
          <section aria-labelledby="titulo-backup" className="flex flex-col gap-2">
            <h2 id="titulo-backup" className="font-pixel text-[15px] font-bold">
              Backup
            </h2>
            <p className="text-xs text-foreground/50">
              Seus dados ficam só neste aparelho. Exporte de tempos em tempos para não
              perder nada ao trocar de celular.
              {ultimo
                ? ` Último backup: ${ultimo.toLocaleDateString("pt-BR")}.`
                : " Você ainda não exportou nenhum backup."}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={baixarBackup}
                className={`${botaoAcao} bg-previsao text-white`}
              >
                <Download aria-hidden className="h-4 w-4" />
                Exportar
              </button>
              <button
                type="button"
                onClick={() => inputArquivo.current?.click()}
                className={`${botaoAcao} bg-surface text-foreground/70`}
              >
                <Upload aria-hidden className="h-4 w-4" />
                Importar
              </button>
            </div>
            <input
              ref={inputArquivo}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Selecionar arquivo de backup"
              onChange={(e) => {
                const arquivo = e.target.files?.[0];
                if (arquivo) aoEscolherArquivo(arquivo);
              }}
            />

            {/* Confirmação de importação com resumo */}
            {previa && (
              <div
                role="alertdialog"
                aria-labelledby="importar-titulo"
                className="pixel-box flex flex-col gap-3 p-4 [--borda:var(--despesa)]"
              >
                <h3 id="importar-titulo" className="font-pixel text-[15px] font-bold text-despesa">
                  Substituir todos os dados?
                </h3>
                <p className="text-sm text-foreground/70">
                  O arquivo tem {previa.resumo.despesas} despesa(s), {previa.resumo.entradas}{" "}
                  entrada(s) e {previa.resumo.cartoes} cartão(ões). Importar{" "}
                  <strong>vai apagar os dados atuais</strong> deste aparelho.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={confirmarImportacao}
                    disabled={importando}
                    className="pixel-botao pixel-box--fina botao-min flex-1 bg-despesa px-4 py-2 font-pixel text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {importando ? "Importando…" : "Sim, importar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrevia(null)}
                    disabled={importando}
                    className="pixel-box--fina botao-min flex-1 bg-surface px-4 py-2 font-pixel text-sm font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </section>

          <p aria-live="polite" className="min-h-5 text-sm">
            {erro && <span className="text-despesa">{erro}</span>}
            {aviso && <span className="text-previsao">{aviso}</span>}
          </p>
        </div>
      </main>
      <Abas />
    </div>
  );
}
