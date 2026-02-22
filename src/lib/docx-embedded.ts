/**
 * Utility for extracting embedded files from DOCX documents.
 * DOCX files are ZIP archives containing XML and embedded media/objects.
 *
 * Embedded files can include:
 * - Configuration scripts (.sh, .bat, .py, .ps1, .cfg, .conf, .txt)
 * - Network diagrams (images)
 * - Spreadsheets (.xlsx, .csv)
 * - Other documents (.pdf, .docx)
 * - OLE objects (embedded Office documents)
 */

import JSZip from "jszip";

export interface EmbeddedFile {
  name: string;
  path: string;
  type: EmbeddedFileType;
  size: number;
  content?: string; // Text content for scripts/configs, base64 for binary
  mimeType?: string;
  isTextBased: boolean;
}

export type EmbeddedFileType =
  | "script"      // .sh, .bat, .ps1, .py
  | "config"      // .cfg, .conf, .ini, .yaml, .yml, .json, .xml
  | "image"       // .png, .jpg, .jpeg, .gif, .bmp, .svg
  | "spreadsheet" // .xlsx, .csv, .xls
  | "document"    // .pdf, .doc, .docx
  | "diagram"     // .vsdx, .drawio
  | "other";

export interface EmbeddedFilesResult {
  files: EmbeddedFile[];
  summary: string;
  hasScripts: boolean;
  hasConfigs: boolean;
  hasDiagrams: boolean;
  hasSpreadsheets: boolean;
}

// File extension to type mapping
const EXTENSION_TYPE_MAP: Record<string, EmbeddedFileType> = {
  // Scripts
  ".sh": "script",
  ".bash": "script",
  ".bat": "script",
  ".cmd": "script",
  ".ps1": "script",
  ".py": "script",
  ".pl": "script",
  ".rb": "script",
  ".tcl": "script",
  ".expect": "script",

  // Configuration files
  ".cfg": "config",
  ".conf": "config",
  ".config": "config",
  ".ini": "config",
  ".yaml": "config",
  ".yml": "config",
  ".json": "config",
  ".xml": "config",
  ".toml": "config",
  ".properties": "config",
  ".env": "config",

  // Images / Diagrams
  ".png": "image",
  ".jpg": "image",
  ".jpeg": "image",
  ".gif": "image",
  ".bmp": "image",
  ".svg": "image",
  ".tiff": "image",
  ".tif": "image",
  ".webp": "image",
  ".emf": "image",
  ".wmf": "image",

  // Spreadsheets
  ".xlsx": "spreadsheet",
  ".xls": "spreadsheet",
  ".csv": "spreadsheet",
  ".ods": "spreadsheet",

  // Documents
  ".pdf": "document",
  ".doc": "document",
  ".docx": "document",
  ".rtf": "document",
  ".txt": "config", // Treat plain text as config since it may contain commands

  // Diagrams
  ".vsdx": "diagram",
  ".vsd": "diagram",
  ".drawio": "diagram",
};

// Text-based file extensions (can be read as string)
const TEXT_EXTENSIONS = new Set([
  ".sh", ".bash", ".bat", ".cmd", ".ps1", ".py", ".pl", ".rb", ".tcl", ".expect",
  ".cfg", ".conf", ".config", ".ini", ".yaml", ".yml", ".json", ".xml", ".toml",
  ".properties", ".env", ".txt", ".csv", ".svg", ".md", ".log"
]);

// MIME types for common embedded files
const MIME_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".csv": "text/csv",
  ".json": "application/json",
  ".xml": "application/xml",
};

function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot === -1) return "";
  return filename.substring(lastDot).toLowerCase();
}

function getFileType(filename: string): EmbeddedFileType {
  const ext = getFileExtension(filename);
  return EXTENSION_TYPE_MAP[ext] || "other";
}

function isTextBased(filename: string): boolean {
  const ext = getFileExtension(filename);
  return TEXT_EXTENSIONS.has(ext);
}

function getMimeType(filename: string): string {
  const ext = getFileExtension(filename);
  return MIME_TYPES[ext] || "application/octet-stream";
}

/**
 * Extract embedded files from a DOCX document.
 *
 * DOCX structure includes:
 * - word/media/ - embedded images
 * - word/embeddings/ - OLE objects (embedded Excel, etc.)
 * - customXml/ - custom XML parts
 *
 * For CAB changes, we're particularly interested in:
 * - Configuration scripts
 * - Network diagrams
 * - Spreadsheets with device lists or IP plans
 */
export async function extractEmbeddedFiles(arrayBuffer: ArrayBuffer): Promise<EmbeddedFilesResult> {
  const files: EmbeddedFile[] = [];

  try {
    const zip = await JSZip.loadAsync(arrayBuffer);

    // Paths to check for embedded content
    const embeddedPaths = [
      "word/media/",      // Images and media
      "word/embeddings/", // OLE objects (embedded files)
      "customXml/",       // Custom XML data
    ];

    // Also check root level for any attached files (some DOCX variants)
    const relevantExtensions = Object.keys(EXTENSION_TYPE_MAP);

    for (const [path, zipEntry] of Object.entries(zip.files)) {
      if (zipEntry.dir) continue;

      // Check if file is in an embedded content path
      const isInEmbeddedPath = embeddedPaths.some(ep => path.startsWith(ep));

      // Check if file has a relevant extension
      const ext = getFileExtension(path);
      const hasRelevantExtension = relevantExtensions.includes(ext);

      // Skip internal DOCX structure files
      const isInternalFile = path.startsWith("word/") &&
        !path.startsWith("word/media/") &&
        !path.startsWith("word/embeddings/") ||
        path.startsWith("_rels/") ||
        path.startsWith("docProps/") ||
        path === "[Content_Types].xml";

      if ((isInEmbeddedPath || hasRelevantExtension) && !isInternalFile) {
        const filename = path.split("/").pop() || path;
        const fileType = getFileType(filename);
        const textBased = isTextBased(filename);

        const embeddedFile: EmbeddedFile = {
          name: filename,
          path: path,
          type: fileType,
          size: 0,
          mimeType: getMimeType(filename),
          isTextBased: textBased,
        };

        try {
          if (textBased) {
            // Read text content
            const content = await zipEntry.async("string");
            embeddedFile.content = content;
            embeddedFile.size = content.length;
          } else {
            // Read as base64 for binary files
            const uint8 = await zipEntry.async("uint8array");
            embeddedFile.size = uint8.length;

            // Only include base64 for reasonably sized files (< 500KB)
            // to avoid bloating the analysis payload
            if (uint8.length < 500 * 1024) {
              embeddedFile.content = await zipEntry.async("base64");
            }
          }

          files.push(embeddedFile);
        } catch (err) {
          console.warn(`Failed to extract embedded file: ${path}`, err);
        }
      }
    }

    // Sort files by type for better organization
    files.sort((a, b) => {
      const typeOrder: Record<EmbeddedFileType, number> = {
        script: 1,
        config: 2,
        spreadsheet: 3,
        diagram: 4,
        image: 5,
        document: 6,
        other: 7,
      };
      return (typeOrder[a.type] || 99) - (typeOrder[b.type] || 99);
    });

    // Generate summary
    const hasScripts = files.some(f => f.type === "script");
    const hasConfigs = files.some(f => f.type === "config");
    const hasDiagrams = files.some(f => f.type === "diagram" || f.type === "image");
    const hasSpreadsheets = files.some(f => f.type === "spreadsheet");

    const summaryParts: string[] = [];
    if (files.length === 0) {
      summaryParts.push("No embedded files found");
    } else {
      summaryParts.push(`Found ${files.length} embedded file(s):`);

      const scriptCount = files.filter(f => f.type === "script").length;
      const configCount = files.filter(f => f.type === "config").length;
      const imageCount = files.filter(f => f.type === "image").length;
      const spreadsheetCount = files.filter(f => f.type === "spreadsheet").length;
      const diagramCount = files.filter(f => f.type === "diagram").length;
      const documentCount = files.filter(f => f.type === "document").length;

      if (scriptCount > 0) summaryParts.push(`- ${scriptCount} script(s)`);
      if (configCount > 0) summaryParts.push(`- ${configCount} configuration file(s)`);
      if (imageCount > 0) summaryParts.push(`- ${imageCount} image(s)`);
      if (diagramCount > 0) summaryParts.push(`- ${diagramCount} diagram(s)`);
      if (spreadsheetCount > 0) summaryParts.push(`- ${spreadsheetCount} spreadsheet(s)`);
      if (documentCount > 0) summaryParts.push(`- ${documentCount} document(s)`);
    }

    return {
      files,
      summary: summaryParts.join("\n"),
      hasScripts,
      hasConfigs,
      hasDiagrams,
      hasSpreadsheets,
    };
  } catch (err) {
    console.error("Failed to extract embedded files from DOCX:", err);
    return {
      files: [],
      summary: "Unable to extract embedded files",
      hasScripts: false,
      hasConfigs: false,
      hasDiagrams: false,
      hasSpreadsheets: false,
    };
  }
}

/**
 * Format embedded files for inclusion in AI analysis.
 * Returns a string representation suitable for the AI prompt.
 */
export function formatEmbeddedFilesForAnalysis(result: EmbeddedFilesResult): string {
  if (result.files.length === 0) {
    return "";
  }

  const sections: string[] = [
    "\n\n=== EMBEDDED FILES IN DOCUMENT ===",
    result.summary,
    ""
  ];

  // Include text content of scripts and configs
  const textFiles = result.files.filter(f => f.isTextBased && f.content);

  for (const file of textFiles) {
    sections.push(`--- ${file.name} (${file.type}) ---`);

    // Truncate very long files
    const maxLength = 10000;
    if (file.content && file.content.length > maxLength) {
      sections.push(file.content.substring(0, maxLength));
      sections.push(`... [truncated, ${file.content.length - maxLength} more characters]`);
    } else {
      sections.push(file.content || "");
    }
    sections.push("");
  }

  // List binary files (images, spreadsheets) without content
  const binaryFiles = result.files.filter(f => !f.isTextBased);
  if (binaryFiles.length > 0) {
    sections.push("--- Binary Files (not shown) ---");
    for (const file of binaryFiles) {
      const sizeKB = (file.size / 1024).toFixed(1);
      sections.push(`- ${file.name} (${file.type}, ${sizeKB} KB)`);
    }
  }

  sections.push("=== END EMBEDDED FILES ===\n");

  return sections.join("\n");
}

/**
 * Check if embedded files are relevant for CAB change scoring.
 * Returns scoring context for the AI.
 */
export function getEmbeddedFilesScoringContext(result: EmbeddedFilesResult, changeType: string): string {
  if (changeType !== "CAB Change") {
    return "";
  }

  if (result.files.length === 0) {
    return `
EMBEDDED FILES SCORING NOTE:
This CAB Change document does NOT contain any embedded files (configuration scripts, network diagrams, spreadsheets, etc.).
For high-risk CAB changes, embedded supporting documentation typically improves the quality of the MOP.
Consider recommending that the author include:
- Configuration scripts or command sequences
- Network topology diagrams
- Device lists or IP allocation spreadsheets
- Rollback configuration files
`;
  }

  const scoringNotes: string[] = [
    "\nEMBEDDED FILES SCORING NOTES:",
    "This CAB Change document includes embedded files. Consider these in your scoring:"
  ];

  if (result.hasScripts) {
    scoringNotes.push("- SCRIPTS INCLUDED: The MOP contains configuration scripts. Verify they match the documented steps and include proper error handling.");
  }

  if (result.hasConfigs) {
    scoringNotes.push("- CONFIG FILES INCLUDED: Configuration files are embedded. Check for completeness and consistency with the procedure.");
  }

  if (result.hasDiagrams) {
    scoringNotes.push("- DIAGRAMS INCLUDED: Network diagrams or images are embedded. These help clarify the change scope.");
  }

  if (result.hasSpreadsheets) {
    scoringNotes.push("- SPREADSHEETS INCLUDED: Spreadsheets (possibly device lists, IP plans) are embedded. These support planning and rollback.");
  }

  scoringNotes.push("");
  scoringNotes.push("SCORING ADJUSTMENT: The presence of well-organized supporting files (scripts, diagrams, data) should positively influence scores, particularly for Operation Steps and Rollback Steps sections.");

  return scoringNotes.join("\n");
}
