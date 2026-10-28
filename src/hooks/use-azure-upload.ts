import { useState } from 'react';
import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApolloClient } from '@apollo/client/react';
import * as FileSystem from 'expo-file-system/legacy';
import { GET_PRESIGNED_UPLOAD_URL, PresignedUrlData } from '@/graphql/queries/driver.queries';

export type UploadPurpose =
  'IDENTITY_CARD' | 'DRIVER_LICENSE' | 'VEHICLE_REGISTRATION' | 'AVATAR' | 'VEHICLE_PHOTO';

export interface UploadResult {
  localUri: string;
  /** Read URL for Image preview (may include SAS). */
  fileUrl: string;
  /** Blob key to send to GraphQL mutations. */
  storageKey: string;
}

export function useAzureUpload() {
  const apolloClient = useApolloClient();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  const pickImage = async (
    sourceType: 'camera' | 'library',
  ): Promise<ImagePicker.ImagePickerAsset | null> => {
    // ── Web Platform Handler ──
    if (Platform.OS === 'web') {
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false, // on web, allowsEditing can freeze modal
          quality: 0.8,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          return result.assets[0];
        }
        return null;
      } catch (err: any) {
        console.warn('Expo ImagePicker web fallback to input element:', err);
        // Fallback: Create dynamic hidden input element on web browser
        return new Promise<ImagePicker.ImagePickerAsset | null>((resolve) => {
          if (typeof document === 'undefined') return resolve(null);
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = (e: any) => {
            const file = e.target?.files?.[0];
            if (file) {
              const url = URL.createObjectURL(file);
              resolve({
                uri: url,
                fileName: file.name,
                mimeType: file.type || 'image/jpeg',
                width: 0,
                height: 0,
                file,
              } as any);
            } else {
              resolve(null);
            }
          };
          input.click();
        });
      }
    }

    // ── Native Mobile Platform Handler ──
    if (sourceType === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Cần cấp quyền', 'Ứng dụng cần quyền truy cập Camera để chụp ảnh giấy tờ.');
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        return result.assets[0];
      }
    } else {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Cần cấp quyền', 'Ứng dụng cần quyền truy cập Thư viện ảnh để chọn tài liệu.');
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        return result.assets[0];
      }
    }

    return null;
  };

  const uploadAssetToAzure = async (
    asset: ImagePicker.ImagePickerAsset,
    purpose: UploadPurpose,
  ): Promise<UploadResult> => {
    setIsUploading(true);
    setUploadProgress('Đang xử lý tệp ảnh...');

    try {
      const fileName = asset.fileName || `doc_${Date.now()}.jpg`;

      // Determine valid mimeType (fallback to image/jpeg)
      const rawMime = asset.mimeType || '';
      let mimeType = 'image/jpeg';
      if (rawMime.includes('png') || fileName.toLowerCase().endsWith('.png')) {
        mimeType = 'image/png';
      } else if (rawMime.includes('webp') || fileName.toLowerCase().endsWith('.webp')) {
        mimeType = 'image/webp';
      }

      // 1. Get Presigned SAS URL from Backend
      setUploadProgress('Đang lấy liên kết tải lên an toàn...');
      const { data } = await apolloClient.query<{ getPresignedUploadUrl: PresignedUrlData }>({
        query: GET_PRESIGNED_UPLOAD_URL,
        variables: {
          input: {
            purpose,
            fileName,
            mimeType,
          },
        },
        fetchPolicy: 'network-only',
      });

      if (!data?.getPresignedUploadUrl) {
        throw new Error('Không nhận được liên kết tải lên an toàn từ máy chủ.');
      }

      const { uploadUrl, fileUrl, key: storageKey } = data.getPresignedUploadUrl;

      // 2. Direct HTTP PUT upload to Azure Blob Storage
      setUploadProgress('Đang tải ảnh lên máy chủ Azure...');

      if (Platform.OS === 'web') {
        let blob: Blob;
        if ((asset as any).file instanceof Blob) {
          blob = (asset as any).file;
        } else {
          const fileResponse = await fetch(asset.uri);
          blob = await fileResponse.blob();
        }

        const azureResponse = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': mimeType,
            'x-ms-blob-type': 'BlockBlob',
          },
          body: blob,
        });

        if (!azureResponse.ok && !uploadUrl.includes('mock-storage')) {
          throw new Error(`Lỗi tải ảnh lên máy chủ (${azureResponse.status})`);
        }
      } else {
        // Native (Android Emulator / Device / iOS):
        // Stream directly from local asset URI via native FileSystem to ensure
        // correct binary transfer and mandatory Content-Length header for Azure BlockBlob.
        const uploadResponse = await FileSystem.uploadAsync(uploadUrl, asset.uri, {
          httpMethod: 'PUT',
          uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
          headers: {
            'Content-Type': mimeType,
            'x-ms-blob-type': 'BlockBlob',
          },
        });

        if (uploadResponse.status < 200 || uploadResponse.status >= 300) {
          if (!uploadUrl.includes('mock-storage')) {
            throw new Error(`Lỗi tải ảnh lên máy chủ (${uploadResponse.status})`);
          }
        }
      }

      setUploadProgress(null);
      setIsUploading(false);

      return {
        localUri: asset.uri,
        fileUrl,
        storageKey,
      };
    } catch (error: any) {
      setIsUploading(false);
      setUploadProgress(null);
      const isCors = Platform.OS === 'web' && error?.message?.includes('Failed to fetch');
      const msg = isCors
        ? 'Lỗi kết nối Azure Blob (CORS): Trình duyệt web đã chặn tải lên. Vui lòng bật CORS cho origin web trên Azure Portal Storage Account.'
        : error.message || 'Không thể tải ảnh lên. Vui lòng thử lại sau.';
      Alert.alert('Lỗi tải ảnh', msg);
      throw error;
    }
  };

  const selectAndUpload = async (
    purpose: UploadPurpose,
    dialogTitle = 'Chọn nguồn ảnh',
  ): Promise<UploadResult | null> => {
    // ── On Web: Direct file picker without mobile modal alert ──
    if (Platform.OS === 'web') {
      const asset = await pickImage('library');
      if (asset) {
        try {
          return await uploadAssetToAzure(asset, purpose);
        } catch {
          return null;
        }
      }
      return null;
    }

    // ── On Native: Alert modal to choose Camera or Library ──
    return new Promise((resolve) => {
      Alert.alert(
        dialogTitle,
        'Bạn muốn chụp ảnh trực tiếp từ máy ảnh hay chọn ảnh có sẵn trong thư viện?',
        [
          {
            text: 'Chụp ảnh mới',
            onPress: async () => {
              const asset = await pickImage('camera');
              if (asset) {
                try {
                  const res = await uploadAssetToAzure(asset, purpose);
                  resolve(res);
                } catch {
                  resolve(null);
                }
              } else {
                resolve(null);
              }
            },
          },
          {
            text: 'Chọn từ thư viện',
            onPress: async () => {
              const asset = await pickImage('library');
              if (asset) {
                try {
                  const res = await uploadAssetToAzure(asset, purpose);
                  resolve(res);
                } catch {
                  resolve(null);
                }
              } else {
                resolve(null);
              }
            },
          },
          {
            text: 'Hủy',
            style: 'cancel',
            onPress: () => resolve(null),
          },
        ],
      );
    });
  };

  return {
    isUploading,
    uploadProgress,
    selectAndUpload,
  };
}
