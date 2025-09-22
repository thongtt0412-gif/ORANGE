
export interface SampleImage {
  file: File;
  base64: string;
  mimeType: string;
  previewUrl: string;
}

export type ResolutionOption = 'HD' | '2K' | '4K' | '8K';

export type AspectRatioOption = '9:16' | '1:1' | '16:9';
