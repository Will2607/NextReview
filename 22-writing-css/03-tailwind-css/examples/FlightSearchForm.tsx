/**
 * Learning objective: accessible form presentation with Tailwind. Labels
 * associate via htmlFor. The static error uses aria-describedby and
 * aria-invalid. This is visual styling, not submission or schema validation.
 */

export function FlightSearchForm() {
  return (
    <form className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
      <p className="sr-only">
        Demonstration search fields. Destination shows a static validation
        example and is not submitted.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100" htmlFor="study-origin">
          Origin
        </label>
        <input
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          id="study-origin"
          name="origin"
          type="text"
          defaultValue="LIM"
          autoComplete="off"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100" htmlFor="study-destination">
          Destination
        </label>
        <input
          className="rounded-md border border-red-600 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 dark:bg-slate-800 dark:text-slate-100"
          id="study-destination"
          name="destination"
          type="text"
          defaultValue="XX"
          autoComplete="off"
          aria-invalid="true"
          aria-describedby="study-destination-error"
        />
        <p className="text-sm text-red-700 dark:text-red-400" id="study-destination-error">
          Destination must be a three-letter airport code.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100" htmlFor="study-departure">
          Departure date
        </label>
        <input
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          id="study-departure"
          name="departure"
          type="date"
          defaultValue="2026-12-20"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100" htmlFor="study-passengers">
          Passengers
        </label>
        <input
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          id="study-passengers"
          name="passengers"
          type="number"
          min={1}
          max={9}
          defaultValue={1}
        />
      </div>

      <div className="flex flex-col gap-1 md:col-span-2">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-100" htmlFor="study-cabin">
          Cabin preference
        </label>
        <select
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          id="study-cabin"
          name="cabin"
          defaultValue="economy"
        >
          <option value="economy">Economy</option>
          <option value="business">Business</option>
        </select>
      </div>
      </div>
    </form>
  );
}
