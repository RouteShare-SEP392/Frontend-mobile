// SRS #18 Rate Driver — stars, quick tags, comment; reason required at ≤ 2 stars (3.2.29).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Avatar, Chip, Field, Stars } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { TRIPS } from '../../mock/data';
import { useGo } from '../../navigation';

const POSITIVE = ['Lái xe êm', 'Đúng giờ', 'Thân thiện', 'Xe sạch sẽ', 'Đón đúng điểm'];
const NEGATIVE = ['Đến trễ', 'Lái ẩu', 'Thái độ chưa tốt', 'Sai điểm đón'];
const LABEL = ['', 'Rất tệ', 'Chưa tốt', 'Bình thường', 'Tốt', 'Tuyệt vời'];

export function RateDriverScreen() {
  const go = useGo();
  const trip = TRIPS[0];
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const needsReason = stars > 0 && stars <= 2;
  const toggle = (tag: string) =>
    setTags(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]);

  return (
    <ProtoScreen
      title="Đánh giá tài xế"
      background="bg-surface"
      footer={
        <Button
          disabled={stars === 0 || (needsReason && comment.trim().length === 0)}
          onPress={() => go('home', 'replace')}
        >
          Gửi đánh giá
        </Button>
      }
    >
      <View className="items-center">
        <Avatar name={trip.driver} size={72} />
        <Text className="text-lg font-bold text-ink mt-3">{trip.driver}</Text>
        <Text className="text-sm text-muted">
          {trip.pickup} → {trip.dropoff}
        </Text>
        <Text className="text-xl font-bold text-ink mt-6">Chuyến đi thế nào?</Text>
        <View className="mt-3">
          <Stars value={stars} size="xl" onChange={setStars} />
        </View>
        <Text className="text-sm font-semibold text-primary mt-2 h-5">{LABEL[stars]}</Text>
      </View>
      {stars > 0 ? (
        <>
          <Text className="text-sm font-medium text-ink mt-4 mb-2">
            {stars >= 4 ? 'Điều gì khiến bạn hài lòng?' : 'Điều gì chưa tốt?'}
          </Text>
          <View className="flex-row flex-wrap">
            {(stars >= 4 ? POSITIVE : NEGATIVE).map((tag) => (
              <Chip
                key={tag}
                label={tag}
                selected={tags.includes(tag)}
                onPress={() => toggle(tag)}
              />
            ))}
          </View>
          <View className="mt-3">
            <Field
              label={needsReason ? 'Lý do (bắt buộc)' : 'Nhận xét thêm (không bắt buộc)'}
              multiline
              value={comment}
              onChangeText={setComment}
              maxLength={500}
              placeholder="Chia sẻ trải nghiệm của bạn"
              error={
                needsReason && comment.trim().length === 0
                  ? 'Vui lòng nêu lý do khi đánh giá từ 2 sao trở xuống.'
                  : undefined
              }
            />
          </View>
        </>
      ) : null}
    </ProtoScreen>
  );
}
