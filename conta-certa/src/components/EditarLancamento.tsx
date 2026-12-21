"use client";

import { useEffect, useState } from "react";
import { Barcode, CreditCard, Plus, QrCode, Trash } from "pixelarticons/react";
import { CampoValor } from "@/components/CampoValor";
import { IconeBanco } from "@/components/IconeBanco";
import { editarDespesa, editarEntrada, excluirDespesa, excluirEntrada } from "@/lib/repositorio";
import { formatarBRL } from "@/lib/dinheiro";
import { diaValido, nomeMes, somarMes } from "@/lib/mes";
import type { Cartao, Despesa, Entrada, Forma } from "@/lib/tipos";

const inputClasse =
  "botao-min pixel-box--fina w-full min-w-0 bg-campo px-4 py-2.5 text-[15px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-previsao";
const botaoPrimario =
  "pixel-botao pixel-box botao-min w-full bg-previsao px-4 py-3 font-pixel text-base font-semibold text-white hover:opacity-90 disabled:opacity-60";

interface EditarLancamentoProps {
  despesa: Despesa | null;
  entrada: Entrada | null;
  cartoes: Cartao[];
  onFechar: () => void;
}

/**
 * Painel inferior para editar ou excluir um lançamento. Para parcelas,
 * a edição vale para o grupo inteiro; excluir remove todas as parcelas.
 * O pai controla a montagem (renderiza só com item e usa `key` do id),
 * então o estado inicial vem das props sem precisar de efeito.
 */
export function EditarLancamento({ despesa, entrada, cartoes, onFechar }: EditarLancamentoProps) {
  const eDespesa = !!despesa;
  const item = despesa ?? entrada;
  if (!item) return null;

  return (
    <PainelEditar
      key={item.id}
      item={item}
      eDespesa={eDespesa}
      cartoes={cartoes}
      onFechar={onFechar}
    />
  );
}

interface PainelEditarProps {
  item: Despesa | Entrada;
  eDespesa: boolean;
  cartoes: Cartao[];
  onFechar: () => void;
}

function PainelEditar({ item, eDespesa, cartoes, onFechar }: PainelEditarProps) {
  const despesa = item as Despesa;
  const entrada = item as Entrada;
  const ehGrupo = !!(despesa.compraId || entrada.grupoId);
  const nParcelas = item.parcelas ?? 1;

  const [valorCentavos, setValorCentavos] = useState(item.valor);
  const [descricao, setDescricao] = useState(item.descricao);
  const [mes, setMes] = useState(item.mes);
  const [forma, setForma] = useState<Forma>(despesa.forma ?? "pix");
  const [cartaoId, setCartaoId] = useState(despesa.cartaoId ?? "");
  // Vencimento do pagamento (dia 1–31), opcional.
  const [vencimento, setVencimento] = useState(despesa.vencimento ? String(despesa.vencimento) : "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  // Cartão escolhido: a fatura dele define o vencimento quando não há dia próprio.
  const cartaoEscolhido = cartoes.find((c) => c.id === cartaoId);
  const vencimentoDaFatura = forma === "cartao" ? cartaoEscolhido?.diaVencimento : undefined;

  // Bloqueia rolagem do fundo com o painel aberto.
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, []);

  // Fecha com Escape.
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") onFechar();
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [onFechar]);

  async function salvar() {
    if (salvando) return;
    if (valorCentavos <= 0) {
      setErro("Digite um valor maior que zero.");
      return;
    }
    if (!descricao.trim()) {
      setErro("Escreva uma descrição.");
      return;
    }
    if (eDespesa && forma === "cartao" && !cartaoId) {
      setErro("Escolha o cartão.");
      return;
    }
    const diaVencimento = vencimento ? Number(vencimento) : undefined;
    if (eDespesa && diaVencimento !== undefined && !diaValido(diaVencimento)) {
      setErro("O dia de vencimento deve ser entre 1 e 31.");
      return;
    }

    setSalvando(true);
    setErro("");
    try {
      if (eDespesa) {
        await editarDespesa(
          despesa.id,
          {
            descricao: descricao.trim(),
            valor: valorCentavos,
            mes,
            forma,
            ...(forma === "cartao" ? { cartaoId } : { cartaoId: undefined }),
            ...(diaVencimento !== undefined ? { vencimento: diaVencimento } : { vencimento: undefined }),
          },
          "todas"
        );
      } else {
        await editarEntrada(
          entrada.id,
          { descricao: descricao.trim(), valor: valorCentavos, mes },
          "todas"
        );
      }
      onFechar();
    } catch {
      setErro("Não foi possível salvar. Tente de novo.");
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    if (excluindo) return;
    setExcluindo(true);
    try {
      if (eDespesa) {
        await excluirDespesa(despesa.id, "todas");
      } else {
        await excluirEntrada(entrada.id, "todas");
      }
      onFechar();
    } catch {
      setErro("Não foi possível excluir. Tente de novo.");
      setExcluindo(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={onFechar}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={eDespesa ? "Editar despesa" : "Editar entrada"}
        onClick={(e) => e.stopPropagation()}
        className="pixel-box max-h-[85dvh] w-full max-w-md overflow-y-auto bg-background px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 bg-foreground/15" aria-hidden />
        <div className="flex items-center gap-2 pb-3">
          <span
            className={`pixel-box--fina flex h-8 w-8 shrink-0 items-center justify-center ${
              eDespesa ? "bg-despesa/10 text-despesa" : "bg-entrada/10 text-entrada"
            }`}
            aria-hidden
          >
            {eDespesa ? (
              <CreditCard aria-hidden className="h-4 w-4" />
            ) : (
              <Plus aria-hidden className="h-4 w-4" />
            )}
          </span>
          <h2 className="font-pixel text-lg font-bold">
            {eDespesa ? "Editar despesa" : "Editar entrada"}
          </h2>
        </div>

        <div className="flex flex-col gap-4 pb-4">
          {ehGrupo && (
            <p className="pixel-box--fina bg-menta/15 px-4 py-2 text-sm text-previsao">
              Grupo de {nParcelas}x — as mudanças valem para todas as parcelas.
            </p>
          )}

          <CampoValor
            id="editar-valor"
            label={ehGrupo ? "Valor de cada parcela" : "Valor"}
            centavos={valorCentavos}
            onCentavos={(c) => {
              setValorCentavos(c);
              setErro("");
            }}
            disabled={salvando || excluindo}
            erro={!!erro && valorCentavos <= 0 ? erro : undefined}
            descricao={
              ehGrupo ? `Total do grupo: ${formatarBRL(valorCentavos * nParcelas)}` : undefined
            }
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="editar-descricao" className="font-pixel text-sm font-medium">
              Descrição
            </label>
            <input
              id="editar-descricao"
              autoComplete="off"
              maxLength={80}
              disabled={salvando || excluindo}
              value={descricao}
              onChange={(e) => {
                setDescricao(e.target.value);
                setErro("");
              }}
              className={inputClasse}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="editar-mes" className="font-pixel text-sm font-medium">
              Mês da {ehGrupo ? "primeira parcela" : eDespesa ? "pagamento" : "recebimento"}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={salvando || excluindo}
                onClick={() => setMes(somarMes(mes, -1))}
                aria-label="Mês anterior"
                className="botao-min shrink-0 px-1 text-foreground/70 hover:text-foreground"
              >
                <span aria-hidden className="text-xl">
                  ‹
                </span>
              </button>
              <input
                id="editar-mes"
                readOnly
                disabled={salvando || excluindo}
                value={nomeMes(mes)}
                aria-readonly="true"
                className={`${inputClasse} min-w-0 flex-1 text-center`}
              />
              <button
                type="button"
                disabled={salvando || excluindo}
                onClick={() => setMes(somarMes(mes, 1))}
                aria-label="Próximo mês"
                className="botao-min shrink-0 px-1 text-foreground/70 hover:text-foreground"
              >
                <span aria-hidden className="text-xl">
                  ›
                </span>
              </button>
            </div>
          </div>

          {/* Vencimento opcional do pagamento (cartão segue a fatura) */}
          {eDespesa && vencimentoDaFatura && !vencimento ? (
            <p className="pixel-box--fina bg-menta/15 px-4 py-2 text-sm text-previsao">
              Vence junto com a fatura do {cartaoEscolhido?.nome}, dia{" "}
              {vencimentoDaFatura} (definido em Ajustes).
            </p>
          ) : (
            eDespesa && (
              <div className="flex flex-col gap-1">
                <label htmlFor="editar-vencimento" className="font-pixel text-sm font-medium">
                  Vence no dia <span className="font-normal text-foreground/50">(opcional)</span>
                </label>
                <input
                  id="editar-vencimento"
                  inputMode="numeric"
                  disabled={salvando || excluindo}
                  value={vencimento}
                  onChange={(e) => {
                    setVencimento(e.target.value.replace(/\D/g, "").slice(0, 2));
                    setErro("");
                  }}
                  placeholder="1–31"
                  className={`${inputClasse} w-24`}
                />
                {vencimento && vencimentoDaFatura ? (
                  <p className="text-xs text-foreground/50">
                    Este dia vale só para esta conta; a fatura do {cartaoEscolhido?.nome} vence dia{" "}
                    {vencimentoDaFatura}.
                  </p>
                ) : null}
              </div>
            )
          )}

          {eDespesa && (
            <fieldset className="flex flex-col gap-2">
              <legend className="font-pixel text-sm font-medium">Pagou com</legend>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["pix", "Pix", <QrCode key="pix" aria-hidden className="h-5 w-5" />],
                    ["boleto", "Boleto", <Barcode key="boleto" aria-hidden className="h-5 w-5" />],
                    ["cartao", "Cartão", <CreditCard key="cartao" aria-hidden className="h-5 w-5" />],
                  ] as const
                ).map(([f, rotulo, icone]) => (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={forma === f}
                    disabled={salvando || excluindo}
                    onClick={() => {
                      setForma(f);
                      setErro("");
                    }}
                    className={`botao-min pixel-box--fina flex flex-col items-center justify-center gap-1 px-3 py-2.5 font-pixel text-xs font-semibold ${
                      forma === f
                        ? "bg-previsao text-white"
                        : "bg-campo text-foreground/70"
                    }`}
                  >
                    {icone}
                    {rotulo}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {eDespesa && forma === "cartao" && (
            <div className="flex flex-col gap-1">
              <label htmlFor="editar-cartao" className="font-pixel text-sm font-medium">
                Cartão
              </label>
              <div className="flex min-w-0 items-center gap-2">
                {(() => {
                  const c = cartoes.find((x) => x.id === cartaoId);
                  return c ? (
                    <IconeBanco nome={c.nome} tamanho={36} className="shrink-0" />
                  ) : null;
                })()}
                <select
                  id="editar-cartao"
                  disabled={salvando || excluindo}
                  value={cartaoId}
                  onChange={(e) => {
                    setCartaoId(e.target.value);
                    setErro("");
                  }}
                  className={inputClasse}
                >
                  <option value="">Selecione…</option>
                  {cartoes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <p aria-live="polite" className="min-h-5 text-sm text-despesa">
            {erro}
          </p>

          <button
            type="button"
            onClick={salvar}
            disabled={salvando || excluindo}
            className={botaoPrimario}
          >
            {salvando ? (
              <span className="inline-flex items-center gap-1">
                Salvando
                <span className="pontinhos" aria-hidden>
                  <span />
                  <span />
                  <span />
                </span>
              </span>
            ) : (
              "Salvar"
            )}
          </button>

          {/* Excluir com confirmação em duas etapas */}
          {confirmando ? (
            <div className="pixel-box--fina flex flex-col gap-2 bg-despesa/5 p-3 [--borda:var(--despesa)]">
              <p className="text-sm font-medium text-despesa">
                {ehGrupo
                  ? `Excluir todas as ${nParcelas} parcelas de "${descricao}"?`
                  : `Excluir "${descricao}"?`}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={excluir}
                  disabled={excluindo}
                  className="pixel-botao pixel-box--fina botao-min flex-1 bg-despesa px-4 py-2 font-pixel text-sm font-semibold text-white disabled:opacity-60"
                >
                  {excluindo ? "Excluindo…" : "Sim, excluir"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmando(false)}
                  disabled={excluindo}
                  className="pixel-box--fina botao-min flex-1 bg-surface px-4 py-2 font-pixel text-sm font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmando(true)}
              disabled={salvando || excluindo}
              className="botao-min flex w-full items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-despesa hover:bg-despesa/10 disabled:opacity-60"
            >
              <Trash aria-hidden className="h-4 w-4" />
              Excluir {ehGrupo ? "todas as parcelas" : ""}
            </button>
          )}

          <button
            type="button"
            onClick={onFechar}
            className="botao-min w-full px-4 py-2 text-sm font-medium text-foreground/60 hover:text-foreground"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
