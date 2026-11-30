# WebMCPlet

The source, installer and release history live in [JumperMCP/webmcplet](https://github.com/JumperMCP/webmcplet).

Awesome Open* uses the [v0.3.1 package](https://github.com/JumperMCP/webmcplet/actions/runs/46374531419). The [vendored files](../site/vendor/webmcplet/) include the browser runtime, the MIT license and the Markdown importer used by the launch-video build. The [Catalog adapter](../scripts/build_webmcplet_list.py) supplies the list data.

To update, download the new release bundle and its SHA256SUMS into a clean directory, verify the bundle, and extract these three files into `site/vendor/webmcplet/`. Update the tag, the [file checksums](../site/vendor/webmcplet/SHA256SUMS), and the source revision together in a PR. The [v0.3.1 source revision](https://github.com/JumperMCP/webmcplet/tree/c597f703d8d73ebfefbb17e838490c7b75171584) produced archive SHA-256 `35c918f6c0b3196b6b229c5a2140cad260233a44b3a5eb9fa049700674e6b7d4`.

## Panel

[Panel setup and keyboard controls](https://github.com/JumperMCP/webmcplet#panel)

## Assistant

[On-device assistant and page tools](https://github.com/JumperMCP/webmcplet#assistant)
