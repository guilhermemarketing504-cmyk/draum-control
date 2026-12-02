/** Campanha de Natal: último pedido que ainda chega antes do Natal (corte de sexta 12h → entrega na terça antes do dia 25). */
export function natal(now: Date) {
  const y = Number(now.toLocaleDateString("en-CA", { timeZone: "America/Belem" }).slice(0, 4));
  // última terça-feira até 24/12
  let d = 24;
  while (new Date(Date.UTC(y, 11, d, 12)).getUTCDay() !== 2) d--;
  const delivery = new Date(Date.UTC(y, 11, d, 12));
  const cutoff = new Date(Date.UTC(y, 11, d - 4, 15)); // sexta anterior, 12h em Belém (UTC-3)
  const season = now < new Date(Date.UTC(y, 11, 26, 3)) && now >= new Date(Date.UTC(y, 10, 30, 3)); // de 30/11 a 25/12
  const dm = (x: Date) => x.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
  return {
    season, beforeCutoff: season && now < cutoff,
    cutoff, cutoffLabel: `sexta, ${dm(cutoff)}, 12h`, cutoffDay: dm(cutoff), deliveryDay: dm(delivery),
  };
}
