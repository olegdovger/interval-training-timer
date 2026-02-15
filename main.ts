import { serveDir } from "jsr:@std/http/file-server";

Deno.serve(async (req) => {
  try {
    const response = await serveDir(req, {
      fsRoot: ".",
      showIndex: true,
      showDirListing: false,
      enableCors: true,
    });

    // Cache static assets for 1 hour
    const url = new URL(req.url);
    if (url.pathname.match(/\.(js|css|svg|json)$/)) {
      response.headers.set("Cache-Control", "public, max-age=3600");
    }

    return response;
  } catch {
    return new Response("Not Found", { status: 404 });
  }
});
