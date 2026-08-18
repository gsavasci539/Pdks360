declare module 'expo-image-picker' {
  export interface ImagePickerResult {
    cancelled: boolean;
    uri?: string;
    width?: number;
    height?: number;
    type?: string;
    base64?: string;
    exif?: any;
    assetId?: string;
  }

  export interface ImagePickerOptions {
    mediaTypes?: 'Images' | 'Videos' | 'All';
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
    base64?: boolean;
    exif?: boolean;
  }

  export interface PermissionStatus {
    status: string;
    canAskAgain: boolean;
    granted: boolean;
    expires: string;
  }

  export function launchImageLibraryAsync(options?: ImagePickerOptions): Promise<ImagePickerResult>;
  export function launchCameraAsync(options?: ImagePickerOptions): Promise<ImagePickerResult>;
  export function getMediaLibraryPermissionsAsync(): Promise<PermissionStatus>;
  export function requestMediaLibraryPermissionsAsync(): Promise<PermissionStatus>;
  export function getCameraPermissionsAsync(): Promise<PermissionStatus>;
  export function requestCameraPermissionsAsync(): Promise<PermissionStatus>;
}
