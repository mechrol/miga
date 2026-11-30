import type { ComponentType } from 'react';

export type ModuleContext =
  | 'learning_series'
  | 'monodisciplinary_practice';

export interface AppModule {
  id: string;
  context: ModuleContext;
  label: string;
  component: ComponentType;
}
export type SeriesModuleDefinition = AppModule & { context: 'learning_series' };
