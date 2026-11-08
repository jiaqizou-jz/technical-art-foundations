export interface MaterialSource {
  sourceUrl: `https://${string}`;
  attribution: string;
  destination?: `/materials/${string}`;
  fileType: string;
  byteSize?: number;
  disposition: 'mirrored' | 'linked';
}

export const materialSources: MaterialSource[] = [
  {
    sourceUrl: 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1',
    attribution: 'Course staff',
    destination: '/materials/week-01-intro-to-tech-art.pdf',
    fileType: 'application/pdf',
    byteSize: 14_802_171,
    disposition: 'mirrored',
  },
  {
    sourceUrl: 'https://canvas.duke.edu/courses/87130/files/5370548?wrap=1',
    attribution: 'Course staff',
    destination: '/materials/week-01-intro-to-tech-art.png',
    fileType: 'image/png',
    byteSize: 725_276,
    disposition: 'mirrored',
  },
];
