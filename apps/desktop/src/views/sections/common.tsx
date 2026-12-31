import type { ReactNode } from 'react';
import { Icon } from '../../components/ui';

export interface SectionProps {
  activeId: string | null;
  setActiveId: (id: string | null) => void;
}

export function Head({ title, sub, action }: { title: string; sub: string; action?: ReactNode }) {
  return (
    <div className="center-head">
      <div>
        <h1 className="page-title">{title}</h1>
        <p>{sub}</p>
      </div>
      {action}
    </div>
  );
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="btn" onClick={onClick}>
      {Icon.plus()}
      {label}
    </button>
  );
}
