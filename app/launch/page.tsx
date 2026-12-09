import LaunchExperience from "./LaunchExperience";

export default function LaunchPage() {
  const authEnabled =
    process.env.AUTH_ENABLED === "true" &&
    process.env.NEXT_PUBLIC_AUTH_ENABLED === "true";
  return <LaunchExperience authEnabled={authEnabled} />;
}
