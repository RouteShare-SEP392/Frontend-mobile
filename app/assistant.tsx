import React, { useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, ArrowUp, ArrowUpRight, History, Search } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AssistantMark } from '@/components/assistant/assistant-mark';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/context/auth.context';
import { useAiAssistant } from '@/hooks/use-ai-assistant';
import { formatEstimatedVnd } from '@/lib/cost-estimate';
import { formatVietnamDisplayTimestamp } from '@/lib/trip-calendar';

export default function AssistantScreen() {
  const { user } = useAuth();
  return <AssistantChat key={user?.id ?? ''} owner={user?.id ?? ''} />;
}

function AssistantChat({ owner }: { owner: string }) {
  const router = useRouter();
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const scroll = useRef<ScrollView>(null);
  const composer = useRef<TextInput>(null);
  const [text, setText] = useState('');
  const { available, conversation, busy, error, send, selectPlace, startNew } =
    useAiAssistant(owner);
  const messages = conversation?.messages ?? [];
  const choices = conversation?.placeChoices;
  const choiceId = conversation?.choiceId;
  const results = conversation?.results;
  const criteria = conversation?.criteria;
  const submit = async () => {
    if (await send(text)) setText('');
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-row items-center gap-3 border-b border-border px-4 py-2">
        <Pressable
          onPress={() => router.back()}
          className="min-h-11 min-w-11 items-center justify-center rounded-full bg-surface-muted"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Icon icon={ArrowLeft} />
        </Pressable>
        <AssistantMark />
        <Text accessibilityRole="header" className="flex-1 text-lg font-bold text-ink">
          Trợ lý AI
        </Text>
        {available && (
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            className="min-h-11 justify-center px-2"
            onPress={async () => {
              if (await startNew()) setText('');
            }}
          >
            <Text className="font-semibold text-primary">Chat mới</Text>
          </Pressable>
        )}
      </View>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
          contentContainerClassName="gap-5 px-5 py-6"
        >
          {!messages.length && (
            <View className="items-start gap-3">
              <AssistantMark size={64} motion={focused ? 'entrance' : 'none'} />
              <Text accessibilityRole="header" className="text-2xl font-bold text-ink">
                Bạn muốn đi đâu?
              </Text>
              <Text className="text-base text-muted">
                {available
                  ? 'Bạn có thể nhập “Tìm hai ghế đi Biên Hòa” để bắt đầu.'
                  : 'Chat chưa khả dụng. Bạn có thể tìm chuyến hoặc xem lịch sử ngay trong RouteShare.'}
              </Text>
            </View>
          )}
          {messages.map((message) => (
            <View
              key={message.id}
              className={
                message.role === 'user'
                  ? 'max-w-[90%] self-end rounded-2xl bg-primary-soft px-4 py-3'
                  : 'max-w-[92%] self-start rounded-2xl bg-surface-muted px-4 py-3'
              }
            >
              <Text className="text-base text-ink">{message.text}</Text>
            </View>
          ))}
          {choiceId && Boolean(choices?.length) && (
            <View className="gap-2">
              {choices?.map((place) => (
                <Pressable
                  key={place.placeId}
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => {
                    void selectPlace(choiceId, place.placeId);
                  }}
                  className="min-h-11 justify-center rounded-xl border border-border bg-surface px-3 py-2 active:bg-surface-muted disabled:opacity-50"
                >
                  <Text className="text-base text-ink">{place.label}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {results && criteria && (
            <View className="gap-3">
              <View className="gap-2 rounded-2xl bg-primary-soft p-4">
                {!!criteria.pickupText && (
                  <Text className="font-semibold text-ink">Đón tại {criteria.pickupText}</Text>
                )}
                {!!criteria.destinationText && (
                  <Text className="font-semibold text-ink">Đến {criteria.destinationText}</Text>
                )}
                {!!criteria.departureText && (
                  <Text className="text-muted">
                    {Number.isFinite(Date.parse(criteria.departureText))
                      ? formatVietnamDisplayTimestamp(criteria.departureText)
                      : criteria.departureText}
                  </Text>
                )}
                {!!criteria.seatsNeeded && (
                  <Text className="text-muted">{criteria.seatsNeeded} ghế</Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => composer.current?.focus()}
                  className="min-h-11 self-start justify-center pr-3"
                >
                  <Text className="font-semibold text-primary">Sửa tiêu chí</Text>
                </Pressable>
              </View>
              {results.map((trip) => {
                const amount = trip.estimatedTotalAmount?.trim()
                  ? Number(trip.estimatedTotalAmount)
                  : NaN;
                return (
                  <View
                    key={trip.tripId}
                    className="gap-1 rounded-2xl border border-border bg-surface p-4"
                  >
                    <Text className="font-semibold text-ink">
                      Đón lúc {formatVietnamDisplayTimestamp(trip.plannedPickupTime)}
                    </Text>
                    <Text className="text-muted">
                      {trip.availableSeatsOnSegment} ghế trống trên đoạn đi
                    </Text>
                    {Number.isFinite(amount) && amount >= 0 && (
                      <Text className="text-ink">{formatEstimatedVnd(amount)} ước tính</Text>
                    )}
                  </View>
                );
              })}
            </View>
          )}
          {busy && (
            <View className="flex-row items-center gap-2" accessibilityLiveRegion="polite">
              <AssistantMark size={28} motion={focused ? 'working' : 'none'} />
              <Text className="text-muted">Đang xử lý…</Text>
            </View>
          )}
          {error && (
            <Text accessibilityRole="alert" className="text-danger">
              {error}
            </Text>
          )}
          <View className="gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/search')}
              className="min-h-12 flex-row items-center gap-3 rounded-2xl bg-primary-soft px-4 py-3 active:opacity-80"
            >
              <Icon icon={Search} tone="primary" />
              <Text className="flex-1 font-semibold text-primary">Tìm chuyến</Text>
              <Icon icon={ArrowUpRight} tone="primary" size="sm" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/trip-history')}
              className="min-h-12 flex-row items-center gap-3 rounded-2xl border border-border px-4 py-3 active:bg-surface-muted"
            >
              <Icon icon={History} />
              <Text className="flex-1 font-semibold text-ink">Xem lịch sử</Text>
              <Icon icon={ArrowUpRight} tone="subtle" size="sm" />
            </Pressable>
          </View>
        </ScrollView>
        {available && (
          <View className="flex-row items-end gap-2 border-t border-border px-4 py-3">
            <TextInput
              ref={composer}
              accessibilityLabel="Tin nhắn"
              className="max-h-32 min-h-11 flex-1 rounded-2xl bg-surface-muted px-4 py-3 text-base text-ink"
              placeholder="Nhập tin nhắn"
              multiline
              maxLength={2000}
              editable={!busy}
              value={text}
              onChangeText={setText}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Gửi tin nhắn"
              disabled={busy || !text.trim()}
              onPress={submit}
              className="h-11 w-11 items-center justify-center rounded-full bg-primary disabled:opacity-40"
            >
              <Icon icon={ArrowUp} tone="on-primary" />
            </Pressable>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
