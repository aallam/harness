# SearXNG for OpenCode

This plugin registers a local SearXNG instance as the default provider for
OpenCode v2's built-in web search. It calls the JSON API at
`http://127.0.0.1:8888/search`. It requires Docker with Compose and has no API key
or fallback provider.

Run the commands below from this directory. If you already have
`~/.config/searxng-opencode/settings.yml`, reuse it.

```sh
config_dir="$HOME/.config/searxng-opencode"
mkdir -p "$config_dir"
if [ ! -e "$config_dir/settings.yml" ]; then
  secret=$(openssl rand -hex 32) &&
    (umask 077; set -C; sed "s/REPLACE_WITH_RANDOM_SECRET/$secret/" settings.example.yml > "$config_dir/settings.yml")
fi
docker volume create searxng-opencode-cache
docker compose up -d
```

If you previously created `searxng-opencode` with `docker run`, stop and rename
that container before starting Compose. Keep it stopped for rollback. Compose
uses the same settings directory and cache volume.

Install the plugin in OpenCode's global config. If you already have a copy of
this plugin installed, compare it with `index.ts` before replacing it.

```sh
plugin_dir="$HOME/.config/opencode/plugins/local-searxng"
mkdir -p "$plugin_dir"
cp -n index.ts "$plugin_dir/index.ts"
```

Restart OpenCode and ask it to search the web. To check SearXNG directly, run:

```sh
curl -fsSG http://127.0.0.1:8888/search \
  --data-urlencode 'q=OpenCode documentation' --data 'format=json'
```

To update a Compose-managed instance, run `docker compose up -d --pull always`.
Compose recreates the container when the image changes and reuses the settings
and cache. A Docker restart alone keeps the current image.
