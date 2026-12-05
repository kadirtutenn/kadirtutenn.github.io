import { EVIDENCE_LABEL, STATUS_LABEL } from "./util";

export function StatusBadge({ status }: { status: unknown }) {
  const s = String(status ?? "");
  if (!STATUS_LABEL[s]) return null;
  return (
    <span className="badge status-badge" data-status={s}>
      {STATUS_LABEL[s]}
    </span>
  );
}

export function EvidenceBadge({ level }: { level: unknown }) {
  const e = EVIDENCE_LABEL[String(level ?? "")];
  if (!e) return null;
  return (
    <span className="badge evidence-badge" data-evidence={String(level)} title={e.help}>
      {e.label}
    </span>
  );
}

export function EvidenceLegend() {
  return (
    <details className="legend">
      <summary>What the evidence levels mean</summary>
      <dl className="deflist">
        {Object.entries(EVIDENCE_LABEL).map(([k, v]) => (
          <div key={k}>
            <dt>
              <EvidenceBadge level={k} />
            </dt>
            <dd>{v.help}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export function PairsTable({ caption, rows, head }: { caption: string; rows: { label: string; value: string }[]; head: [string, string] }) {
  if (!rows.length) return null;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{head[0]}</th>
            <th scope="col">{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r.label}</th>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="empty-state">{children}</p>;
}
