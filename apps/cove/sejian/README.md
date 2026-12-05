# Sejian

Sejian is a Chinese color atlas for designers. Browse 161 traditional colors in nine families, compare nearby shades, and take a palette from a design brief into a Cove conversation. English is the default. Simplified Chinese, Traditional Chinese, Japanese and French are also available. Original color names, pinyin and sRGB values stay with each swatch.

## Inside Cove

- **Color atlas.** Browse brush samples or search by name, pinyin, HEX or a related material. Inspect a color against its six nearest neighbors in Oklab, copy its HEX, save a favorite or add it to the palette. The eighteen illustrations are visual associations with Chinese craft. Rapid swatch changes continue from the visible color. Reduced-motion preferences skip the transition.
- **Chat sidebar.** Try “Spring tea packaging. Pale, muted blue-green. Avoid yellow.” Run Find matches, inspect the suggested roles and add the colors to the palette. Add to chat draft creates an editable draft. SQLite keeps the brief, palette, favorites and language choice in the app instance.
- **Chat card.** Mention `@Sejian`, review the records, and attach the swatches you want. Open the interactive view in the conversation to select a swatch, copy HEX or reopen the live panel. Arrow keys move between swatches. Each card retains the names, values and notes attached to that message.

## Capabilities

`chat.attach` supports reviewed attachments and editable drafts. The default action, `palette.review`, offers the current palette or selected color, plus optional color families. `palette.recommend` accepts a brief and returns up to three records for review. Matching runs locally. AI picks can request `ai.generate` to select among catalogue candidates using a configured model. Sejian validates the choice against the catalogue.

The package includes the color data, artwork, brush textures and a subset of ZCOOL XiaoWei. English glosses are editorial translations. Color names, values, families and source order follow the [Chinese Colors catalogue](https://colors.ichuantong.cn/). The package includes the [upstream dataset](https://github.com/zerosoul/chinese-colors) and font license notices in `assets/`.

## Local review

Use the Cove CLI for host 0.1.0-beta.18 from the repository root.

```sh
pkg=apps/cove/sejian/versions/1.2.2/package
coveapp validate "$pkg"
coveapp dev "$pkg"
coveapp pack "$pkg" Sejian-1.2.2.coveapp
coveapp validate Sejian-1.2.2.coveapp
pnpm check
```
