import type {
  AssetDefinition,
  ContentSet,
  GeneratedAssetDefinition,
  ScenarioDefinition,
} from './types';

export type ResolvedContent = {
  contentSet: ContentSet;
  scenario: ScenarioDefinition;
  assetsById: Map<string, AssetDefinition>;
};

export function resolveContentSet(contentSet: ContentSet, scenarioId: string): ResolvedContent {
  const scenario = contentSet.scenarios.find((candidate) => candidate.id === scenarioId);

  if (!scenario) {
    throw new Error(`Scenario "${scenarioId}" was not found in content set "${contentSet.id}".`);
  }

  const assetsById = new Map(contentSet.assets.map((asset) => [asset.id, asset]));

  ensureGeneratedAsset(assetsById.get(scenario.attack.visuals.releaseEffectAssetId), 'pulse-release');
  ensureGeneratedAsset(assetsById.get(scenario.attack.visuals.projectileEffectAssetId), 'arrow-flight');
  ensureGeneratedAsset(assetsById.get(scenario.attack.visuals.impactEffectAssetId), 'impact-burst');

  return {
    assetsById,
    contentSet,
    scenario,
  };
}

function ensureGeneratedAsset(asset: AssetDefinition | undefined, generator: GeneratedAssetDefinition['generator']) {
  if (!asset || asset.kind !== 'generated' || asset.generator !== generator) {
    throw new Error(`Expected generated asset "${generator}" to be present in the content set.`);
  }
}
