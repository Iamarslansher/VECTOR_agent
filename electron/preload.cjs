const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("vector", {
  sendMessage: (message, persona) => ipcRenderer.invoke("assistant:send", { message, persona }),
  getMemory: () => ipcRenderer.invoke("memory:list"),
  deleteMemory: (id) => ipcRenderer.invoke("memory:delete", id),
  addMemory: (fact) => ipcRenderer.invoke("memory:add", fact),
  getHistory: () => ipcRenderer.invoke("history:list"),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  setPersona: (persona) => ipcRenderer.invoke("settings:persona", persona),
  setMuted: (muted) => ipcRenderer.invoke("settings:muted", muted),
  togglePin: () => ipcRenderer.invoke("window:toggle-pin"),
  minimize: () => ipcRenderer.invoke("window:minimize"),
  close: () => ipcRenderer.invoke("window:close"),
});
