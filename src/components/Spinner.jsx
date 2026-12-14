import "./Spinner.css";

export default function Spinner({ message = "Loading..." }) {
  return (
    <div className="spinner-container" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true"></div>
      <p className="spinner-text">{message}</p>
    </div>
  );
}
