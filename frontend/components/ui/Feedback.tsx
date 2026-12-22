export function LoadingState({ label }: { label: string }) {
  return <div className="shell py-16 text-muted">{label}</div>;
}

export function ErrorText({ message }: { message: string }) {
  if (!message) return null;
  return <p className="text-sm text-clay">{message}</p>;
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="card px-5 py-8 text-center text-muted">
      {message}
    </div>
  );
}
