import { gql } from '@apollo/client';
import { useMutation, useQuery } from '@apollo/client/react';
import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { formatVietnamDisplayDate } from '@/lib/trip-calendar';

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
const STATES = { QUEUED: 'Đã tiếp nhận', ASSIGNED: 'Đang xử lý', RESOLVED: 'Đã có kết quả' };
const date = (value: string) => formatVietnamDisplayDate(value) || 'Không rõ ngày';

function SubjectInfo({ subject }: { subject: Subject }) {
  return (
    <View className="gap-1">
      <Text className="text-sm text-muted">
        {subject.role === 'DRIVER' ? 'Tài xế' : 'Hành khách'} · {date(subject.departure)}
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
      responses: { response: string; createdAt: string }[];
    };
  }>(DETAIL, { variables: { id }, fetchPolicy: 'network-only' });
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
      phoneSuffix: string | null;
      issues: Issue[];
      subject: Subject;
    };
  }>(CATALOG, { variables: { bookingId, tripId }, fetchPolicy: 'network-only' });
  const [topic, setTopic] = useState<string>();
  const [issue, setIssue] = useState<Issue>();
  const [answer, setAnswer] = useState('');
  const [submit, result] = useMutation<{ submitSupportCase: { id: string } }>(SUBMIT);
  const request = useRef<{ input: string; id: string } | undefined>(undefined);
  const pending = useRef(false);
  const catalog = data?.postTripSupportCatalog;
  if (loading) return <LoadingState />;
  if (error || !catalog)
    return <ErrorState message="Không tải được danh mục hỗ trợ." onRetry={() => void refetch()} />;
  const topics = new Map(catalog.issues.map((item) => [item.topicKey, item.topicLabel]));
  return (
    <>
      <View className="rounded-xl border border-border bg-surface p-4">
        <SubjectInfo subject={catalog.subject} />
      </View>
      {!topics.size ? <Text className="text-muted">Chưa có mục hỗ trợ phù hợp.</Text> : null}
      <Text className="font-bold text-ink">Chọn chủ đề</Text>
      <View className="flex-row flex-wrap gap-2">
        {Array.from(topics, ([key, label]) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: topic === key }}
            onPress={() => {
              setTopic(key);
              setIssue(undefined);
              setAnswer('');
            }}
            className={`min-h-11 justify-center rounded-xl border px-3 py-2 ${topic === key ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
          >
            <Text className="font-semibold text-ink">{label}</Text>
          </Pressable>
        ))}
      </View>
      {catalog.issues
        .filter((item) => item.topicKey === topic)
        .map((item) => (
          <Pressable
            key={item.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: issue?.key === item.key }}
            onPress={() => {
              if (item.openCaseId) open(item.openCaseId);
              else if (item.key !== issue?.key) {
                setIssue(item);
                setAnswer('');
              }
            }}
            className={`rounded-xl border p-4 ${issue?.key === item.key ? 'border-primary bg-primary-soft' : 'border-border bg-surface'}`}
          >
            <Text className="text-ink">{item.label}</Text>
            {item.openCaseId ? (
              <Text className="text-sm text-primary">Xem yêu cầu đang mở</Text>
            ) : null}
          </Pressable>
        ))}
      {issue ? (
        <>
          <Text className="text-ink">
            {issue.prompt} {issue.answerRequired ? '(Bắt buộc)' : '(Tùy chọn)'}
          </Text>
          <TextInput
            accessibilityLabel={issue.prompt}
            value={answer}
            onChangeText={setAnswer}
            maxLength={2000}
            multiline
            className="min-h-20 rounded-xl border border-border bg-surface p-3 text-ink"
          />
          {catalog.phoneSuffix ? (
            <Text className="text-sm text-muted">
              Điện thoại đã xác thực · •••• {catalog.phoneSuffix}
            </Text>
          ) : null}
          <Text className="text-sm text-muted">
            Quản trị viên có thể xem tin nhắn liên quan để xử lý báo cáo.
          </Text>
          <Action
            label={result.loading ? 'Đang gửi…' : 'Gửi yêu cầu'}
            disabled={result.loading || (issue.answerRequired && !answer.trim())}
            onPress={() => {
              if (pending.current) return;
              const input = `${issue.key}:${answer.trim()}`;
              if (request.current?.input !== input) request.current = { input, id: randomUUID() };
              pending.current = true;
              void submit({
                variables: {
                  input: {
                    bookingId,
                    tripId,
                    issueKey: issue.key,
                    answer: answer.trim(),
                    clientRequestId: request.current.id,
                  },
                },
              })
                .then(({ data: next }) => {
                  if (next?.submitSupportCase.id) open(next.submitSupportCase.id);
                })
                .catch(() => undefined)
                .finally(() => {
                  pending.current = false;
                });
            }}
          />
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
  const { id, bookingId, tripId } = useLocalSearchParams<{
    id?: string;
    bookingId?: string;
    tripId?: string;
  }>();
  const intake = !id && Boolean(bookingId || tripId);
  const open = (caseId: string) =>
    router.replace({ pathname: '/support-cases', params: { id: caseId } });
  return (
    <Screen
      scroll
      keyboardAvoiding
      contentClassName="gap-3 p-4 pb-8"
      header={
        <ScreenHeader
          title={intake ? 'Báo cáo sự cố' : 'Yêu cầu hỗ trợ'}
          onBack={id ? () => router.dismissTo('/support-cases') : undefined}
        />
      }
    >
      {id ? (
        <CaseDetail key={id} id={id} open={open} />
      ) : intake ? (
        <Intake key={bookingId ?? tripId} bookingId={bookingId} tripId={tripId} open={open} />
      ) : (
        <CaseList
          open={(caseId) => router.push({ pathname: '/support-cases', params: { id: caseId } })}
        />
      )}
    </Screen>
  );
}
