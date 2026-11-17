/**
 * Uber-style solid glyphs exposed with the lucide component shape, so
 * screens can pass them to `Icon`, `IconButton`, `Button` and `ListRow` unchanged.
 * Line-weight UI controls (chevrons, X, plus, arrows) stay on lucide on purpose.
 */
import React from 'react';
import Svg, { Path } from 'react-native-svg';
import type { LucideIcon } from 'lucide-react-native';
import { UBER_GLYPH_PATHS, type UberGlyphName } from '@/components/ui/uber-glyph';

function solid(name: UberGlyphName): LucideIcon {
  function SolidGlyph({ size = 24, color = 'currentColor' }: { size?: number; color?: string }) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d={UBER_GLYPH_PATHS[name]} fill={color} fillRule="evenodd" />
      </Svg>
    );
  }
  SolidGlyph.displayName = `Solid(${name})`;
  return SolidGlyph as unknown as LucideIcon;
}

export const Award = solid('award');
export const BadgeCheck = solid('verified');
export const Bell = solid('bell');
export const Bike = solid('bike');
export const Briefcase = solid('briefcase');
export const Calendar = solid('calendar');
export const CalendarClock = solid('calendar-clock');
export const Camera = solid('camera');
export const Car = solid('car');
export const CarFront = solid('car-front');
export const CircleAlert = solid('alert');
export const CircleCheck = solid('check-circle');
export const CircleCheckBig = solid('check-circle');
export const CircleHelp = solid('help');
export const CircleX = solid('cancel');
export const Clock = solid('clock');
export const Clock3 = solid('clock');
export const Coffee = solid('coffee');
export const CornerUpRight = solid('turn-right');
export const DoorOpen = solid('door');
export const Driver = solid('driver');
export const Download = solid('download');
export const ArrowDownToLine = solid('download');
export const ArrowUpDown = solid('swap');
export const FileText = solid('document');
export const Footprints = solid('walk');
export const Heart = solid('heart');
export const History = solid('history');
export const Hourglass = solid('clock');
export const House = solid('home');
export const IdCard = solid('idcard');
export const ImagePlus = solid('image');
export const Info = solid('info');
export const KeyRound = solid('key');
export const Landmark = solid('bank');
export const LocateFixed = solid('locate');
export const Lock = solid('lock');
export const Mail = solid('mail');
export const Map = solid('map');
export const MapPin = solid('pin');
export const MessageSquare = solid('chat');
export const Navigation = solid('navigation');
export const Pencil = solid('pencil');
export const Phone = solid('phone');
export const Play = solid('play');
export const QrCode = solid('qr');
export const Receipt = solid('receipt');
export const RefreshCw = solid('refresh');
export const Repeat = solid('repeat');
export const RotateCcw = solid('history');
export const Route = solid('route');
export const ScanLine = solid('scan');
export const Search = solid('search');
export const Send = solid('send');
export const Settings = solid('settings');
export const Share2 = solid('share');
export const ShieldAlert = solid('shield-alert');
export const ShieldCheck = solid('shield');
export const Siren = solid('sos');
export const SlidersHorizontal = solid('filter');
export const Smartphone = solid('smartphone');
export const Sparkles = solid('sparkles');
export const Star = solid('star');
export const Timer = solid('clock');
export const Trash = solid('trash');
export const Trash2 = solid('trash');
export const TriangleAlert = solid('warning');
export const UserPlus = solid('user-plus');
export const UserRound = solid('account');
export const Users = solid('users');
export const Wallet = solid('wallet');
export const Wrench = solid('wrench');
export const Zap = solid('bolt');
