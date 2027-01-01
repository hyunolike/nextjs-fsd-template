import { redirect } from "next/navigation";
import { getDemoSession, readDemoConfig } from "@/_app/server/index.server";
import { LoginPage } from "@/_pages/login";
export default async function Page() {
  if (!readDemoConfig().enabled)
    return (
      <section>
        <h1 className="text-2xl font-semibold">Demo is disabled</h1>
        <p className="mt-3">
          Run pnpm dev for the local example. Configure real authentication
          before publishing a service.
        </p>
      </section>
    );
  if (await getDemoSession()) redirect("/todos");
  return <LoginPage />;
}
