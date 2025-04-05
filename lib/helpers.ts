export function domainJoin(parts: (string | undefined)[]) {
  return parts.filter(n => n).join('.')
}

export function withoutPeriods(s: string) {
    return s.replace(new RegExp(/\./g), '')
}