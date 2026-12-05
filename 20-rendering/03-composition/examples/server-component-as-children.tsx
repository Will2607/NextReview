import { InteractivePanel } from "./interactive-client-component";

type FareCondition = {
  title: string;
  summary: string;
};

async function getFareConditions(): Promise<ReadonlyArray<FareCondition>> {
  // Simulated catalog read. Runs where this Server Component is evaluated
  // (build or request). Dev Strict Mode, static prerender, and caching
  // can all log more than once. Do not treat the count as a contract.
  console.info("[composition] getFareConditions ran on the server");
  return [
    {
      title: "Changes",
      summary: "Free changes up to 24 hours before departure.",
    },
    {
      title: "Cabin bag",
      summary: "One standard cabin bag is included in this published fare.",
    },
  ];
}

async function FareConditions() {
  const conditions = await getFareConditions();

  return (
    <ul>
      {conditions.map((condition) => (
        <li key={condition.title}>
          <strong>{condition.title}</strong>
          {": "}
          {condition.summary}
        </li>
      ))}
    </ul>
  );
}

export function ServerChildrenExample() {
  // This Server Component creates <FareConditions />. InteractivePanel
  // only receives the produced children. Visual nesting inside the panel
  // does not move FareConditions onto the client module graph.
  return (
    <InteractivePanel title="Fare conditions">
      <FareConditions />
    </InteractivePanel>
  );
}
