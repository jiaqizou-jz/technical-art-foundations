import downloads from './slide-downloads.json';
import { canvas } from './canvas';

const release = 'https://github.com/jiaqizou-jz/technical-art-foundations/releases/download/fall-2026-instructor-slides';

export const instructorDecks = Object.entries(downloads).map(([slug, asset]) => {
  const module = canvas.modules.find(({ week }) => week === asset.week);
  const source = module?.slides.find(({ url }) => url === asset.sourceUrl);
  if (!module || !source) throw new Error(`The original Canvas slide link is missing for ${slug}`);
  const title = source.title.replace(/^Download\s+/, '');

  return {
    ...asset,
    slug,
    heading: title.replace(/^Week \d+\s*[-:]\s*|\s*— PowerPoint \(\.pptx\)$|\s+\((?:slides|student slides with notes|PowerPoint|\.pptx)\)$|\.pdf$/gi, ''),
    moduleTitle: module.title,
    path: `/slides/${slug}/`,
    downloadUrl: `${release}/${asset.file}`,
    format: asset.file.endsWith('.pdf') ? 'PDF' : 'PowerPoint',
    size: `${(asset.bytes / 1_000_000).toFixed(1)} MB`,
  };
});

export const deckBySource = new Map(instructorDecks.map((deck) => [deck.sourceUrl, deck]));
