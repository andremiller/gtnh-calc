# GTNH 2.9.3 export validation

The export ran on 2026-12-13 in the Prism Launcher instance `GT_New_Horizons_2.9.3_Java_17-26`, run `20261213-233907-15501484443163925090`. It used calculator exporter 0.3.2, GregTech 5.09.54.279, and NEI 2.8.178-GTNH. The report identifies NESQL reference `b5b896ebd9bcf4cfe1f4fad19ccdc7de8414ee57` and the repository's C# filtering rules. The run produced the `COMPLETE` marker.

## Dataset comparison

| Records | 2.9.2 | 2.9.3 |
| --- | ---: | ---: |
| Goods | 52,847 | 52,855 |
| Recipes | 226,444 | 225,592 |
| Recipe types | 179 | 179 |
| Historical aliases | 23,035 | 23,042 |

- The 2.9.3 binary contains 51,381 items, 1,474 fluids, 1,036 ingredient groups, and 819,804 recipe I/O entries. The comparison found 10 removed and 18 added goods identities, plus 2,584 tooltip changes and five randomized display-name changes (QED and Oven Gloves). Additions include six pipe casings (`gt.blockcasings14:10..15`), `Item Filter Cover` (`gt.metaitem.01:32273`), `Glowing Amber Bricks`, updated data-stick NBT hashes (seven replaced), and seasonal December items (`Gift Cart` replacing `Pumpkin Cart`, and `Boots of Christmas Spirit`).
- The comparison found 1,082 removed and 230 added recipe IDs. The main recipe-count shifts are Milling (`948` to `90`, removing 858 planet-specific ore milling variants while retaining Nether, Crushed, and Raw ore recipes), Assemblyline Process (`502` to `478`, `-24`) and Research Station (`314` to `290`, `-24`) alongside Assembler (`9,400` to `9,431`, `+31`, including 24 Wireless Energy Hatch recipes moved out of Assemblyline/Research Station), plus Industrial Chisel (`+18`), DTPF (`+2`), Thaumcraft Item aspects (`+2`), and Crucible (`+1`). Of the removed and added IDs, 126 pairs have matching ingredients, quantities, and chances after ignoring I/O order and slots, and 16 removed IDs reference goods absent in 2.9.3. Among shared IDs, 669 differ in I/O, including 646 equivalent after ignoring order and slots and 23 real Thaumcraft aspect or crafting changes; zero shared GregTech metadata records changed. All 179 recipe type definitions and all 820 crafter references (including singleblock classifications, alternatives, and default crafters) match 2.9.2, and all 202 IDs in `src/machineIds.ts` remain present with unchanged names.
- History matching retained 225,362 recipe IDs, matched 14 by quantity and six by fallback, and inherited 23,022 aliases. The report logged 3,528 ambiguous fingerprint matches under the existing last-match-wins rule and 1,062 unresolved prior recipe IDs. Compared to 2.9.2, 13 aliases were dropped (three now resolve directly), 20 were added, and seven changed target. Older projects using unresolved IDs may need recipe replacements.

## Report and verification

- The Research Station audit read back all 290 records with zero mismatches, errors, or missing exports.
- The report lists 2,743 unsupported Minecraft crafting records and 58 Thaumcraft records, including the known `InfusionRunicAugmentRecipe` failure. The five rejected GregTech records again have unregistered door inputs in Arc Furnace, Fluid Extractor, and Macerator. The seven icon placeholders cover the same five fluids without icons and two wildcard-damage items with rendering errors. These checks cover the exported dataset and sampled calculator behavior; exhaustive in-game NEI coverage was outside this validation.
- The comparison tool parsed the version-7 binary. Additional checks reconstructed every goods record's production and consumption links (zero mismatches), verified all 1,556 container records and their fluid references, verified both service items, and checked all recipe I/O, machine, and alias pointers. ImageMagick decoded the 8192 × 6624 WebP cleanly. All 52,855 icon IDs are unique, contiguous (`0..52854`), and within the atlas (`256 × 207 = 52,992` tiles).
- All four comparison-tool tests passed. All 7 Jest suites, 58 calculator tests, and 29 solver snapshots passed unchanged, and the production build passed. Local Node.js was `v24.19.0` (Node 20 was not installed locally; CI runs Node 20). The packaged `dist/data/2.9.3/` pair matches `data/2.9.3/` and the Prism source files byte for byte.
- In headless Chrome against a fresh profile serving `dist/`, the built app showed `For GTNH version 2.9.3` and loaded both `/data/2.9.3/data.bin` and `/data/2.9.3/atlas.webp` with HTTP 200 and zero console exceptions or 404s. It imported and solved `Fusion Compact`, `mebf`, `Nitrobenzene` (after confirming four historical replacements), and `Epoxid` (after confirming three historical replacements), then reopened `Fusion Compact`, `mebf`, and `Nitrobenzene` from saved pages after reload with identical solved status and power. `Compact Fusion Computer Mk-IV` resolved to its custom rule, the standard `Electric Blast Furnace` was selected on `mebf`, and sampled rendered icons (`molten.epoxid`, `gt.metaitem.01:2148`, `nitrobenzene`) used `/data/2.9.3/atlas.webp` at the exact tile coordinates matching their `iconId` values in `data.bin`.

## SHA-256

The Prism export, checked-in pair, and production build contained identical copies.

- `data.bin` `9ea0d589bb3b88b2bd82c30de2894951d578c8fa00915d505d35b2473ae93b84`
- `atlas.webp` `3d94793f92888d1d9b7749b28254c37033dda9c081e0034776f5d6171bbe8749`
