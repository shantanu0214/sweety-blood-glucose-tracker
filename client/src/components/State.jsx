export const Loading = () => <div className="state" role="status"><span className="spinner" />Loading…</div>;
export const Empty = ({ children }) => <div className="state">{children}</div>;
export const ErrorState = ({ message, onRetry }) => (
  <div className="state error" role="alert">{message}<button onClick={onRetry}>Try again</button></div>
);
