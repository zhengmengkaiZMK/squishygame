export function formatCode(code: string) {
  return code.replace(/(.{4})(?=.)/g, '$1 ');
}

export function normalizeCode(value: string) {
  return value
    .toUpperCase()
    .replace(/[\s-]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}
