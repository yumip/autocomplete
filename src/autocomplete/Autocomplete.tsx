import { forwardRef, useId, useState } from "react";
import SearchIcon from "../icons/SearchIcon";
import "./Autocomplete.css";
import CloseIcon from "../icons/CloseIcon";

type Props = {
  options: string[];

  value: string | null;
  onChange: (value: string | null) => void;
  onBlur?: () => void;
  name?: string;
  disabled?: boolean;
  id?: string;
  label?: string;
  ariaLabel?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  noResultsText?: string;
  loading?: boolean;
  loadingText?: string;
};

export const Autocomplete = forwardRef<HTMLInputElement, Props>(
  (props, ref) => {
    const {
      options,
      value,
      onChange,
      onBlur,
      name,
      disabled,
      id,
      label,
      placeholder = "Type to search...",
      error,
      noResultsText,
      loading,
      loadingText = "Loading...",
    } = props;

    const [filteredOptions, setFilteredOptions] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const reactId = useId();
    const inputId = id ?? `ac-${reactId}`;

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value;
      setIsOpen(true);
      setActiveIndex(-1);
      onChange(next);

      const trimmed = next.trim();
      if (!trimmed) {
        setFilteredOptions([]);
        return;
      }

      setFilteredOptions(
        options.filter((option) =>
          option.toLowerCase().includes(next.toLowerCase())
        )
      );
    };

    const handleSelect = (selected: string) => {
      setFilteredOptions([]);
      setActiveIndex(-1);
      onChange(selected);
      setIsOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        setIsOpen(true);
        setActiveIndex(filteredOptions.length ? 0 : -1);
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (filteredOptions.length === 0) return;
        setActiveIndex((i) =>
          Math.min(i < 0 ? 0 : i + 1, filteredOptions.length - 1)
        );
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (filteredOptions.length === 0) return;
        setActiveIndex((i) => Math.max(i - 1, 0));
      }

      if (e.key === "Enter") {
        if (!isOpen) return;
        const selected = filteredOptions[activeIndex];
        if (!selected) return;
        e.preventDefault();
        handleSelect(selected);
      }

      if (e.key === "Escape") {
        if (!isOpen) return;
        e.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
        setFilteredOptions([]);
        onChange("");
      }
    };
    function handleClear() {
      setIsOpen(false);
      setActiveIndex(-1);
      setFilteredOptions([]);
      onChange("");
    }
    const renderListContent = () =>
      loading ? (
        <li role="option" className="autocomplete-empty">
          {loadingText}
        </li>
      ) : value && filteredOptions.length === 0 ? (
        <li role="option" className="autocomplete-empty">
          {noResultsText ?? `No result matching '${value}'`}
        </li>
      ) : (
        filteredOptions.map((option, index) => (
          <li
            aria-selected={index === activeIndex}
            role="option"
            className="autocomplete-option"
            key={index}
            onClick={() => handleSelect(option)}
          >
            {option}
          </li>
        ))
      );

    return (
      <div className="autocomplete-group">
        <label className="autocomplete-label" htmlFor={inputId}>
          {label}
        </label>
        <div className="autocomplete-container">
          {/*Icon Groups*/}
          <div className="icons">
            {value && (
              <button
                type="button"
                className="icon-button"
                onClick={handleClear}
                aria-label="Clear search"
              >
                <CloseIcon />
              </button>
            )}
            <SearchIcon />
          </div>
          {/*Autocomplete Search Bar*/}
          <input
            className="autocomplete-input"
            id={inputId}
            type="text"
            value={value ?? ""}
            name={name}
            aria-invalid={!!error}
            onChange={handleInputChange}
            onBlur={onBlur}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            ref={ref}
          />
          {isOpen && (
            <ul
              role="listbox"
              className="autocomplete-options"
              onMouseDown={(e) => e.preventDefault()}
            >
              {renderListContent()}
            </ul>
          )}
        </div>
        {error && (
          <div role="alert" className="autocomplete-error">
            {error}
          </div>
        )}
      </div>
    );
  }
);

export default Autocomplete;
