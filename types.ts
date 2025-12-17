export interface TemplateConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius: number;
}

export interface Template {
  id: string;
  name: string;
  frameImageSrc: string; // Base64 data URL
  config: TemplateConfig;
  originalWidth: number;
  originalHeight: number;
}

export type AppView = 'home' | 'editor' | 'generator';
