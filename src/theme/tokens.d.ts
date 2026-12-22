type Ramp = Readonly<Record<number, string>>;

export declare const palette: Readonly<{
  brand: Ramp;
  lime: Ramp;
  neutral: Ramp;
  red: Ramp;
  amber: Ramp;
  green: Ramp;
  blue: Ramp;
  violet: Ramp;
  white: string;
  black: string;
}>;

export type SemanticToken =
  | 'primary'
  | 'primary-strong'
  | 'primary-soft'
  | 'selection-soft'
  | 'primary-border'
  | 'on-primary'
  | 'accent'
  | 'on-accent'
  | 'ink'
  | 'muted'
  | 'subtle'
  | 'canvas'
  | 'surface'
  | 'surface-muted'
  | 'border'
  | 'border-strong'
  | 'home-fog'
  | 'home-city-roof'
  | 'home-city-wall'
  | 'home-city-shadow'
  | 'tab-glass'
  | 'success'
  | 'success-soft'
  | 'warning'
  | 'warning-strong'
  | 'warning-soft'
  | 'danger'
  | 'danger-strong'
  | 'danger-soft'
  | 'info'
  | 'info-strong'
  | 'info-soft'
  | 'star'
  | 'service-violet'
  | 'service-violet-soft'
  | 'expiring'
  | 'expiring-soft'
  | 'recurring'
  | 'assistantHighlight'
  | 'assistantShell'
  | 'assistantShade'
  | 'assistantVisor'
  | 'assistantVisorDark'
  | 'assistantShadow'
  | 'assistantAntenna'
  | 'assistantLight'
  | 'assistantSide'
  | 'assistantFace';

export type MapToken =
  | 'user'
  | 'pickup'
  | 'dropoff'
  | 'rest'
  | 'vehicle'
  | 'vehicle-outline'
  | 'motorbike-frame'
  | 'motorbike-rider'
  | 'motorbike-helmet'
  | 'land'
  | 'road'
  | 'origin-pin'
  | 'dest-pin'
  | 'route'
  | 'route-estimated'
  | 'route-context'
  | 'passenger-pickup'
  | 'passenger-dropoff'
  | 'passenger-mixed'
  | 'territory'
  | 'territory-text';

export declare const semantic: Readonly<Record<SemanticToken, string>>;
export declare const map: Readonly<Record<MapToken, string>>;

export type ArtToken =
  | 'green-hi'
  | 'green'
  | 'green-lo'
  | 'lime-hi'
  | 'lime'
  | 'lime-lo'
  | 'amber-hi'
  | 'amber'
  | 'amber-lo'
  | 'blue-hi'
  | 'blue'
  | 'blue-lo'
  | 'red-hi'
  | 'red'
  | 'red-lo'
  | 'paper-hi'
  | 'paper'
  | 'paper-lo'
  | 'glass-hi'
  | 'glass'
  | 'tire'
  | 'steel'
  | 'ink'
  | 'shadow'
  | 'mono-top'
  | 'mono-left'
  | 'mono-right'
  | 'mono-dark'
  | 'mono-glass'
  | 'carpool-body'
  | 'carpool-mint'
  | 'carpool-trim'
  | 'carpool-glass'
  | 'carpool-terracotta'
  | 'skin'
  | 'hair';

export declare const art: Readonly<Record<ArtToken, string>>;
