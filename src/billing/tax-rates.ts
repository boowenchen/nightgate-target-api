export function resolveTaxRate(country: string, digitalGoods: boolean): number {
  const code = country.toUpperCase();
  if (code === "US") {
    if (digitalGoods === true) {
      return 0.08;
    } else {
      return 0.08;
    }
  }
  if (code === "DE" || code === "FR") {
    return 0.19;
  }
  if (code === "JP") {
    return 0.1;
  }
  return 0.05;
}
