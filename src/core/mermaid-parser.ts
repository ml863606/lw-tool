import { FlowchartGraph, FlowchartNode, FlowchartEdge } from "../types/flowchart";

const nodeRegexes = [
  {
    type: "stadium" as const,
    regex: /([a-zA-Z0-9_-]+)\(\s*\[([^\]]+)\]\s*\)/g
  },
  {
    type: "database" as const,
    regex: /([a-zA-Z0-9_-]+)\[\s*\(([^)]+)\)\s*\]/g
  },
  {
    type: "subroutine" as const,
    regex: /([a-zA-Z0-9_-]+)\[\s*\[([^\]]+)\]\s*\]/g
  },
  {
    type: "circle" as const,
    regex: /([a-zA-Z0-9_-]+)\(\s*\(([^)]+)\)\s*\)/g
  },
  {
    type: "rounded" as const,
    regex: /([a-zA-Z0-9_-]+)\(\s*([^)]+)\s*\)/g
  },
  {
    type: "diamond" as const,
    regex: /([a-zA-Z0-9_-]+)\{\s*([^}]+)\s*\}/g
  },
  {
    type: "rectangle" as const,
    regex: /([a-zA-Z0-9_-]+)\[\s*([^\]]+)\s*\]/g
  }
];

const isTerminator = (label: string): boolean => {
  const norm = label.trim().toLowerCase();
  return (
    norm === "开始" ||
    norm === "结束" ||
    norm === "start" ||
    norm === "end" ||
    norm === "exit" ||
    norm === "quit"
  );
};

export const parseMermaidFlowchart = (input: string): FlowchartGraph => {
  const nodesMap = new Map<string, FlowchartNode>();
  const edges: FlowchartEdge[] = [];
  let direction = "TB";

  const lines = input.split(/\r?\n/);
  
  // Parse direction from the first non-empty line
  const firstLineIndex = lines.findIndex(l => l.trim().length > 0);
  if (firstLineIndex !== -1) {
    const firstLine = lines[firstLineIndex].trim();
    const dirMatch = firstLine.match(/^(?:graph|flowchart)\s+([A-Z]+)/i);
    if (dirMatch) {
      direction = dirMatch[1].toUpperCase();
    }
  }

  lines.forEach((line, index) => {
    let cleanLine = line.trim();
    if (!cleanLine || cleanLine.startsWith("graph") || cleanLine.startsWith("flowchart")) {
      return;
    }

    // 1. Extract node declarations and replace them with their ids
    nodeRegexes.forEach(({ type, regex }) => {
      let match;
      regex.lastIndex = 0;
      while ((match = regex.exec(cleanLine)) !== null) {
        const id = match[1];
        const label = match[2].trim();
        const resolvedShape = (type === "rectangle" && isTerminator(label)) ? "stadium" : type;
        nodesMap.set(id, { id, label, shape: resolvedShape });
      }
      cleanLine = cleanLine.replace(regex, "$1");
    });

    // 2. Parse edges
    const edgePatterns = [
      // A -->|label| B
      {
        style: "arrow" as const,
        regex: /([a-zA-Z0-9_-]+)\s*--+>\s*\|([^|]+)\|\s*([a-zA-Z0-9_-]+)/g
      },
      // A -- label --> B
      {
        style: "arrow" as const,
        regex: /([a-zA-Z0-9_-]+)\s*--\s*([^-<>=\s]+)\s*-+>\s*([a-zA-Z0-9_-]+)/g
      },
      // A -. label .-> B
      {
        style: "dotted" as const,
        regex: /([a-zA-Z0-9_-]+)\s*-\.-\s*([^.\s]+)\s*\.-+>\s*([a-zA-Z0-9_-]+)/g
      },
      // A == label ==> B
      {
        style: "thick" as const,
        regex: /([a-zA-Z0-9_-]+)\s*==\s*([^=\s]+)\s*==>\s*([a-zA-Z0-9_-]+)/g
      },
      // A --> B
      {
        style: "arrow" as const,
        regex: /([a-zA-Z0-9_-]+)\s*--+>\s*([a-zA-Z0-9_-]+)/g
      },
      // A --- B
      {
        style: "line" as const,
        regex: /([a-zA-Z0-9_-]+)\s*-{3,}\s*([a-zA-Z0-9_-]+)/g
      },
      // A ==> B
      {
        style: "thick" as const,
        regex: /([a-zA-Z0-9_-]+)\s*==+>\s*([a-zA-Z0-9_-]+)/g
      },
      // A -.--> B
      {
        style: "dotted" as const,
        regex: /([a-zA-Z0-9_-]+)\s*-\.-+>\s*([a-zA-Z0-9_-]+)/g
      }
    ];

    edgePatterns.forEach(({ style, regex }) => {
      let match;
      regex.lastIndex = 0;
      while ((match = regex.exec(cleanLine)) !== null) {
        const source = match[1];
        const labelOrTarget = match[2];
        let target = "";
        let label: string | undefined = undefined;

        if (match.length === 4) {
          label = labelOrTarget.trim();
          target = match[3];
        } else {
          target = labelOrTarget;
        }

        if (!nodesMap.has(source)) {
          const resolvedShape = isTerminator(source) ? "stadium" : "rectangle";
          nodesMap.set(source, { id: source, label: source, shape: resolvedShape });
        }
        if (!nodesMap.has(target)) {
          const resolvedShape = isTerminator(target) ? "stadium" : "rectangle";
          nodesMap.set(target, { id: target, label: target, shape: resolvedShape });
        }

        edges.push({
          id: `${source}-${target}-${edges.length}-${index}`,
          source,
          target,
          label,
          style
        });
      }
    });

    const standaloneMatch = cleanLine.match(/^([a-zA-Z0-9_-]+)$/);
    if (standaloneMatch) {
      const id = standaloneMatch[1];
      if (!nodesMap.has(id)) {
        const resolvedShape = isTerminator(id) ? "stadium" : "rectangle";
        nodesMap.set(id, { id, label: id, shape: resolvedShape });
      }
    }
  });

  return {
    direction,
    nodes: Array.from(nodesMap.values()),
    edges
  };
};
