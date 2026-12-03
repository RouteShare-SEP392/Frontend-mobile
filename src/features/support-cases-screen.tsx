import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { ChevronRight, ClipboardList, ImagePlus, Phone, X } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { formatVietnamDisplayDate, formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';
import { useAzureUpload } from '@/hooks/use-azure-upload';
import { RecentSupportSubjects } from '@/features/recent-support-subjects';

const FIELDS = gql`
  fragment SupportCaseFields on SupportCase {
    id
    bookingId
    tripId
    issueLabel
    status
    createdAt
    subject {
      departure
      pickup
      dropoff
      role
    }
  }
`;
const LIST = gql`
  query MySupportCases($before: ID) {
    mySupportCases(before: $before) {
      ...SupportCaseFields
    }
  }
  ${FIELDS}
`;
const DETAIL = gql`
  query MySupportCase($id: ID!) {
    mySupportCase(id: $id) {
      ...SupportCaseFields
      prompt
      answer
      photoUrls
      responses {
        response
        createdAt
      }
    }
  }
  ${FIELDS}
`;
const CATALOG = gql`
  query PostTripSupportCatalog($bookingId: ID, $tripId: ID) {
    postTripSupportCatalog(bookingId: $bookingId, tripId: $tripId) {
      bookingCode
      counterpartName
      phoneSuffix
      subject {
        departure
        pickup
        dropoff
        role
      }
      issues {
        key
        label
        prompt
        answerRequired
        topicKey
        topicLabel
        openCaseId
      }
    }
  }
`;
const SUBMIT = gql`
  mutation SubmitSupportCase($input: SubmitSupportCaseInput!) {
    submitSupportCase(input: $input) {
      id
    }
  }
`;
const REOPEN = gql`
  mutation ReopenSupportCase($id: ID!, $reason: String!) {
    reopenSupportCase(id: $id, reason: $reason) {
      id
    }
  }
`;

type CaseRow = {
  id: string;
  issueLabel: string;
  status: 'QUEUED' | 'ASSIGNED' | 'RESOLVED';
  createdAt: string;
  bookingId?: string;
  tripId?: string;
  subject: Subject;
};
type Subject = { departure: string; pickup?: string; dropoff?: string; role: string };
type Issue = {
  key: string;
  label: string;
  prompt: string;
  answerRequired: boolean;
  topicKey: string;
  topicLabel: string;
  openCaseId?: string;
};
const DETAIL_TITLE = 'Cung cấp thông tin sự cố';
const FOLLOW_UP_QUESTIONS: Record<string, string> = {
  pickup_dropoff:
    'Sự việc xảy ra lúc mấy giờ? Điểm hẹn và vị trí thực tế có gì khác nhau? Bạn đã liên hệ với bên còn lại chưa?',
  payment: 'App hiển thị bao nhiêu? Bạn thực tế đã trả hoặc nhận bao nhiêu? Chuyện xảy ra lúc nào?',
  lost_items: 'Món đồ có màu sắc hoặc đặc điểm gì? Bạn nhìn thấy lần cuối khi nào, ở đâu?',
  safety: 'Sự việc xảy ra lúc nào, ở đâu? Ai có mặt? Điều gì xảy ra tiếp theo?',
  conduct: 'Sự việc xảy ra lúc nào, ở đâu? Bên kia đã nói hoặc làm gì? Có ai chứng kiến không?',
};
const STATES = { QUEUED: 'Đã tiếp nhận', ASSIGNED: 'Đang xử lý', RESOLVED: 'Đã có kết quả' };
const date = (value: string) => formatVietnamDisplayDate(value) || 'Không rõ ngày';

function SubjectInfo({ subject, showTime = false }: { subject: Subject; showTime?: boolean }) {
  const displayDate = showTime ? formatVietnamDisplayTimestamp(subject.departure) : '';
  return (
    <View className="gap-1">
      <Text className="text-sm text-muted">
        {subject.role === 'DRIVER' ? 'Tài xế' : 'Hành khách'} ·{' '}
        {displayDate || date(subject.departure)}
      </Text>
      {subject.pickup && subject.dropoff ? (
        <Text className="text-sm text-ink">
          {subject.pickup} → {subject.dropoff}
        </Text>
      ) : null}
    </View>
  );
}

function Action({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className={`min-h-11 justify-center rounded-xl px-4 py-3 ${disabled ? 'bg-surface-muted' : 'bg-primary-soft'}`}
    >
      <Text className={`font-semibold ${disabled ? 'text-muted' : 'text-primary'}`}>{label}</Text>
    </Pressable>
  );
}

function CaseList({ open }: { open: (id: string) => void }) {
  const { data, loading, error, refetch, fetchMore } = useQuery<{ mySupportCases: CaseRow[] }>(
    LIST,
    {
      fetchPolicy: 'network-only',
    },
  );
  const [more, setMore] = useState(true);
  const [moreBusy, setMoreBusy] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const rows = data?.mySupportCases ?? [];
  const loadMore = async () => {
    setMoreBusy(true);
    setMoreError(false);
    try {
      const result = await fetchMore({
        variables: { before: rows.at(-1)?.id },
        updateQuery: (previous, { fetchMoreResult }) => ({
          mySupportCases: [...previous.mySupportCases, ...fetchMoreResult.mySupportCases],
        }),
      });
      setMore(result.data?.mySupportCases.length === 20);
    } catch {
      setMoreError(true);
    } finally {
      setMoreBusy(false);
    }
  };
  if (loading && !rows.length) return <LoadingState />;
  if (error)
    return <ErrorState message="Không tải được yêu cầu hỗ trợ." onRetry={() => void refetch()} />;
  if (!rows.length) return <Text className="text-muted">Bạn chưa gửi yêu cầu hỗ trợ.</Text>;
  return (
    <>
      {rows.map((row) => (
        <Pressable
          key={row.id}
          accessibilityRole="button"
          onPress={() => open(row.id)}
          className="gap-1 rounded-2xl border border-border bg-surface p-4"
        >
          <Text className="font-bold text-ink">{row.issueLabel}</Text>
          <SubjectInfo subject={row.subject} />
          <Text className="text-sm font-semibold text-primary">{STATES[row.status]}</Text>
        </Pressable>
      ))}
      {moreError ? <Text className="text-danger">Chưa tải được trang tiếp theo.</Text> : null}
      {more && rows.length >= 20 ? (
        <Action
          label={moreBusy ? 'Đang tải…' : 'Xem thêm'}
          disabled={moreBusy}
          onPress={() => void loadMore()}
        />
      ) : null}
    </>
  );
}

function CaseDetail({ id, open }: { id: string; open: (id: string) => void }) {
  const { data, loading, error, refetch } = useQuery<{
    mySupportCase: CaseRow & {
      prompt: string;
      answer: string;
      photoUrls?: string[];
      responses: { response: string; createdAt: string }[];
    };
  }>(DETAIL, { variables: { id }, fetchPolicy: 'no-cache' });
  const [reason, setReason] = useState('');
  const [reopen, reopenState] = useMutation<{ reopenSupportCase: { id: string } }>(REOPEN);
  const row = data?.mySupportCase;
  if (loading && !row) return <LoadingState />;
  if (error || !row)
    return <ErrorState message="Không tải được yêu cầu hỗ trợ." onRetry={() => void refetch()} />;
  return (
    <>
      <View className="gap-2 rounded-2xl border border-border bg-surface p-4">
        <Text className="text-lg font-bold text-ink">{row.issueLabel}</Text>
        <Text className="font-semibold text-primary">{STATES[row.status]}</Text>
        <SubjectInfo subject={row.subject} />
        {row.answer ? <Text className="text-ink">{row.answer}</Text> : null}
        {row.photoUrls?.length ? (
          <View className="flex-row gap-2">
            {row.photoUrls.map((uri, index) => (
              <Image
                key={index}
                source={{ uri }}
                accessibilityLabel={`Ảnh sự cố ${index + 1}`}
                className="h-16 w-16 rounded-lg bg-neutral-100"
              />
            ))}
          </View>
        ) : null}
      </View>
      {row.responses.map((result, index) => (
        <View key={`${result.createdAt}:${index}`} className="gap-2 rounded-2xl bg-surface p-4">
          <Text className="font-bold text-ink">Kết quả xử lý · {date(result.createdAt)}</Text>
          <Text className="text-ink">{result.response}</Text>
        </View>
      ))}
      {row.status === 'RESOLVED' ? (
        <>
          <TextInput
            accessibilityLabel="Lý do cần hỗ trợ thêm"
            placeholder="Bạn còn cần hỗ trợ gì?"
            value={reason}
            onChangeText={setReason}
            maxLength={2000}
            multiline
            className="min-h-20 rounded-xl border border-border bg-surface p-3 text-ink"
          />
          <Action
            label="Cần hỗ trợ thêm"
            disabled={!reason.trim() || reopenState.loading}
            onPress={() => {
              void reopen({ variables: { id, reason: reason.trim() } })
                .then(({ data: result }) => {
                  if (result?.reopenSupportCase.id === id) {
                    setReason('');
                    void refetch();
                  } else if (result?.reopenSupportCase.id) open(result.reopenSupportCase.id);
                })
                .catch(() => undefined);
            }}
          />
          {reopenState.error ? (
            <Text accessibilityRole="alert" className="text-danger">
              Chưa mở lại được yêu cầu. Vui lòng thử lại.
            </Text>
          ) : null}
        </>
      ) : null}
    </>
  );
}

function Intake({
  bookingId,
  tripId,
  open,
}: {
  bookingId?: string;
  tripId?: string;
  open: (id: string) => void;
}) {
  const { data, loading, error, refetch } = useQuery<{
    postTripSupportCatalog: {
      bookingCode: string | null;
      counterpartName: string | null;
      phoneSuffix: string | null;
      issues: Issue[];
      subject: Subject;
    };
  }>(CATALOG, { variables: { bookingId, tripId }, fetchPolicy: 'network-only' });
  const [topic, setTopic] = useState<string>();
  const [issue, setIssue] = useState<Issue>();
  const [answer, setAnswer] = useState('');
  const [photos, setPhotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const uploadedKeys = useRef(new Map<ImagePicker.ImagePickerAsset, string>());
  const [sending, setSending] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const { uploadAssetToAzure } = useAzureUpload();
  const picking = useRef(false);
  const [submit, result] = useMutation<{ submitSupportCase: { id: string } }>(SUBMIT);
  const request = useRef<{ input: string; id: string } | undefined>(undefined);
  const pending = useRef(false);
  const clearIssueDraft = () => {
    setAnswer('');
    setPhotos([]);
    setPhotoError('');
    uploadedKeys.current.clear();
    request.current = undefined;
    result.reset();
  };
  const pickPhoto = async () => {
    if (picking.current || pending.current || photos.length >= 3) return;
    picking.current = true;
    setPhotoError('');
    try {
      const selected = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        exif: false,
      });
      const asset = selected.assets?.[0];
      if (!asset) return;
      if (asset.fileSize != null && asset.fileSize > 5 * 1024 * 1024) {
        setPhotoError('Mỗi ảnh tối đa 5 MB.');
        return;
      }
      setPhotos((current) => (current.length < 3 ? [...current, asset] : current));
    } catch {
      setPhotoError('Chưa mở được thư viện ảnh. Vui lòng thử lại.');
    } finally {
      picking.current = false;
    }
  };
  const catalog = data?.postTripSupportCatalog;
  if (loading) return <LoadingState />;
  if (error || !catalog)
    return <ErrorState message="Không tải được danh mục hỗ trợ." onRetry={() => void refetch()} />;
  const topics = new Map(catalog.issues.map((item) => [item.topicKey, item.topicLabel]));
  return (
    <>
      <View className="gap-2 rounded-xl border border-border bg-neutral-50 p-4">
        <Text className="font-semibold text-ink">
          {bookingId ? 'Lượt đặt đang báo cáo' : 'Chuyến đang báo cáo'}
        </Text>
        <SubjectInfo subject={catalog.subject} showTime />
        {catalog.counterpartName ? (
          <Text className="text-sm text-ink">
            {catalog.subject.role === 'DRIVER' ? 'Hành khách' : 'Tài xế'}: {catalog.counterpartName}
          </Text>
        ) : null}
        {catalog.bookingCode ? (
          <Text className="text-sm text-muted">Mã đặt chỗ: {catalog.bookingCode}</Text>
        ) : null}
        <Text className="text-sm text-muted">
          Nếu chưa đúng, quay lại để mở đúng {bookingId ? 'lượt đặt' : 'chuyến'}.
        </Text>
      </View>
      <Text className="text-sm text-muted">
        Quản trị viên sẽ xem xét sự cố và phản hồi trong Yêu cầu hỗ trợ. Gửi báo cáo không tự động
        trừ điểm.
      </Text>
      {!topics.size ? <Text className="text-muted">Chưa có mục hỗ trợ phù hợp.</Text> : null}
      <Text className="font-bold text-ink">Chọn chủ đề</Text>
      <View className="flex-row flex-wrap gap-2">
        {Array.from(topics, ([key, label]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: topic === key }}
            disabled={sending}
            onPress={() => {
              if (pending.current || picking.current || key === topic) return;
              setTopic(key);
              setIssue(undefined);
              clearIssueDraft();
            }}
            className={`min-h-11 justify-center rounded-full border px-3 py-2 ${topic === key ? 'border-ink bg-ink' : 'border-border bg-surface'}`}
          >
            <Text className={`font-semibold ${topic === key ? 'text-on-primary' : 'text-ink'}`}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {topic ? <Text className="font-bold text-ink">Chọn sự cố</Text> : null}
      {catalog.issues
        .filter((item) => item.topicKey === topic)
        .map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: issue?.key === item.key }}
            disabled={sending}
            onPress={() => {
              if (pending.current || picking.current) return;
              if (item.openCaseId) open(item.openCaseId);
              else if (item.key !== issue?.key) {
                setIssue(item);
                clearIssueDraft();
              }
            }}
            className={`min-h-12 flex-row items-center gap-3 rounded-xl border px-4 py-3 ${issue?.key === item.key ? 'border-ink bg-neutral-50' : 'border-border bg-surface'}`}
          >
            <View className="min-w-0 flex-1 gap-1">
              <Text className="text-ink">{item.label}</Text>
              {item.openCaseId ? (
                <Text className="text-sm text-primary">Xem yêu cầu đang mở</Text>
              ) : null}
            </View>
            <Icon icon={ChevronRight} tone="muted" size="sm" />
          </Pressable>
        ))}
      {issue ? (
        <>
          <Text className="font-bold text-ink">
            {DETAIL_TITLE} {issue.answerRequired ? '(Bắt buộc)' : '(Tùy chọn)'}
          </Text>
          <TextInput
            accessibilityLabel={DETAIL_TITLE}
            placeholder={`${issue.prompt}\n${FOLLOW_UP_QUESTIONS[issue.topicKey] ?? 'Sự việc xảy ra lúc nào, ở đâu? Bạn cần hỗ trợ gì?'}`}
            value={answer}
            onChangeText={setAnswer}
            editable={!sending}
            maxLength={2000}
            multiline
            textAlignVertical="top"
            className="min-h-36 rounded-xl border border-border bg-surface p-3 text-ink"
          />
          <Text className="font-bold text-ink">Ảnh sự cố · Tối đa 3 ảnh</Text>
          <View className="flex-row gap-2">
            {photos.map((asset, index) => (
              <View key={index} className="relative h-16 w-16">
                <Image
                  source={{ uri: asset.uri }}
                  accessibilityLabel={`Ảnh sự cố ${index + 1}`}
                  className="h-16 w-16 rounded-lg bg-neutral-100"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Xóa ảnh ${index + 1}`}
                  disabled={sending}
                  onPress={() => {
                    uploadedKeys.current.delete(asset);
                    setPhotos((items) => items.filter((item) => item !== asset));
                    setPhotoError('');
                  }}
                  hitSlop={8}
                  className="absolute right-0 top-0 rounded-full bg-surface p-0.5"
                >
                  <Icon icon={X} tone="ink" size="sm" />
                </Pressable>
              </View>
            ))}
            {photos.length < 3 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Thêm ảnh sự cố"
                disabled={sending}
                onPress={() => void pickPhoto()}
                className="h-16 w-16 items-center justify-center rounded-lg border border-dashed border-border bg-neutral-50"
              >
                <Icon icon={ImagePlus} tone="muted" />
              </Pressable>
            ) : null}
          </View>
          {photoError ? (
            <Text accessibilityRole="alert" className="text-danger">
              {photoError}
            </Text>
          ) : null}
          <View className="flex-row items-center gap-2">
            <Icon icon={Phone} tone="muted" size="sm" />
            <Text className="min-w-0 flex-1 text-sm text-muted">
              {catalog.phoneSuffix
                ? `Điện thoại đã xác thực · •••• ${catalog.phoneSuffix}. Vui lòng để ý cuộc gọi hỗ trợ.`
                : 'Chưa có số điện thoại đã xác thực để hỗ trợ viên gọi lại.'}
            </Text>
          </View>
          <Button
            fullWidth
            disabled={sending || (issue.answerRequired && !answer.trim())}
            onPress={() => {
              if (pending.current || picking.current) return;
              pending.current = true;
              setSending(true);
              setPhotoError('');
              void (async () => {
                const photoKeys: string[] = [];
                for (const photo of photos) {
                  let key = uploadedKeys.current.get(photo);
                  if (!key) {
                    try {
                      const uploaded = await uploadAssetToAzure(photo, 'SUPPORT_PHOTO');
                      key = uploaded.storageKey;
                      uploadedKeys.current.set(photo, key);
                    } catch {
                      setPhotoError('Chưa tải được ảnh. Hãy thử gửi lại hoặc xóa ảnh đó.');
                      return;
                    }
                  }
                  photoKeys.push(key);
                }
                const input = JSON.stringify([issue.key, answer.trim(), photoKeys]);
                if (request.current?.input !== input) request.current = { input, id: randomUUID() };
                await submit({
                  variables: {
                    input: {
                      bookingId,
                      tripId,
                      issueKey: issue.key,
                      answer: answer.trim(),
                      ...(photoKeys.length ? { photoKeys } : {}),
                      clientRequestId: request.current.id,
                    },
                  },
                })
                  .then(({ data: next }) => {
                    if (next?.submitSupportCase.id) open(next.submitSupportCase.id);
                  })
                  .catch(() => undefined);
              })().finally(() => {
                pending.current = false;
                setSending(false);
              });
            }}
          >
            {sending ? 'Đang gửi…' : 'Gửi báo cáo sự cố'}
          </Button>
          {result.error ? (
            <Text accessibilityRole="alert" className="text-danger">
              Chưa gửi được báo cáo. Vui lòng thử lại.
            </Text>
          ) : null}
        </>
      ) : null}
    </>
  );
}

export default function SupportCasesScreen() {
  const router = useRouter();
  const { id, bookingId, tripId, pick } = useLocalSearchParams<{
    id?: string;
    bookingId?: string;
    tripId?: string;
    pick?: string;
  }>();
  const intake = !id && Boolean(bookingId || tripId);
  const pickingSubject = !id && !intake && pick === '1';
  const open = (caseId: string) =>
    router.replace({ pathname: '/support-cases', params: { id: caseId } });
  return (
    <Screen
      scroll
      keyboardAvoiding
      background={intake ? 'surface' : 'canvas'}
      contentClassName="gap-3 p-4 pb-8"
      header={
        <ScreenHeader
          title={
            intake ? 'Báo cáo sự cố' : pickingSubject ? 'Tìm chuyến để báo cáo' : 'Yêu cầu hỗ trợ'
          }
          leading={intake ? <Icon icon={ClipboardList} tone="ink" /> : undefined}
          onBack={id ? () => router.dismissTo('/support-cases') : undefined}
        />
      }
    >
      {id ? (
        <CaseDetail key={id} id={id} open={open} />
      ) : intake ? (
        <Intake key={bookingId ?? tripId} bookingId={bookingId} tripId={tripId} open={open} />
      ) : pickingSubject ? (
        <RecentSupportSubjects />
      ) : (
        <>
          <Button
            variant="secondary"
            onPress={() => router.push({ pathname: '/support-cases', params: { pick: '1' } })}
          >
            Tìm chuyến để báo cáo
          </Button>
          <CaseList
            open={(caseId) => router.push({ pathname: '/support-cases', params: { id: caseId } })}
          />
        </>
      )}
    </Screen>
  );
}
