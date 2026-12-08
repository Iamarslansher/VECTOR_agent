import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";

const WINDOWS_APPS = Object.freeze({
  vscode: () => [
    `${process.env.LOCALAPPDATA}\\Programs\\Microsoft VS Code\\Code.exe`,
    `${process.env.ProgramFiles}\\Microsoft VS Code\\Code.exe`,
    `${process.env["ProgramFiles(x86)"]}\\Microsoft VS Code\\Code.exe`,
  ].filter((candidate) => candidate !== "undefined\\Microsoft VS Code\\Code.exe"),
  chrome: () => [
    `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env["ProgramFiles(x86)"]}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  ].filter((candidate) => candidate !== "undefined\\Google\\Chrome\\Application\\chrome.exe"),
  notepad: () => [`${process.env.SystemRoot}\\System32\\notepad.exe`],
  calculator: () => [`${process.env.SystemRoot}\\System32\\calc.exe`],
  terminal: () => [`${process.env.LOCALAPPDATA}\\Microsoft\\WindowsApps\\wt.exe`],
  explorer: () => [`${process.env.SystemRoot}\\explorer.exe`],
});

function launchApp(command) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, [], { detached: true, stdio: "ignore", windowsHide: true });
    child.once("error", reject);
    child.once("spawn", () => {
      child.unref();
      resolve();
    });
  });
}

export const TOOL_DECLARATIONS = [
  {
    name: "open_app",
    description: "Open one supported Windows app by its exact app name.",
    parameters: {
      type: "OBJECT",
      properties: {
        app_name: {
          type: "STRING",
          description: "One of: vscode, chrome, notepad, calculator, terminal, explorer",
        },
      },
      required: ["app_name"],
    },
  },
  {
    name: "open_url",
    description: "Open a validated HTTPS URL in the default browser.",
    parameters: {
      type: "OBJECT",
      properties: { url: { type: "STRING", description: "An HTTPS URL" } },
      required: ["url"],
    },
  },
  {
    name: "save_memory",
    description: "Save a useful user preference or fact for future conversations.",
    parameters: {
      type: "OBJECT",
      properties: { fact: { type: "STRING", description: "A short user preference or fact" } },
      required: ["fact"],
    },
  },
  {
    name: "read_clipboard",
    description: "Read the current text clipboard when the user asks about copied text.",
    parameters: { type: "OBJECT", properties: {} },
  },
  {
    name: "system_status",
    description: "Return basic CPU, memory, uptime, and battery status.",
    parameters: { type: "OBJECT", properties: {} },
  },
];

export function validateHttpsUrl(value) {
  if (typeof value !== "string" || value.length > 2048) {
    throw new Error("URL must be a string under 2048 characters.");
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("The requested URL is invalid.");
  }

  if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
    throw new Error("Only HTTPS URLs without embedded credentials are allowed.");
  }
  return url.toString();
}

export function getSystemStatus() {
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const cpus = os.cpus();
  const load = os.loadavg();

  return {
    platform: os.platform(),
    cpu: cpus[0]?.model ?? "Unknown",
    cpuCores: cpus.length,
    loadAverage: load.map((value) => Number(value.toFixed(2))),
    freeMemoryGb: Number((freeMemory / 1024 ** 3).toFixed(2)),
    totalMemoryGb: Number((totalMemory / 1024 ** 3).toFixed(2)),
    uptimeHours: Number((os.uptime() / 3600).toFixed(1)),
    battery: "Battery telemetry is not available in Node.js core.",
  };
}

export async function executeTool(name, args, services) {
  switch (name) {
    case "open_app": {
      const appName = typeof args?.app_name === "string" ? args.app_name.toLowerCase() : "";
      const candidates = WINDOWS_APPS[appName]?.() ?? [];
      const executable = candidates.find((candidate) => candidate && existsSync(candidate));
      if (!executable) {
        if (!Object.hasOwn(WINDOWS_APPS, appName)) {
          throw new Error("That app is not on the approved app list.");
        }
        throw new Error(`${appName} was not found in its standard Windows installation location.`);
      }
      await launchApp(executable);
      return { message: `Opened ${appName}.` };
    }
    case "open_url": {
      const url = validateHttpsUrl(args?.url);
      await services.openExternal(url);
      return { message: "Opened the HTTPS URL in your default browser.", url };
    }
    case "save_memory": {
      const fact = typeof args?.fact === "string" ? args.fact.trim() : "";
      if (!fact || fact.length > 500) throw new Error("Memory must be between 1 and 500 characters.");
      const memory = await services.saveMemory(fact);
      return { message: "Saved to persistent memory.", memory };
    }
    case "read_clipboard": {
      const text = services.readClipboard();
      return { text: text.slice(0, 12000) || "(Clipboard is empty.)" };
    }
    case "system_status":
      return getSystemStatus();
    default:
      throw new Error(`Unknown tool: ${String(name)}`);
  }
}
