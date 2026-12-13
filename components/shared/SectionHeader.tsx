type SectionHeaderProps = {
  title: string;
  action?: string;
  onAction?: () => void;
};

export default function SectionHeader({
  title,
  action,
  onAction,
}: SectionHeaderProps) {
  return (
    <div className="flex min-w-0 max-w-full items-center justify-between gap-3">
      <h2 className="type-title min-w-0 truncate">{title}</h2>
      {action ? (
        onAction ? (
          <button
            className="soft-chip type-meta shrink-0"
            onClick={onAction}
            type="button"
          >
            {action}
          </button>
        ) : (
          <span className="type-meta shrink-0">{action}</span>
        )
      ) : null}
    </div>
  );
}
