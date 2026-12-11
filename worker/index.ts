type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};

const links = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</api/openapi.json>; rel="service-desc"',
].join(", ");

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const isPage = url.pathname.endsWith("/");
    const markdown = isPage && (request.headers.get("Accept") ?? "").includes("text/markdown");
    const asset = await env.ASSETS.fetch(
      markdown ? new Request(new URL(`${url.pathname}index.md`, url), request) : request,
    );
    const response = new Response(asset.body, asset);
    if (isPage) {
      response.headers.append("Vary", "Accept");
      response.headers.set("Link", links);
    }
    if (markdown && asset.ok) {
      response.headers.set("Content-Type", "text/markdown; charset=utf-8");
    }
    if (url.pathname === "/.well-known/api-catalog") {
      response.headers.set(
        "Content-Type",
        'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
      );
    }
    if (url.pathname.startsWith("/.well-known/")) {
      response.headers.set("Access-Control-Allow-Origin", "*");
    }
    return response;
  },
};
