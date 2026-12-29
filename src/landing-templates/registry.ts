import type { ComponentType } from 'react';
import type { LandingTemplateProps } from './types';
import Template01 from './lp-01/Template01';
import Template02 from './lp-02/Template02';
import Template03 from './lp-03/Template03';
import Template04 from './lp-04/Template04';
import Template05 from './lp-05/Template05';

export const landingTemplateRegistry: Record<
  string,
  ComponentType<LandingTemplateProps>
> = {
  'lp-01': Template01,
  'lp-02': Template02,
  'lp-03': Template03,
  'lp-04': Template04,
  'lp-05': Template05,
};

export function getLandingTemplate(
  templateId?: string
): ComponentType<LandingTemplateProps> {
  if (templateId && landingTemplateRegistry[templateId]) {
    return landingTemplateRegistry[templateId];
  }
  return Template01;
}
