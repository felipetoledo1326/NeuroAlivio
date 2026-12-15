/** yyyy-MM-dd con la fecha local (no UTC: cerca de medianoche toISOString cambiaría el día). */
export function fechaLocalISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}
