import type { DiagramDocument } from "@/types/diagram";

export function renderDocumentToJsonText(document: DiagramDocument): string {
  return JSON.stringify(document, null, 2);
}
