import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useEditProfile } from '@/hooks/use-edit-profile';

const mockUpdateProfile = jest.fn();
const mockUpdateUserData = jest.fn();
const mockBack = jest.fn();

jest.mock('expo-router', () => ({ useRouter: () => ({ back: mockBack }) }));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [mockUpdateProfile, { loading: false }],
}));
jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({
    user: { fullName: 'Nguyễn Văn An', bio: 'Giới thiệu cũ', dateOfBirth: '1998-05-20' },
    updateUserData: mockUpdateUserData,
  }),
}));
jest.mock('@/hooks/use-azure-upload', () => ({
  useAzureUpload: () => ({ isUploading: false, selectAndUpload: jest.fn() }),
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockUpdateProfile.mockResolvedValue({
    data: { updateProfile: { fullName: 'Nguyễn Văn An', bio: '', dateOfBirth: null } },
  });
});

afterEach(() => jest.restoreAllMocks());

test('sends explicit clearing values when existing optional fields are erased', async () => {
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => {
    result.current.setBio('   ');
    result.current.setDateOfBirth('');
  });
  await act(async () => {
    expect(await result.current.handleSave()).toBe(true);
  });
  expect(mockUpdateProfile).toHaveBeenCalledWith({
    variables: {
      input: expect.objectContaining({ bio: '', dateOfBirth: null }),
    },
  });
  expect(mockUpdateUserData).toHaveBeenCalledWith(
    expect.objectContaining({ bio: '', dateOfBirth: null }),
  );
  expect(mockBack).toHaveBeenCalledTimes(1);
});

test('preserves existing optional fields when saving without editing them', async () => {
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => {
    await result.current.handleSave();
  });
  expect(mockUpdateProfile).toHaveBeenCalledWith({
    variables: {
      input: expect.objectContaining({ bio: 'Giới thiệu cũ', dateOfBirth: '1998-05-20' }),
    },
  });
});
