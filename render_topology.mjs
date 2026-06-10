import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Path to the installed Draw.io skill scripts
const drawioSkillPath = 'C:/Users/Administrator/.agents/skills/drawio/scripts';

const specModule = await import(`file://${drawioSkillPath}/dsl/spec-to-drawio.js`);
const artifactsModule = await import(`file://${drawioSkillPath}/runtime/artifacts.js`);

const { parseSpecYaml, specToDrawioXml, validateSpec } = specModule;
const { createDrawioFileContent, buildArchMetadata } = artifactsModule;

// Optional: import SVG module
let drawioToSvg = null;
try {
  const svgModule = await import(`file://${drawioSkillPath}/svg/drawio-to-svg.js`);
  drawioToSvg = svgModule.drawioToSvg;
} catch (err) {
  console.log('SVG module not loaded:', err.message);
}

const inputYamlPath = resolve('d:/WorkSpace/mxl/lw-tool/network_topology.spec.yaml');
const drawioOutputPath = resolve('d:/WorkSpace/mxl/lw-tool/network_topology.drawio');
const svgOutputPath = resolve('d:/WorkSpace/mxl/lw-tool/network_topology.svg');
const archOutputPath = resolve('d:/WorkSpace/mxl/lw-tool/network_topology.arch.json');

console.log('Reading spec...');
const inputText = readFileSync(inputYamlPath, 'utf-8');
const spec = parseSpecYaml(inputText);

console.log('Validating spec...');
validateSpec(spec);

console.log('Converting spec to XML...');
const xml = specToDrawioXml(spec, { strict: false });

console.log('Saving .drawio file...');
const DRAWIO_COMPAT_VERSION = '21.0.0';
const drawioContent = createDrawioFileContent(xml, { version: DRAWIO_COMPAT_VERSION });
writeFileSync(drawioOutputPath, drawioContent, 'utf-8');
console.log(`Saved: ${drawioOutputPath}`);

// Sidecars
console.log('Writing sidecars...');
writeFileSync(
  archOutputPath,
  JSON.stringify(buildArchMetadata(spec, { outputFile: drawioOutputPath }), null, 2) + '\n',
  'utf-8'
);
console.log(`Saved: ${archOutputPath}`);

if (drawioToSvg) {
  console.log('Converting to SVG...');
  const svg = drawioToSvg(xml);
  writeFileSync(svgOutputPath, svg, 'utf-8');
  console.log(`Saved SVG: ${svgOutputPath}`);
} else {
  console.log('SVG converter unavailable.');
}
