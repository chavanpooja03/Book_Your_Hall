import type { Metadata } from "next";
import { SwaggerUi } from "./swagger-ui";

export const metadata: Metadata = {
  title: "API Docs | Swagger UI",
  description: "Explore and try the Saptpadi Mangal Karyalay authentication and booking APIs.",
};

export default function ApiDocsPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#fff", color: "#17243a" }}>
      <header style={{ padding: "1rem 2rem", borderBottom: "1px solid #e5e7eb" }}>
        <h1 style={{ margin: 0, fontSize: "1.4rem" }}>Saptpadi API</h1>
        <p style={{ margin: ".5rem 0 0", color: "#586174" }}>
          Interactive API reference. Open <code>/api/openapi</code> for the raw OpenAPI document.
        </p>
      </header>
      <SwaggerUi />
    </main>
  );
}
