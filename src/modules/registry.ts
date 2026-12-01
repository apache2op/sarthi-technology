import contentManifest from "./content/module.json";

export type ModuleManifest = {
  name: string;
  version: string;
  enabled: boolean;
  description: string;
  dependsOn: string[];
  provides: string[];
  entry: string;
};

/**
 * Explicit registry. Add a manifest here (or generate this file from the
 * module folders) when a new domain module is introduced. Pages never import
 * a module's infrastructure directly.
 */
export type RegisteredModule = ModuleManifest & { path: string };

const manifests: ModuleManifest[] = [contentManifest as ModuleManifest];

export const moduleRegistry: RegisteredModule[] = manifests
  .filter((manifest) => manifest.enabled)
  .map((manifest) => ({
    ...manifest,
    path: `src/modules/${manifest.name}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function getEnabledModules(): RegisteredModule[] {
  return moduleRegistry;
}
