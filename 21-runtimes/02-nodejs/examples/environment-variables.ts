/**
 * Learning objective: process.env values are strings or undefined.
 * Validate them before use. This script does not write process.env
 * and does not create .env files.
 */

const DEFAULT_APP_NAME = "NextReview Study";
const DEFAULT_MAX_PASSENGERS = 9;
const ABSOLUTE_MAX_PASSENGERS = 9;

export type ApplicationConfig = {
  appName: string;
  maxPassengers: number;
  usedDefaultAppName: boolean;
  usedDefaultMaxPassengers: boolean;
};

function parseMaxPassengers(raw: string): number {
  // Reject "12abc", "8.5", "", and hex-looking junk. Only decimal digits.
  if (!/^[0-9]+$/.test(raw)) {
    throw new Error(
      `STUDY_MAX_PASSENGERS must be a positive integer, received ${JSON.stringify(raw)}.`
    );
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1) {
    throw new Error("STUDY_MAX_PASSENGERS must be an integer greater than 0.");
  }
  if (value > ABSOLUTE_MAX_PASSENGERS) {
    throw new Error(
      `STUDY_MAX_PASSENGERS cannot exceed ${ABSOLUTE_MAX_PASSENGERS}.`
    );
  }
  return value;
}

export function readApplicationConfig(
  env: NodeJS.ProcessEnv = process.env
): ApplicationConfig {
  const rawName = env.STUDY_APP_NAME;
  const usedDefaultAppName = rawName === undefined;
  const appName = usedDefaultAppName ? DEFAULT_APP_NAME : rawName.trim();
  if (appName.length === 0) {
    throw new Error("STUDY_APP_NAME must be a non-empty string.");
  }

  const rawMax = env.STUDY_MAX_PASSENGERS;
  const usedDefaultMaxPassengers = rawMax === undefined;
  const maxPassengers = usedDefaultMaxPassengers
    ? DEFAULT_MAX_PASSENGERS
    : parseMaxPassengers(rawMax);

  return {
    appName,
    maxPassengers,
    usedDefaultAppName,
    usedDefaultMaxPassengers,
  };
}

// Expected without those variables: NextReview Study / 9. Invalid
// STUDY_MAX_PASSENGERS throws. Limitation: does not dump process.env;
// Next.js .env loading is app-specific and not used in this script.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("environment-variables.ts")
);

if (invokedDirectly) {
  const config = readApplicationConfig();
  console.info(`app name: ${config.appName}`);
  console.info(`max passengers: ${config.maxPassengers}`);
}
