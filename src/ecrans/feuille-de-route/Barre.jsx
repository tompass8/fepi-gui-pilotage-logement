export default function Barre({ valeur, libelle }) {
  return (
    <div className="barre" role="progressbar" aria-label={libelle} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valeur}>
      <div className="barre-remplie" style={{ width: `${valeur}%` }} />
    </div>
  );
}
