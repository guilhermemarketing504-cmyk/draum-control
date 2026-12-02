import Link from "next/link";
import { listStoreProducts, storePromotions, featuredCards, type StoreCard, type StorePromo } from "@/server/store";
import { storeClock } from "./vip";
import { natal } from "./natal";
import { Carousel } from "./carousel";
import { Countdown } from "./countdown";
import { LeadForm } from "./lead-form";
import { getSettings } from "@/server/core";
import { storeDeliveryDate } from "@/server/store";
import { CATEGORIES } from "@/server/products";
import { brl } from "@/lib/format";

export const dynamic = "force-dynamic";

const cat0 = (sp: { cat?: string }) => !!sp.cat;
const dayMonth = (iso: string | null) => iso ? new Date(iso + "T12:00:00Z").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" }) : "";

export default async function Loja({ searchParams }: { searchParams: Promise<{ tipo?: string; cat?: string }> }) {
  const sp = await searchParams;
  const tipo = ["pronta", "encomenda", "novos"].includes(sp.tipo ?? "") ? sp.tipo! : "todos";
  const now = await storeClock();
  const [all, s, promos] = await Promise.all([listStoreProducts(false, now), getSettings(), storePromotions()]);
  const delivery = dayMonth(storeDeliveryDate(now, s));
  const promoHero = heroCopy(promos, false, now);
  const xmas = natal(now);
  const filtered = tipo !== "todos" || !!sp.cat;
  const withImg = all.filter((p) => p.image);
  const launches = withImg.filter((p) => p.isNew);
  // looks completos (conjuntos, macaquinhos, macacões) puxam a vitrine; peças avulsas vêm depois, sempre do mais novo ao mais antigo
  const LOOKS = ["conjuntos", "macaquinhos", "macacoes"];
  const looksFirst = (xs: StoreCard[]) => [...xs.filter((p) => LOOKS.includes(p.category)), ...xs.filter((p) => !LOOKS.includes(p.category))];
  const newest = looksFirst(launches.length >= 4 ? launches : withImg).slice(0, 16);
  const ready = looksFirst(withImg.filter((p) => p.hasPronta)).slice(0, 16);
  const gifts = looksFirst(withImg.filter((p) => (p.promoPrice ?? p.price) <= 150)).slice(0, 16);
  const byType = all.filter((p) => tipo === "todos" || (tipo === "novos" ? p.isNew : tipo === "pronta" ? p.hasPronta : p.hasPre && !p.hasPronta));
  const cats = [...new Set(all.map((p) => p.category))];
  const cat = sp.cat && cats.includes(sp.cat) ? sp.cat : null;
  const list = cat ? byType.filter((p) => p.category === cat) : byType;
  const href = (t: string, c?: string | null) => `/loja?${new URLSearchParams({ ...(t !== "todos" ? { tipo: t } : {}), ...(c ? { cat: c } : {}) })}#colecao`;
  const catCover = (c: string) => withImg.find((p) => p.category === c)?.image ?? null;

  return (
    <div>
      {promoHero.kind === "bf"
        ? <Hero hero={promoHero} delivery={delivery} whatsapp={s.store.whatsapp} now={now.toISOString()} />
        : <NatalHero xmas={xmas} pics={newest.slice(0, 2)} now={now.toISOString()} delivery={delivery} />}

      {!filtered && (
        <>
          <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-10">
            <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {cats.map((c) => (
                <Link key={c} href={href("todos", c)} className="group shrink-0 w-[112px] sm:w-[132px]">
                  <div className="aspect-square bg-sand/50 overflow-hidden rounded-full">
                    {catCover(c) && <img src={catCover(c)!} alt="" loading="lazy" className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />}
                  </div>
                  <div className="text-center text-[12.5px] mt-2 group-hover:underline underline-offset-4">{CATEGORIES[c]?.label ?? c}</div>
                </Link>
              ))}
            </div>
          </section>

          {newest.length >= 3 && (
            <Rail id="lancamentos" eyebrow="Acabou de chegar" title="Lançamentos" more={href("novos")} items={newest} delivery={delivery} />
          )}
          {ready.length >= 3 && (
            <Rail eyebrow={xmas.beforeCutoff ? "Garantido antes do Natal" : "Chega mais rápido"} title="Pronta-entrega" more={href("pronta")} items={ready} delivery={delivery} />
          )}
          {gifts.length >= 3 && (
            <Rail eyebrow="Para presentear" title="Presentes até R$ 150" items={gifts} delivery={delivery} />
          )}
        </>
      )}

      <div id="colecao" className="scroll-mt-28 mt-14 sticky top-[93px] md:top-16 z-20 bg-offwhite/95 backdrop-blur border-y border-line">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-3 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex gap-1 overflow-x-auto -mx-1 px-1 [scrollbar-width:none]">
            {[["todos", "Tudo"], ["novos", "Lançamentos"], ["pronta", "Pronta-entrega"], ["encomenda", "Sob encomenda"]].map(([k, l]) => (
              <Link key={k} href={href(k, cat)} className={`shrink-0 h-8 px-3.5 inline-flex items-center rounded-sm text-[12.5px] border ${tipo === k ? "bg-mineral text-offwhite border-mineral" : "border-line hover:border-stone"}`}>{l}</Link>
            ))}
          </div>
          {cats.length > 1 && (
            <div className="flex gap-4 overflow-x-auto text-[12.5px] -mx-1 px-1">
              <Link href={href(tipo)} className={!cat ? "text-mineral underline underline-offset-4 decoration-stone" : "text-muted hover:text-mineral"}>Todas</Link>
              {cats.map((c) => (
                <Link key={c} href={href(tipo, c)} className={`whitespace-nowrap ${cat === c ? "text-mineral underline underline-offset-4 decoration-stone" : "text-muted hover:text-mineral"}`}>{CATEGORIES[c]?.label ?? c}</Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        {!list.length ? (
          <div className="py-24 text-center text-espresso">
            <p className="font-display text-[22px]">Novidades chegando.</p>
            <p className="mt-2 text-[13px] text-muted">Nenhuma peça disponível nesta seleção agora.</p>
          </div>
        ) : (
          <Shelf
            title={tipo === "novos" ? "Lançamentos" : tipo === "pronta" ? "Pronta-entrega" : tipo === "encomenda" ? "Sob encomenda" : cat ? (CATEGORIES[cat]?.label ?? cat) : "Toda a coleção"}
            note={tipo === "encomenda" ? `Peça agora e receba na terça ${delivery}, com entrega grátis em Belém.` : "Das novidades para as clássicas. Entrega grátis em Belém toda terça."}
            items={list} delivery={delivery} />
        )}
      </div>

      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 mt-20">
        <div className="border border-line bg-paper p-6 sm:p-10 grid lg:grid-cols-[1fr_1.4fr] gap-8 items-center">
          <div>
            <div className="label mb-3">Lista DRAUM</div>
            <h2 className="font-display text-[24px] sm:text-[28px] leading-tight">Seja a primeira a saber.</h2>
            <p className="text-[13px] text-espresso mt-2">Lançamentos, reposições e ofertas antes de todo mundo, no seu WhatsApp.</p>
          </div>
          <LeadForm mode="news" />
        </div>
      </section>
    </div>
  );
}

function Rail({ id, eyebrow, title, more, items, delivery }: { id?: string; eyebrow: string; title: string; more?: string; items: StoreCard[]; delivery: string }) {
  return (
    <section id={id} className="pt-12 sm:pt-16 scroll-mt-28">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 flex items-end justify-between gap-4 mb-5">
        <div>
          <div className="label mb-2 !text-gold-ink">{eyebrow}</div>
          <h2 className="font-display text-[26px] sm:text-[34px] leading-none">{title}</h2>
        </div>
        {more && <Link href={more} className="text-[12.5px] underline underline-offset-4 decoration-stone whitespace-nowrap">Ver todos</Link>}
      </div>
      <Carousel>
        {items.map((p) => (
          <div key={p.id} data-slide className="snap-start shrink-0 w-[62vw] sm:w-[260px] lg:w-[280px]">
            <Card p={p} delivery={delivery} />
          </div>
        ))}
      </Carousel>
    </section>
  );
}

function NatalHero({ xmas, pics, now, delivery }: { xmas: ReturnType<typeof natal>; pics: StoreCard[]; now: string; delivery: string }) {
  return (
    <section className="bg-pine text-offwhite overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-10 sm:py-14 grid gap-10 lg:grid-cols-[1.15fr_1fr] items-center">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4 text-gold" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" /></svg>
            <span className="font-mono text-[10.5px] tracking-[0.2em] uppercase text-gold">{xmas.season ? "Natal DRAUM" : "Coleção DRAUM"}</span>
          </div>
          <h1 className="bf-giant text-[15vw] sm:text-[88px] lg:text-[104px]">
            <span className="block">{xmas.season ? "Natal em" : "Feito pro"}</span>
            <span className="block text-gold">movimento</span>
          </h1>
          <p className="mt-6 text-[16px] sm:text-[18px] leading-snug max-w-[520px] text-offwhite/90">
            {xmas.beforeCutoff
              ? `Presentes que acompanham cada treino. Peça até ${xmas.cutoffLabel}, e a gente entrega em Belém na terça, ${xmas.deliveryDay}, antes do Natal.`
              : "Activewear premium de Belém, do treino ao fim de semana. Lançamentos toda semana."}
          </p>
          {xmas.beforeCutoff && (
            <div className="mt-8"><Countdown to={xmas.cutoff.toISOString()} label="Últimos pedidos para chegar antes do Natal" serverNow={now} /></div>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#lancamentos" className="h-12 px-6 inline-flex items-center bg-offwhite text-mineral text-[13px] tracking-wide">Ver lançamentos</a>
            <Link href="/loja?tipo=pronta#colecao" className="h-12 px-6 inline-flex items-center border border-offwhite/40 text-[13px] tracking-wide hover:border-offwhite">Pronta-entrega</Link>
          </div>
          <p className="mt-5 text-[12px] text-offwhite/60">Entrega grátis em Belém toda terça · Pix ou cartão no site</p>
        </div>
        {pics.length === 2 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {pics.map((p, i) => (
              <Link key={p.id} href={`/loja/${p.slug}`} className={`group block ${i === 1 ? "mt-10 sm:mt-16" : ""}`}>
                <div className="relative aspect-[3/4] overflow-hidden bg-grafite">
                  <img src={p.image!} alt={p.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  <span className="absolute left-2 top-2 bg-gold text-mineral font-mono text-[9.5px] tracking-[0.12em] uppercase px-2 py-1">Novo</span>
                </div>
                <div className="pt-2 flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="truncate">{p.name}</span><span className="num text-offwhite/80">{brl(p.promoPrice ?? p.price)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Shelf({ title, note, items, delivery }: { title: string; note: string; items: StoreCard[]; delivery: string }) {
  return (
    <section className="pt-12">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h2 className="font-display text-[24px] sm:text-[28px]">{title}</h2>
          <p className="text-[12.5px] text-muted mt-1 max-w-[520px]">{note}</p>
        </div>
        <span className="label">{items.length} {items.length === 1 ? "peça" : "peças"}</span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
        {items.map((p) => <Card key={p.id} p={p} delivery={delivery} />)}
      </div>
    </section>
  );
}

function Card({ p, delivery, big = false }: { p: StoreCard; delivery: string; big?: boolean }) {
  const price = p.promoPrice ?? p.price;
  const off = p.promoPct ?? (p.promoPrice != null && p.price > 0 ? Math.round((1 - p.promoPrice / p.price) * 100) : null);
  return (
    <Link href={`/loja/${p.slug}`} className="group block">
      <div className="relative aspect-[3/4] bg-sand/50 overflow-hidden">
        {p.image
          ? <img src={p.image} alt={p.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          : <div className="absolute inset-0 flex items-center justify-center label">DRAUM</div>}
        {off != null && off > 0 && (
          <div className="absolute left-0 bottom-0 bg-mineral text-offwhite px-2.5 py-2 text-center leading-none">
            <div className={`bf-giant ${big ? "text-[28px] sm:text-[32px]" : "text-[22px] sm:text-[26px]"}`}>-{off}%</div>
          </div>
        )}
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {p.isNew && <span className="bg-pine text-gold font-mono text-[9.5px] tracking-[0.12em] uppercase px-2 py-1">Novo</span>}
          {p.unique && <span className="bg-mineral text-offwhite font-mono text-[9.5px] tracking-[0.12em] uppercase px-2 py-1">Peça única</span>}
          {p.hasPronta && !p.unique && <span className="bg-offwhite/95 text-mineral font-mono text-[9.5px] tracking-[0.12em] uppercase px-2 py-1">Pronta-entrega</span>}
          {!p.hasPronta && <span className="bg-offwhite/95 text-espresso font-mono text-[9.5px] tracking-[0.12em] uppercase px-2 py-1">Sob encomenda</span>}
        </div>
      </div>
      <div className="pt-3 space-y-1">
        <div className="text-[13.5px] leading-snug group-hover:underline underline-offset-4 decoration-stone">{p.name}</div>
        {off != null && off > 0 ? (
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-[12.5px] text-muted num line-through decoration-[1.5px] decoration-[#B23A2E]">de {brl(p.price)}</span>
              <span className="text-[10.5px] font-semibold num bg-ok text-offwhite px-1.5 py-0.5 leading-none">-{off}%</span>
            </div>
            <div className={`${big ? "text-[22px] sm:text-[24px]" : "text-[19px] sm:text-[21px]"} font-semibold num tracking-tight leading-tight`}>por {brl(price)}</div>
          </div>
        ) : <div className="text-[15px] num">{brl(price)}</div>}
        <div className="text-[11.5px] text-ok">Chega grátis terça {delivery}</div>
        <div className="flex items-center gap-2 pt-0.5">
          <div className="flex -space-x-0.5">
            {p.colors.slice(0, 6).map((c) => (
              <span key={c.name} title={c.name} className="w-3 h-3 rounded-full border border-offwhite ring-1 ring-line" style={{ background: c.hex ?? "#A89C8B" }} />
            ))}
          </div>
          {p.colors.length > 6 && <span className="text-[11px] text-muted">+{p.colors.length - 6}</span>}
          <span className="text-[11px] text-muted ml-auto">{p.sizes.join(" · ")}</span>
        </div>
      </div>
    </Link>
  );
}

const fmtDay = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Belem" });
const lastDay = (p: StorePromo) => fmtDay(new Date(p.endsAt.getTime() - 60_000));
const fmtHour = (d: Date) => { const h = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Belem" }); return h.endsWith(":00") ? `${Number(h.slice(0, 2))}h` : h; };
const fmtWhen = (d: Date) => `${fmtDay(d)} às ${fmtHour(d)}`;

interface HeroCopy { kind: "bf" | "vip" | "normal"; eyebrow: string; giant?: [string, string]; title?: string; text: string; pitch?: string; countdown?: { to: string; label: string } }

/** Abertura em período de promoção da loja (ex.: Black Friday). Fora disso, a abertura é a de Natal/coleção. */
function heroCopy(promos: StorePromo[], _isVip: boolean, now: Date): HeroCopy {
  const pub = promos.find((p) => !p.requiresVip);
  if (pub && now <= pub.endsAt && now >= new Date(pub.startsAt.getTime() - 3 * 86400_000)) {
    const live = now >= pub.startsAt;
    return { kind: "bf", eyebrow: live ? `${pub.name} · até ${lastDay(pub)}` : pub.name, giant: ["Black", "Friday"],
      text: live ? `${pub.pct}% OFF em todas as peças até ${lastDay(pub)}.` : `${pub.pct}% OFF em tudo, de ${fmtDay(pub.startsAt)} a ${lastDay(pub)}.`,
      countdown: live ? undefined : { to: pub.startsAt.toISOString(), label: "Começa em" } };
  }
  return { kind: "normal", eyebrow: "", text: "" };
}

function Hero({ hero, delivery, whatsapp, now }: { hero: HeroCopy; delivery: string; whatsapp: string; now: string }) {
  const deliveryLine = <>Entrega grátis em Belém toda terça.</>;
  if (hero.kind === "normal") {
    return (
      <section className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-8">
        <div className="label mb-4">{hero.eyebrow}</div>
        <h1 className="font-display text-[34px] sm:text-[52px] leading-[1.02] max-w-[820px]">{hero.title}</h1>
        <div className="vao max-w-[420px] mt-8" />
        <p className="mt-6 text-[14px] text-espresso max-w-[600px]">{hero.text}</p>
      </section>
    );
  }
  return (
    <section className="bf-band overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-10 sm:pb-14">
        <div className="font-mono text-[10.5px] tracking-[0.18em] uppercase opacity-60 mb-6">{hero.eyebrow}</div>
        <h1 className={`bf-giant ${Math.max(...hero.giant!.map((w) => w.length)) > 7 ? "text-[10.5vw] lg:text-[124px]" : "text-[19vw] sm:text-[15vw] lg:text-[176px]"}`}>
          <span className="block">{hero.giant![0]}</span>
          <span className="block">{hero.giant![1]}</span>
        </h1>
        {hero.countdown && (
          <div className="mt-8"><Countdown to={hero.countdown.to} label={hero.countdown.label} serverNow={now} /></div>
        )}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr] items-end">
          <div className="space-y-3">
            <p className="text-[17px] sm:text-[19px] leading-snug max-w-[560px]">{hero.text}</p>
            <p className="text-[12.5px] opacity-60 max-w-[520px]">{deliveryLine}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
