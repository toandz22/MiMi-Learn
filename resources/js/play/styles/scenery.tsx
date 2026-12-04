import { type ComponentType } from 'react';

import { ForestScenery } from './forest-scenery';

/** Cảnh nền theo mã `PlayStyleDef.scenery`. Thêm style Phase 2 = thêm một mục ở đây. */
export const SCENERY: Record<string, ComponentType> = { forest: ForestScenery };
