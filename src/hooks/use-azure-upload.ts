import { useState } from 'react';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApolloClient } from '@apollo/client/react';
import { GET_PRESIGNED_UPLOAD_URL, PresignedUrlData } from '@/graphql/queries/driver.queries';

export type UploadPurpose =
  'IDENTITY_CARD' | 'DRIVER_LICENSE' | 'VEHICLE_REGISTRATION' | 'AVATAR' | 'VEHICLE_PHOTO';

export interface UploadResult {
  localUri: string;
  fileUrl: string;
}

export function useAzureUpload() {
  const apolloClient = useApolloClient();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  const pickImage = async (
    sourceType: 'camera' | 'library',
  ): Promise<ImagePicker.ImagePickerAsset | null> => {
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
    setUploadProgress('Đang lấy liên kết tải lên an toàn...');

    try {
      const fileName = asset.fileName || `doc_${Date.now()}.jpg`;

      // 1. Get Presigned SAS URL from Backend
      const { data } = await apolloClient.query<{ getPresignedUploadUrl: PresignedUrlData }>({
        query: GET_PRESIGNED_UPLOAD_URL,
        variables: {
          input: {
            purpose,
            fileName,
            mimeType: 'image/jpeg',
          },
        },
        fetchPolicy: 'network-only',
      });

      if (!data?.getPresignedUploadUrl) {
        throw new Error('Không nhận được liên kết tải lên an toàn từ máy chủ.');
      }

      const { uploadUrl, fileUrl } = data.getPresignedUploadUrl;

      // 2. Read local file as blob
      setUploadProgress('Đang tải ảnh lên máy chủ...');
      const fileResponse = await fetch(asset.uri);
      const blob = await fileResponse.blob();

      // 3. Direct HTTP PUT upload to Azure Blob Storage
      const azureResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'image/jpeg',
          'x-ms-blob-type': 'BlockBlob',
        },
        body: blob,
      });

      if (!azureResponse.ok && !uploadUrl.includes('mock-storage')) {
        throw new Error(`Lỗi tải ảnh lên máy chủ (${azureResponse.status})`);
      }

      setUploadProgress(null);
      setIsUploading(false);

      return {
        localUri: asset.uri,
        fileUrl,
      };
    } catch (error: any) {
      setIsUploading(false);
      setUploadProgress(null);
      Alert.alert('Lỗi tải ảnh', error.message || 'Không thể tải ảnh lên. Vui lòng thử lại sau.');
      throw error;
    }
  };

  const selectAndUpload = async (
    purpose: UploadPurpose,
    dialogTitle = 'Chọn nguồn ảnh',
  ): Promise<UploadResult | null> => {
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
