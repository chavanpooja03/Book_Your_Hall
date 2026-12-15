"use client";

import Script from "next/script";

type SwaggerBundle = ((options: {
  url: string;
  dom_id: string;
  deepLinking: boolean;
  layout: string;
  presets: unknown[];
}) => unknown) & {
  presets: { apis: unknown };
};

declare global {
  interface Window {
    SwaggerUIBundle?: SwaggerBundle;
  }
}

const swaggerUiVersion = "5.35.1";
const swaggerAssets = `https://unpkg.com/swagger-ui-dist@${swaggerUiVersion}`;

export function SwaggerUi() {
  function initializeSwagger() {
    const swaggerUi = window.SwaggerUIBundle;
    if (!swaggerUi) return;

    swaggerUi({
      url: "/api/openapi",
      dom_id: "#swagger-ui",
      deepLinking: true,
      layout: "BaseLayout",
      presets: [swaggerUi.presets.apis],
    });
  }

  return (
    <>
      <link rel="stylesheet" href={`${swaggerAssets}/swagger-ui.css`} />
      <Script
        src={`${swaggerAssets}/swagger-ui-bundle.js`}
        strategy="afterInteractive"
        onReady={initializeSwagger}
      />
      <div id="swagger-ui" />
    </>
  );
}
