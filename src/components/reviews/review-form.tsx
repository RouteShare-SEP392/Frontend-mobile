import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { RatingPicker } from '@/components/booking/rating-picker';
import { isLowRating, needsReviewReason } from '@/lib/review-rules';
import { REVIEW_TAGS, type ReviewDraft } from '@/types/review';
export function ReviewForm({
  role,
  value,
  onChange,
  disabled = false,
}: {
  role: 'DRIVER' | 'PASSENGER';
  value: ReviewDraft;
  onChange: (v: ReviewDraft) => void;
  disabled?: boolean;
}) {
  const low = isLowRating(value.rating);
  return (
    <View>
      <View className="my-4">
        <RatingPicker
          value={value.rating}
          onChange={(n) =>
            onChange({
              ...value,
              rating: n,
              feedbackCodes: isLowRating(n) ? [] : value.feedbackCodes,
            })
          }
          readOnly={disabled}
        />
      </View>
      <Text className="text-center text-xs text-muted">
        {value.rating ? `${value.rating}/5 sao` : 'Chạm để chọn số sao'}
      </Text>
      {!low && (
        <View className="flex-row flex-wrap gap-2 mt-4">
          {REVIEW_TAGS[role].map(([code, label]) => (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityState={{ selected: value.feedbackCodes.includes(code) }}
              disabled={disabled}
              onPress={() =>
                onChange({
                  ...value,
                  feedbackCodes: value.feedbackCodes.includes(code)
                    ? value.feedbackCodes.filter((c) => c !== code)
                    : [...value.feedbackCodes, code],
                })
              }
              className={`min-h-11 rounded-full px-3 justify-center border ${value.feedbackCodes.includes(code) ? 'bg-primary-soft border-primary' : 'bg-surface border-border'}`}
            >
              <Text
                className={
                  value.feedbackCodes.includes(code) ? 'text-primary font-semibold' : 'text-muted'
                }
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      <TextInput
        accessibilityLabel={low ? 'Lý do đánh giá thấp, bắt buộc' : 'Nhận xét không bắt buộc'}
        value={value.comment}
        onChangeText={(comment) => onChange({ ...value, comment })}
        editable={!disabled}
        placeholder={low ? 'Nhập lý do (bắt buộc)' : 'Chia sẻ thêm (không bắt buộc)'}
        maxLength={500}
        multiline
        textAlignVertical="top"
        className="border border-border bg-canvas rounded-xl p-3 min-h-20 mt-4 text-ink"
      />
      {needsReviewReason(value) && (
        <Text className="text-xs text-danger mt-2">
          Vui lòng cho biết lý do khi đánh giá từ 2 sao trở xuống.
        </Text>
      )}
      <Text className="text-xs text-muted mt-2">Sau khi gửi, đánh giá không thể sửa.</Text>
    </View>
  );
}
