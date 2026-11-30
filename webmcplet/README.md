# WebMCPlet

The source, installer and release history live in [JumperMCP/webmcplet](https://github.com/JumperMCP/webmcplet).

Awesome Open* uses the [v0.3.0 package](https://github.com/JumperMCP/webmcplet/releases/tag/v0.3.0). The [vendored files](../site/vendor/webmcplet/) include the browser runtime, the MIT license and the Markdown importer used by the launch-video build. The [Catalog adapter](../scripts/build_webmcplet_list.py) supplies the list data.

To update, download the new release bundle and its SHA256SUMS into a clean directory, verify the bundle, and extract these three files into `site/vendor/webmcplet/`. Update the tag, the [file checksums](../site/vendor/webmcplet/SHA256SUMS), and the source revision together in a PR. This pin uses the original [0.3.0 product tree](https://github.com/JumperMCP/webmcplet/tree/d179283cd3a80075f62e71a7a213504e672f3908).

## Panel

[Panel setup and keyboard controls](https://github.com/JumperMCP/webmcplet#panel)

## Assistant

[On-device assistant and page tools](https://github.com/JumperMCP/webmcplet#assistant)
