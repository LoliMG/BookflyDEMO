import { STATUSES } from '../../data/statuses';

export function StatusBadge({ status, className = '' }) {
  const { label, badge } = STATUSES[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${badge} ${className}`}>{label}</span>;
}
