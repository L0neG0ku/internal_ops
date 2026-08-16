import Card from "../Card/Card.jsx";
import Icon from "../../../icons/Icon.jsx";
import SearchInput from "../SearchInput/SearchInput.jsx";
import FilterSelect from "../FilterSelect/FilterSelect.jsx";
import "./FilterBar.css";

/**
 * Search + filter row shared by every list page.
 * `filters` = [{ key, label, value, options, icon }]
 */
export default function FilterBar({
  query,
  onQueryChange,
  searchPlaceholder,
  filters = [],
  onFilterChange,
  onReset,
  extra,
}) {
  return (
    <Card className="filter-bar">
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder={searchPlaceholder}
        className="filter-bar__search"
      />

      <div className="filter-bar__row">
        {filters.map((filter) => (
          <FilterSelect
            key={filter.key}
            label={filter.label}
            value={filter.value}
            options={filter.options}
            icon={filter.icon}
            onChange={(value) => onFilterChange(filter.key, value)}
          />
        ))}

        {extra}

        <button type="button" className="filter-bar__reset" onClick={onReset}>
          <Icon name="rotateCcw" size={15} />
          Reset
        </button>
      </div>
    </Card>
  );
}
