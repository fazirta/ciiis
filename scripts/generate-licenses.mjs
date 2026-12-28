import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const INTRO = `Ciiis uses the open source packages and fonts below.

Mediabunny is used unmodified under the Mozilla Public License 2.0. Its source code is at https://github.com/Vanilagy/mediabunny

Gabarito, Plus Jakarta Sans and IBM Plex Mono are licensed under the SIL Open Font License 1.1, https://openfontlicense.org
Permanent Marker and Special Elite are licensed under the Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0`;

const { packages } = JSON.parse(readFileSync("package-lock.json", "utf8"));
const shipped = Object.entries(packages).filter(
  ([path, info]) => path && !info.dev && !info.optional && !info.devOptional && !info.peer,
);
const sections = shipped.map(([path, { version, license }]) => {
  const file = readdirSync(path).find((name) => /^licen[cs]e/i.test(name));
  const text = file ? readFileSync(`${path}/${file}`, "utf8").trim() : "";
  return `${path.split("node_modules/").at(-1)} ${version} (${license})\n\n${text}`.trim();
});

writeFileSync("public/licenses.txt", `${[INTRO, ...sections].join(`\n\n${"-".repeat(80)}\n\n`)}\n`);
