// Minimal module declaration for expo-image-picker to silence missing-type errors
declare module 'expo-image-picker' {
  export type ImagePickerResult = {
    cancelled: boolean;
    assets?: Array<{
      uri: string;
      width?: number;
      height?: number;
      fileSize?: number;
      type?: string;
      fileName?: string;
    }>;
  };

  export function requestMediaLibraryPermissionsAsync(): Promise<{ status: string }>; 
  export function launchImageLibraryAsync(options?: any): Promise<ImagePickerResult>;
  export function launchCameraAsync(options?: any): Promise<ImagePickerResult>;
  export const MediaTypeOptions: {
    Images: string;
    Videos: string;
    All: string;
  };
}
