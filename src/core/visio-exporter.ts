import { Node, Edge } from "reactflow";

const escapeXml = (unsafe: string): string => {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case "\"": return "&quot;";
      default: return c;
    }
  });
};

const toVisioColor = (color: string): string => {
  const cleaned = color.trim().toLowerCase();
  if (cleaned.startsWith("#")) {
    const hex = cleaned.substring(1);
    let r = 0, g = 0, b = 0;
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    }
    return `RGB(${r},${g},${b})`;
  }
  if (cleaned.startsWith("rgb")) {
    return color.toUpperCase();
  }
  return "RGB(0,0,0)";
};

const parseStyle = (style: any) => {
  let bg = "#ffffff";
  let borderCol = "#111827";
  let borderW = 2;
  let textCol = "#111827";
  let fSize = 14;
  let bRadius = 0;

  if (style) {
    if (style.background) bg = style.background;
    if (style.color) textCol = style.color;
    if (style.fontSize) fSize = Number(style.fontSize);
    if (style.borderRadius !== undefined) bRadius = Number(style.borderRadius);
    if (style.border) {
      const match = String(style.border).match(/([\d\.]+)px solid\s+(.+)/);
      if (match) {
        borderW = Number(match[1]);
        borderCol = match[2].trim();
      }
    }
  }
  return { bg, borderCol, borderW, textCol, fSize, bRadius };
};

export const exportToVisio = (nodes: Node[], edges: Edge[]) => {
  if (nodes.length === 0) {
    return;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  nodes.forEach((node) => {
    const x = node.position.x;
    const y = node.position.y;
    const w = Number(node.style?.width ?? 140);
    const h = Number(node.style?.height ?? 54);
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x + w > maxX) maxX = x + w;
    if (y + h > maxY) maxY = y + h;
  });

  const SCALE = 96; // 96 pixels = 1 inch
  const MARGIN = 96; // 1 inch margin

  const graphWidth = maxX - minX;
  const graphHeight = maxY - minY;

  const pageWidth = graphWidth + 2 * MARGIN;
  const pageHeight = graphHeight + 2 * MARGIN;

  const pageWidthInches = pageWidth / SCALE;
  const pageHeightInches = pageHeight / SCALE;

  const shapeIdMap = new Map<string, number>();
  let nextShapeId = 1;

  nodes.forEach((node) => {
    shapeIdMap.set(node.id, nextShapeId++);
  });

  const edgeShapeIds: number[] = [];
  edges.forEach(() => {
    edgeShapeIds.push(nextShapeId++);
  });

  let shapesXml = "";
  let connectsXml = "";

  // 1. Generate XML for nodes
  nodes.forEach((node) => {
    const id = shapeIdMap.get(node.id)!;
    const { bg, borderCol, borderW, textCol, fSize, bRadius } = parseStyle(node.style);

    const left = node.position.x - minX + MARGIN;
    const top = node.position.y - minY + MARGIN;
    const w = Number(node.style?.width ?? 140);
    const h = Number(node.style?.height ?? 54);

    const centerX = left + w / 2;
    const centerY = pageHeight - (top + h / 2);

    const pinX = centerX / SCALE;
    const pinY = centerY / SCALE;
    const widthInches = w / SCALE;
    const heightInches = h / SCALE;
    const locPinX = widthInches / 2;
    const locPinY = heightInches / 2;

    const visioBg = toVisioColor(bg);
    const visioBorderColor = toVisioColor(borderCol);
    const visioBorderWidth = borderW / SCALE;
    const visioRounding = bRadius / SCALE;
    const visioTextColor = toVisioColor(textCol);

    const isVerticalText = node.style?.writingMode && String(node.style.writingMode).startsWith("vertical");
    const textDirection = isVerticalText ? 1 : 0;

    const escapedLabel = escapeXml(node.data?.label || "");

    shapesXml += `
        <Shape ID="${id}" Type="Shape">
          <XForm>
            <PinX>${pinX}</PinX>
            <PinY>${pinY}</PinY>
            <Width>${widthInches}</Width>
            <Height>${heightInches}</Height>
            <LocPinX>${locPinX}</LocPinX>
            <LocPinY>${locPinY}</LocPinY>
          </XForm>
          <TextBlock>
            <VerticalAlign>1</VerticalAlign>
            <TextDirection>${textDirection}</TextDirection>
          </TextBlock>
          <Section N="Fill">
            <Cell N="FillForegnd" V="${visioBg}"/>
            <Cell N="FillPattern" V="1"/>
          </Section>
          <Section N="Line">
            <Cell N="LineColor" V="${visioBorderColor}"/>
            <Cell N="LineWeight" V="${visioBorderWidth}"/>
            <Cell N="Rounding" V="${visioRounding}"/>
          </Section>
          <Section N="Character">
            <Row IX="0">
              <Cell N="Size" V="${fSize}pt"/>
              <Cell N="Color" V="${visioTextColor}"/>
            </Row>
          </Section>
          <Text>${escapedLabel}</Text>
          <Geometry IX="0">
            <Cell N="NoFill" V="0"/>
            <Cell N="NoLine" V="0"/>
            <Row T="MoveTo" IX="0">
              <Cell N="X" V="0"/>
              <Cell N="Y" V="0"/>
            </Row>
            <Row T="LineTo" IX="1">
              <Cell N="X" V="Width"/>
              <Cell N="Y" V="0"/>
            </Row>
            <Row T="LineTo" IX="2">
              <Cell N="X" V="Width"/>
              <Cell N="Y" V="Height"/>
            </Row>
            <Row T="LineTo" IX="3">
              <Cell N="X" V="0"/>
              <Cell N="Y" V="Height"/>
            </Row>
            <Row T="LineTo" IX="4">
              <Cell N="X" V="0"/>
              <Cell N="Y" V="0"/>
            </Row>
          </Geometry>
        </Shape>`;
  });

  // 2. Generate XML for edges (connectors)
  edges.forEach((edge, index) => {
    const connectorId = edgeShapeIds[index];
    const sourceNode = nodes.find((n) => n.id === edge.source);
    const targetNode = nodes.find((n) => n.id === edge.target);

    if (!sourceNode || !targetNode) return;

    const sourceId = shapeIdMap.get(sourceNode.id)!;
    const targetId = shapeIdMap.get(targetNode.id)!;

    const sLeft = sourceNode.position.x - minX + MARGIN;
    const sTop = sourceNode.position.y - minY + MARGIN;
    const sW = Number(sourceNode.style?.width ?? 140);
    const sH = Number(sourceNode.style?.height ?? 54);
    const sCenterX = (sLeft + sW / 2) / SCALE;
    const sCenterY = (pageHeight - (sTop + sH / 2)) / SCALE;

    const tLeft = targetNode.position.x - minX + MARGIN;
    const tTop = targetNode.position.y - minY + MARGIN;
    const tW = Number(targetNode.style?.width ?? 140);
    const tH = Number(targetNode.style?.height ?? 54);
    const tCenterX = (tLeft + tW / 2) / SCALE;
    const tCenterY = (pageHeight - (tTop + tH / 2)) / SCALE;

    const dx = tCenterX - sCenterX;
    const dy = tCenterY - sCenterY;

    shapesXml += `
        <Shape ID="${connectorId}" Type="Shape" LineRouteExt="1">
          <XForm1D>
            <BeginX>${sCenterX}</BeginX>
            <BeginY>${sCenterY}</BeginY>
            <EndX>${tCenterX}</EndX>
            <EndY>${tCenterY}</EndY>
          </XForm1D>
          <Section N="Line">
            <Cell N="LineColor" V="RGB(17,24,39)"/>
            <Cell N="LineWeight" V="0.02"/>
          </Section>
          <Geometry IX="0">
            <Cell N="NoFill" V="1"/>
            <Cell N="NoLine" V="0"/>
            <Row T="MoveTo" IX="0">
              <Cell N="X" V="0"/>
              <Cell N="Y" V="0"/>
            </Row>
            <Row T="LineTo" IX="1">
              <Cell N="X" V="${dx}"/>
              <Cell N="Y" V="${dy}"/>
            </Row>
          </Geometry>
        </Shape>`;

    connectsXml += `
        <Connect FromSheet="${connectorId}" FromCell="BeginX" FromPart="9" ToSheet="${sourceId}" ToCell="PinX" ToPart="3"/>
        <Connect FromSheet="${connectorId}" FromCell="EndX" FromPart="12" ToSheet="${targetId}" ToCell="PinX" ToPart="3"/>`;
  });

  const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<VisioDocument xmlns="http://schemas.microsoft.com/office/visio/2003/xml"
               xmlns:vx="http://schemas.microsoft.com/office/visio/2003/xml"
               xml:space="preserve">
  <DocumentProperties>
    <Title>System Module Diagram</Title>
    <Creator>Functional Module Diagram Generator</Creator>
  </DocumentProperties>
  <StyleSheets>
    <StyleSheet ID="0" Name="Normal" LineStyle="0" FillStyle="0" TextStyle="0">
      <Section N="Fill">
        <Cell N="FillForegnd" V="15"/>
        <Cell N="FillBkgnd" V="16"/>
        <Cell N="FillPattern" V="1"/>
      </Section>
      <Section N="Line">
        <Cell N="LineWeight" V="0.01"/>
        <Cell N="LineColor" V="0"/>
        <Cell N="LinePattern" V="1"/>
      </Section>
      <Section N="TextXForm">
        <Cell N="LeftMargin" V="0.05"/>
        <Cell N="RightMargin" V="0.05"/>
        <Cell N="TopMargin" V="0.05"/>
        <Cell N="BottomMargin" V="0.05"/>
      </Section>
    </StyleSheet>
  </StyleSheets>
  <Pages>
    <Page ID="0" Name="Page-1">
      <PageSheet>
        <PageProps>
          <PageWidth>${pageWidthInches}</PageWidth>
          <PageHeight>${pageHeightInches}</PageHeight>
          <PageScale>0.03937007874015748</PageScale>
          <DrawingScale>0.03937007874015748</DrawingScale>
        </PageProps>
      </PageSheet>
      <Shapes>${shapesXml}
      </Shapes>
      <Connects>${connectsXml}
      </Connects>
    </Page>
  </Pages>
</VisioDocument>`;

  const blob = new Blob([xmlContent], { type: "application/vnd.ms-visio.viewer" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `模块图-${Date.now()}.vdx`;
  link.click();
  URL.revokeObjectURL(url);
};
