import { Plugin } from "@opencode/plugin"

export default Plugin.define({
  id: "local-searxng",
  async setup(ctx) {
    await ctx.websearch.transform((editor) => {
      editor.add({
        id: "searxng",
        name: "SearXNG",
        async execute({ query }, { signal }) {
          const endpoint = new URL("http://127.0.0.1:8888/search")
          endpoint.searchParams.set("q", query)
          endpoint.searchParams.set("format", "json")
          const response = await fetch(endpoint, {
            signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
            redirect: "error",
          })
          if (!response.ok) throw new Error(`SearXNG returned HTTP ${response.status}`)

          const { results } = (await response.json()) as {
            results: { url: string; title: string; content?: string }[]
          }
          return results
            .filter(({ url, title }) => /^https?:\/\//i.test(url) && title)
            .slice(0, 10)
            .map(({ url, title, content }) => ({
              url,
              title,
              content: content ?? "",
              time: {},
            }))
        },
      })
      editor.default.set("searxng")
    })
  },
})
