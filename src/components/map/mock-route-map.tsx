import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, Text as SvgText } from 'react-native-svg';

interface Props {
  height?: number;
  showDetailTags?: boolean;
}

export function MockRouteMap({ height = 260, showDetailTags = false }: Props) {
  return (
    <View style={[styles.container, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 380 260">
        {/* Background Land */}
        <Rect width="380" height="260" fill="#f0f5f2" />

        {/* River Paths (Sài Gòn River stylization) */}
        <Path
          d="M-20,130 C40,110 80,140 120,100 C160,60 220,120 280,70 C320,40 360,80 400,60"
          stroke="#d1e7dd"
          strokeWidth="14"
          fill="none"
        />
        <Path
          d="M60,260 C90,200 130,170 170,180 C210,190 260,150 300,200 C340,240 380,210 400,220"
          stroke="#d1e7dd"
          strokeWidth="10"
          fill="none"
        />

        {/* Secondary Road Network Grid */}
        <Path
          d="M0,40 L380,50 M0,90 L380,95 M0,160 L380,150 M0,220 L380,215"
          stroke="#e2ebe6"
          strokeWidth="2"
          fill="none"
        />
        <Path
          d="M60,0 L70,260 M140,0 L130,260 M220,0 L230,260 M310,0 L300,260"
          stroke="#e2ebe6"
          strokeWidth="2"
          fill="none"
        />

        {/* Area Labels */}
        <SvgText x="190" y="145" fontSize="16" fontWeight="bold" fill="#5B6660" textAnchor="middle">
          Ho Chi Minh City
        </SvgText>
        <SvgText x="90" y="70" fontSize="10" fill="#9ca3af" textAnchor="middle">
          GÒ VẤP
        </SvgText>
        <SvgText x="130" y="115" fontSize="10" fill="#9ca3af" textAnchor="middle">
          BÌNH THẠNH
        </SvgText>
        <SvgText x="230" y="80" fontSize="10" fill="#9ca3af" textAnchor="middle">
          THỦ ĐỨC
        </SvgText>
        <SvgText x="320" y="75" fontSize="10" fill="#9ca3af" textAnchor="middle">
          Q.9 / FPT
        </SvgText>
        <SvgText x="100" y="200" fontSize="10" fill="#9ca3af" textAnchor="middle">
          QUẬN 1
        </SvgText>

        {/* ── Main Green Route Path (Car Route) ── */}
        <Path
          d="M290,45 L250,90 L220,140 L160,165 L105,185"
          stroke="#1F5C45"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Checkpoint 1: ĐH FPT (Pickup - Blue / Green) */}
        <Circle cx="290" cy="45" r="7" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5" />

        {/* Checkpoint 2: Chợ Bến Thành (Dropoff - Orange) */}
        <Rect
          x="99"
          y="179"
          width="12"
          height="12"
          rx="3"
          fill="#C8F25A"
          stroke="#ffffff"
          strokeWidth="2"
        />
      </Svg>

      {/* Floating Detail Tags if on Detail screen */}
      {showDetailTags && (
        <>
          <View style={styles.topPill}>
            <Text style={styles.topPillText}>↗ 18.5 km · 07:00</Text>
          </View>

          <View style={styles.routeTagPill}>
            <Text style={styles.routeTagText}>Chặng đi của bạn</Text>
          </View>

          <View style={styles.pickupPin}>
            <View style={styles.greenDot} />
            <Text style={styles.pinText}>Điểm đón · FPT</Text>
          </View>

          <View style={styles.dropoffPin}>
            <View style={styles.orangeDot} />
            <Text style={styles.pinText}>Điểm trả · Bến Thành</Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    backgroundColor: '#f0f5f2',
    overflow: 'hidden',
  },
  topPill: {
    position: 'absolute',
    top: 14,
    left: 16,
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  topPillText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#143D2E',
  },
  routeTagPill: {
    position: 'absolute',
    top: 14,
    right: 54,
    backgroundColor: '#ffffff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#EAF4EE',
  },
  routeTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1F5C45',
  },
  pickupPin: {
    position: 'absolute',
    top: 48,
    right: 28,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1F5C45',
    marginRight: 4,
  },
  dropoffPin: {
    position: 'absolute',
    bottom: 30,
    left: 45,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  orangeDot: {
    width: 6,
    height: 6,
    borderRadius: 2,
    backgroundColor: '#C8F25A',
    marginRight: 4,
  },
  pinText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1A1F1C',
  },
});
