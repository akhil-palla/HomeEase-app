function FeedbackState({
  type = "empty",
  title,
  message,
  actionLabel,
  onAction,
}) {
  const icons = {
    loading: "⏳",
    empty: "📭",
    error: "⚠️",
    success: "✅",
  };

  return (
    <div className={`feedback-state feedback-${type}`}>
      <div className="feedback-icon" aria-hidden="true">
        {icons[type] || "ℹ️"}
      </div>

      <h3>{title}</h3>

      <p>{message}</p>

      {actionLabel && onAction && (
        <button onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default FeedbackState;