import type { SeriesModuleDefinition } from './contract';
import SeriesPage from './series/components/SeriesPage';

export const modules = [
  { id: 'seria', context: 'learning_series', label: 'Seria', component: SeriesPage },
] satisfies SeriesModuleDefinition[];
