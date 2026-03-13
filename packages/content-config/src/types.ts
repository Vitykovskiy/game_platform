export type AssetKind = 'sprite-sheet' | 'frame-sequence' | 'generated';

export type SpriteSheetAssetDefinition = {
  id: string;
  kind: 'sprite-sheet';
  image: {
    src: string;
  };
  grid: {
    frameWidth: number;
    frameHeight: number;
    columns: number;
    rows: number;
    totalFrames?: number;
  };
};

export type FrameSequenceAssetDefinition = {
  id: string;
  kind: 'frame-sequence';
  frames: {
    src: string;
  }[];
};

export type GeneratedAssetDefinition = {
  id: string;
  kind: 'generated';
  generator:
    | 'arrow-flight'
    | 'pulse-release'
    | 'impact-burst';
};

export type AssetDefinition =
  | SpriteSheetAssetDefinition
  | FrameSequenceAssetDefinition
  | GeneratedAssetDefinition;

export type EnemyDefinition = {
  id: string;
  name: string;
  spawn: {
    x: number;
    y: number;
  };
  radius: number;
  speed: number;
};

export type AttackTimelineDefinition = {
  windupMs: number;
  releaseMs: number;
  impactMs: number;
  recoverMs: number;
};

export type AttackVisualConfig = {
  releaseEffectAssetId: string;
  projectileEffectAssetId: string;
  impactEffectAssetId: string;
};

export type AttackAudioConfig = {
  windupCue: 'bow-draw';
  releaseCue: 'bow-release';
  impactCue: 'arrow-impact';
};

export type ScenarioDefinition = {
  id: string;
  title: string;
  viewport: {
    width: number;
    height: number;
  };
  player: {
    spawn: {
      x: number;
      y: number;
    };
    radius: number;
  };
  attack: {
    timeline: AttackTimelineDefinition;
    visuals: AttackVisualConfig;
    audio: AttackAudioConfig;
  };
  enemies: EnemyDefinition[];
};

export type ContentSet = {
  id: string;
  title: string;
  assets: AssetDefinition[];
  scenarios: ScenarioDefinition[];
};
