/** Equipo de Apple (Team ID) en la salida de `codesign -dv`, o null si la firma es ad-hoc. */
export function teamOf(codesignOutput: string) {
  return /^TeamIdentifier=([A-Z0-9]{10})$/m.exec(codesignOutput)?.[1] ?? null;
}

/** Requisito de codesign: firmada con un certificado Developer ID de ese equipo. */
export function sameTeam(team: string) {
  return (
    '=anchor apple generic and certificate 1[field.1.2.840.113635.100.6.2.6] exists ' +
    `and certificate leaf[field.1.2.840.113635.100.6.1.13] exists and certificate leaf[subject.OU] = "${team}"`
  );
}
