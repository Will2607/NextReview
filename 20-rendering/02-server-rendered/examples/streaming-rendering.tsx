import { Suspense } from "react";
import { connection } from "next/server";

type FlightService = {
  name: string;
  description: string;
};

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function listAdditionalServices(): Promise<ReadonlyArray<FlightService>> {
  // Simulated catalog latency (~1.5s). Streaming does not shorten this wait.
  await delay(1500);
  return [
    {
      name: "Extra cabin bag",
      description: "One additional cabin bag up to 8 kg.",
    },
    {
      name: "Priority boarding",
      description: "Board in the first group for this fictional flight.",
    },
  ];
}

export async function AvailableServices() {
  const services = await listAdditionalServices();

  return (
    <ul>
      {services.map((service) => (
        <li key={service.name}>
          <strong>{service.name}</strong>
          {": "}
          {service.description}
        </li>
      ))}
    </ul>
  );
}

export async function StreamingFlightPage() {
  // Wait for a request so this study page is not prerendered as a static
  // snapshot that already contains the slow list.
  await connection();

  return (
    <section>
      <h1>Flight AE1002</h1>
      <p>LIM to MAD on Airbus A350-900. This summary is ready immediately.</p>
      <Suspense fallback={<p>Loading services...</p>}>
        {/* Pending UI is the fallback. When AvailableServices resolves,
            React replaces that paragraph with the list. Keep the slow
            await inside the child; awaiting it here would block the
            summary too. Proxies and browsers may buffer chunks so the
            fallback is not always visible. */}
        <AvailableServices />
      </Suspense>
    </section>
  );
}
