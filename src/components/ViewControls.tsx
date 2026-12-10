type Props = {
  years: number[];
  selectedYear: number | undefined;
  search: string;
  onYearChange: (year: number) => void;
  onSearchChange: (search: string) => void;
};

export function ViewControls({ years, selectedYear, search, onYearChange, onSearchChange }: Props) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <fieldset>
        <legend className="sr-only">År</legend>
        <div className="flex rounded-full bg-white p-1">
          {years.map((year) => (
            <label
              key={year}
              className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full px-3 sm:px-5 font-medium text-muted hover:text-ink has-checked:bg-brand-deep has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-brand motion-safe:transition-colors"
            >
              <input
                type="radio"
                name="year"
                value={year}
                checked={year === selectedYear}
                onChange={() => onYearChange(year)}
                className="sr-only"
              />
              {year}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="relative block sm:w-72">
        <span className="sr-only">Søk etter helseforetak</span>
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted"
        >
          <path
            d="M9 3a6 6 0 1 0 0 12A6 6 0 0 0 9 3Zm4.5 10.5L17 17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <input
          type="search"
          placeholder="Søk etter helseforetak"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          className="h-13 w-full rounded-full bg-white pr-4 pl-12 text-base placeholder:text-muted"
        />
      </label>
    </div>
  );
}
