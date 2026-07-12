export {};

declare global {
  interface Window {
    electronAPI: {
      moveBottomRight: () => Promise<void>;
    };
  }
}