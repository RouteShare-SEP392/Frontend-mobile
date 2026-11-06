import { CombinedGraphQLErrors } from '@apollo/client/errors';
import {
  dateToIsoDate,
  formatDateOfBirth,
  getDateOfBirthError,
  getFullNameError,
  isoDateToDate,
  updateProfileError,
} from '@/lib/profile-form';

const today = new Date(2026, 10, 5);

describe('date of birth', () => {
  test('displays Vietnamese order without shifting the calendar day', () => {
    expect(formatDateOfBirth('1998-05-20')).toBe('20/05/1998');
    expect(formatDateOfBirth('1998-05-20T00:00:00.000Z')).toBe('20/05/1998');
    expect(formatDateOfBirth(null)).toBeNull();
    expect(dateToIsoDate(isoDateToDate('1998-05-20'))).toBe('1998-05-20');
  });

  test.each([
    ['', undefined],
    ['1998-05-20', undefined],
    ['2026-11-05', undefined],
    ['1900-01-01', undefined],
    ['2026-11-06', 'Ngày sinh không được nằm trong tương lai.'],
    ['1899-12-31', 'Năm sinh phải từ năm 1900 trở đi.'],
    ['2000-02-30', 'Ngày sinh không hợp lệ.'],
    ['20/05/1998', 'Ngày sinh không hợp lệ.'],
  ])('%s', (value, expected) => {
    expect(getDateOfBirthError(value, today)).toBe(expected);
  });
});

describe('full name', () => {
  test.each(['Nguyễn Văn An', "O'Neil", 'Trần-Lê Minh', 'Nguyen V.'])('accepts %s', (name) => {
    expect(getFullNameError(name)).toBeUndefined();
  });

  test.each(['', ' a ', '12345', '<b>!!', 'a'.repeat(101)])('rejects %j', (name) => {
    expect(getFullNameError(name)).toEqual(expect.any(String));
  });

  test('does not block an existing name that predates the rule', () => {
    expect(getFullNameError('Tài xế 01', 'Tài xế 01')).toBeUndefined();
    expect(getFullNameError('Tài xế 02', 'Tài xế 01')).toEqual(expect.any(String));
  });
});

describe('update errors', () => {
  const rejected = (message: string, code = 'BAD_REQUEST') =>
    new CombinedGraphQLErrors({ errors: [{ message, extensions: { code } }] });

  test('never shows the raw English rejection', () => {
    expect(updateProfileError(rejected('Bad Request Exception'))).toBe(
      'Thông tin hồ sơ không hợp lệ. Vui lòng kiểm tra lại.',
    );
  });

  test('keeps a specific rejection from the API', () => {
    const message = 'Ngày sinh phải là ngày hợp lệ và không nằm trong tương lai.';
    expect(updateProfileError(rejected(message))).toBe(message);
  });

  test('explains connection failures', () => {
    expect(updateProfileError(new Error('Network request failed'))).toBe(
      'Không thể cập nhật hồ sơ. Kiểm tra kết nối và thử lại.',
    );
  });
});
