import Icon from "../../../icons/Icon.jsx";
import "./SearchInput.css";

export default function SearchInput({ value, onChange, placeholder = "Search...", className = "" }) {
  return (
    <div className={`search-input ${className}`.trim()}>
      <Icon name="search" size={16} />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-label={placeholder}
      />
      {value ? (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search">
          <Icon name="close" size={14} />
        </button>
      ) : null}
    </div>
  );
}
