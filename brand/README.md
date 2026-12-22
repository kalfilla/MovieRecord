# MovieRecord brand

The editable masters are `movierecord.svg` for the wordmark and `favicon.svg` for the ribbon mark. The inception raster references in `reference/` record the original metallic mint and silver treatment. Edit the SVG masters when changing the brand, then regenerate the web assets together.

Cascadia Code (`CascadiaCode.ttf`, `OFL.txt`) and Allerta Stencil (`AllertaStencil-Regular.woff2`, `AllertaStencil-OFL.txt`) and their SIL Open Font Licenses are stored in `fonts/`. The export also refreshes the copies shipped with the web client.

## Export web assets

From the repository root, run `bash brand/export.sh` with Inkscape and ImageMagick 6 installed. The export was verified with Inkscape 1.2.2 and ImageMagick 6.9.11. The script refreshes the existing public asset paths. PNG and ICO support transparency. JPEG uses the dark brand surface `#0a0e0f`.

Review the wordmark on light and dark surfaces and the ribbon at 16 and 32 pixels before committing masters and exports together.
