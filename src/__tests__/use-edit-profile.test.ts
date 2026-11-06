import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useEditProfile } from '@/hooks/use-edit-profile';

const mockUpdateProfile = jest.fn();
const mockUpdateUserData = jest.fn();
const mockBack = jest.fn();
const mockDispatch = jest.fn();
const mockPreventRemove = jest.fn();
const mockRouter = { back: mockBack };
let mockUser: Record<string, unknown>;

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useNavigation: () => ({ dispatch: mockDispatch }),
}));
jest.mock('expo-router/react-navigation', () => ({
  usePreventRemove: (...args: unknown[]) => mockPreventRemove(...args),
}));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [mockUpdateProfile, { loading: false }],
}));
jest.mock('@/context/auth.context', () => ({
  useAuth: () => ({
    user: mockUser,
    updateUserData: mockUpdateUserData,
  }),
}));
jest.mock('@/hooks/use-azure-upload', () => ({
  useAzureUpload: () => ({ isUploading: false, selectAndUpload: jest.fn() }),
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockUser = {
    fullName: 'Nguyễn Văn An',
    bio: 'Giới thiệu cũ',
    gender: 'MALE',
    dateOfBirth: '1998-05-20',
  };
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

test('sends only edited fields so unedited values are never overwritten', async () => {
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => result.current.setBio('Giới thiệu mới'));
  await act(async () => {
    await result.current.handleSave();
  });
  expect(mockUpdateProfile).toHaveBeenCalledWith({
    variables: { input: { bio: 'Giới thiệu mới' } },
  });
});

test('keeps the saved birth date when the form opened before it was loaded', async () => {
  mockUser = { fullName: 'Nguyễn Văn An', bio: 'Giới thiệu cũ' };
  const { result } = await renderHook(() => useEditProfile());
  expect(result.current.dateOfBirth).toBe('');
  await act(async () => result.current.setBio('Giới thiệu mới'));
  await act(async () => {
    await result.current.handleSave();
  });
  const { input } = mockUpdateProfile.mock.calls[0][0].variables;
  expect(input).not.toHaveProperty('dateOfBirth');
});

test('does not call the API when nothing changed', async () => {
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => {
    expect(await result.current.handleSave()).toBe(false);
  });
  expect(mockUpdateProfile).not.toHaveBeenCalled();
});

test('asks before discarding edits and leaves only when confirmed', async () => {
  const { result } = await renderHook(() => useEditProfile());
  expect(mockPreventRemove).toHaveBeenLastCalledWith(false, expect.any(Function));
  await act(async () => result.current.setBio('Giới thiệu mới'));
  const [isPrevented, onPrevented] = mockPreventRemove.mock.lastCall;
  expect(isPrevented).toBe(true);

  const action = { type: 'GO_BACK' };
  onPrevented({ data: { action } });
  const buttons = (Alert.alert as jest.Mock).mock.calls[0][2];
  expect(mockDispatch).not.toHaveBeenCalled();
  buttons.find((button: { text: string }) => button.text === 'Bỏ thay đổi').onPress();
  expect(mockDispatch).toHaveBeenCalledWith(action);
});

test('releases the exit guard before leaving after a successful save', async () => {
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => result.current.setBio('Giới thiệu mới'));
  await act(async () => {
    await result.current.handleSave();
  });
  expect(mockPreventRemove).toHaveBeenLastCalledWith(false, expect.any(Function));
  expect(mockBack).toHaveBeenCalledTimes(1);
});

test('keeps edits and the exit guard when saving fails', async () => {
  mockUpdateProfile.mockRejectedValue(new Error('Network request failed'));
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => result.current.setBio('Giới thiệu mới'));
  await act(async () => {
    expect(await result.current.handleSave()).toBe(false);
  });
  expect(result.current.bio).toBe('Giới thiệu mới');
  expect(mockPreventRemove).toHaveBeenLastCalledWith(true, expect.any(Function));
  expect(mockBack).not.toHaveBeenCalled();
});

test('shows field errors and does not call the API for an invalid name', async () => {
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => result.current.setFullName('12345'));
  await act(async () => {
    expect(await result.current.handleSave()).toBe(false);
  });
  expect(result.current.errors.fullName).toEqual(expect.any(String));
  expect(mockUpdateProfile).not.toHaveBeenCalled();
  await act(async () => result.current.setFullName('Nguyễn Văn Bình'));
  expect(result.current.errors.fullName).toBeUndefined();
});

test('clears gender when the selected option is tapped again', async () => {
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => result.current.toggleGender('MALE'));
  expect(result.current.gender).toBeUndefined();
  await act(async () => {
    await result.current.handleSave();
  });
  expect(mockUpdateProfile).toHaveBeenCalledWith({
    variables: { input: expect.objectContaining({ gender: null }) },
  });
});

test('only reports changes that differ from the saved profile', async () => {
  const { result } = await renderHook(() => useEditProfile());
  expect(result.current.isDirty).toBe(false);
  await act(async () => result.current.setBio('  Giới thiệu cũ  '));
  expect(result.current.isDirty).toBe(false);
  await act(async () => result.current.setDateOfBirth('1999-01-01'));
  expect(result.current.isDirty).toBe(true);
  await act(async () => result.current.setDateOfBirth('1998-05-20'));
  expect(result.current.isDirty).toBe(false);
});

test('translates a raw API rejection before showing it', async () => {
  mockUpdateProfile.mockRejectedValue(new Error('Bad Request Exception'));
  const { result } = await renderHook(() => useEditProfile());
  await act(async () => result.current.setBio('Giới thiệu mới'));
  await act(async () => {
    expect(await result.current.handleSave()).toBe(false);
  });
  expect(Alert.alert).toHaveBeenCalledWith(
    'Lỗi cập nhật',
    'Không thể cập nhật hồ sơ. Kiểm tra kết nối và thử lại.',
  );
});
