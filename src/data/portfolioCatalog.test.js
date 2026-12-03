import { describe, it, expect } from 'vitest';
import {
  PROFILE,
  COMPETENCY_TAGS,
  EXPERIENCES,
  DESIGN_PROFILE,
  DESIGN_FILTER_CATEGORIES,
  CREATIVE_PROJECTS,
  OTHER_CREATIVE_PROJECTS,
  CREATIVE_VIDEOS,
  CREATIVE_DISCIPLINES,
  CREATIVE_PROJECT_IDS_LIST,
  OTHER_CREATIVE_IDS_LIST,
  CREATIVE_VIDEO_IDS_LIST,
  PORTFOLIO_PROJECT_CATALOG,
  BUSINESS_SECTION_ORDER,
  PORTFOLIO_SECTION_ORDER,
  SECTION_LABELS,
} from './portfolioCatalog';

describe('portfolioCatalog seam', () => {
  it('exposes profile contact, education, and competency tag mappings to valid experiences', () => {
    expect(PROFILE.name).toBe('Lê Hoàng Nam');
    expect(PROFILE.contact.email).toBe('namlehoang.work@gmail.com');

    const expIds = new Set(EXPERIENCES.map((e) => e.id));
    expect(expIds.size).toBe(3);

    COMPETENCY_TAGS.forEach((tag) => {
      expect(tag.roleIds.length).toBeGreaterThan(0);
      tag.roleIds.forEach((roleId) => {
        expect(expIds.has(roleId)).toBe(true);
      });
    });
  });

  it('derives PORTFOLIO_PROJECT_CATALOG directly from CREATIVE_PROJECTS without divergence', () => {
    expect(PORTFOLIO_PROJECT_CATALOG).toEqual([
      { id: 'viettel-ai-race-2026', title: 'Viettel AI Race 2026', org: 'Viettel Group' },
      { id: 'viettel-talent-ecosystem', title: 'Viettel Talent 2026', org: 'Viettel Group' },
      { id: 'bullseye-in-s19ht', title: 'Bullseye in S19HT', org: 'FTU Forum' },
      { id: 'nhts-ftu-2025', title: 'FTU Open Day 2025', org: 'FTU' },
      { id: 'ftu-admissions-social', title: 'FTU Admissions Social Suite', org: 'FTU' },
      { id: 'ctv-nhts-station-63', title: 'Station 63 - Crew Recruitment', org: 'FTU' },
    ]);

    expect(CREATIVE_PROJECTS.map((p) => p.id)).toEqual(CREATIVE_PROJECT_IDS_LIST);
    expect(OTHER_CREATIVE_PROJECTS.map((o) => o.id)).toEqual(OTHER_CREATIVE_IDS_LIST);
    expect(CREATIVE_VIDEOS.map((v) => v.id)).toEqual(CREATIVE_VIDEO_IDS_LIST);
    expect(CREATIVE_PROJECTS.map((p) => p.id)).toEqual(
      PORTFOLIO_PROJECT_CATALOG.map((p) => p.id)
    );
    expect(DESIGN_PROFILE.tools.length).toBe(4);
    expect(DESIGN_FILTER_CATEGORIES[0].id).toBe('all');
    expect(CREATIVE_DISCIPLINES.length).toBe(8);
  });

  it('defines canonical single-scroll section orders and labels shared across surfaces', () => {
    expect(BUSINESS_SECTION_ORDER).toEqual(['biz-hero', 'work', 'education', 'contact']);
    expect(PORTFOLIO_SECTION_ORDER).toEqual([
      'creative-hero',
      'creative-works',
      'creative-videos',
      'creative-other',
      'creative-craft',
      'creative-contact',
    ]);

    [...BUSINESS_SECTION_ORDER, ...PORTFOLIO_SECTION_ORDER].forEach((sectionId) => {
      expect(typeof SECTION_LABELS[sectionId]).toBe('string');
      expect(SECTION_LABELS[sectionId].length).toBeGreaterThan(0);
    });
  });
});
