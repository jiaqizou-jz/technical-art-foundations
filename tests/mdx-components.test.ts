import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import MdxImage from '../src/components/MdxImage.astro';
import MdxLink from '../src/components/MdxLink.astro';

let container: Awaited<ReturnType<typeof AstroContainer.create>>;

beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('MDX link', () => {
  it('secures external links that open in a new tab', async () => {
    const html = await container.renderToString(MdxLink, {
      props: {
        href: 'https://example.com/reference',
        target: '_blank',
        class: 'reference-link',
      },
      slots: { default: 'Reference' },
    });

    expect(html).toContain('class="reference-link"');
    expect(html).toContain(
      'href="https://example.com/reference" target="_blank" rel="noopener noreferrer"',
    );
    expect(html).toContain('>Reference</a>');
  });

  it('preserves a stronger supplied rel', async () => {
    const html = await container.renderToString(MdxLink, {
      props: {
        href: 'https://example.com/reference',
        target: '_blank',
        rel: 'nofollow noreferrer',
      },
      slots: { default: 'Reference' },
    });

    expect(html).toContain('rel="nofollow noreferrer"');
    expect(html).not.toContain('noopener');
  });

  it('secures absolute external href types', async () => {
    for (const href of [
      'ftp://example.com/reference',
      new URL('https://example.com/reference'),
    ]) {
      const html = await container.renderToString(MdxLink, {
        props: { href, target: '_blank' },
        slots: { default: 'Reference' },
      });

      expect(html).toContain('rel="noopener noreferrer"');
    }
  });
});

describe('MDX image', () => {
  it('preserves non-local sources and image attributes', async () => {
    for (const src of [
      'https://example.com/diagram.png',
      '//cdn.example.com/diagram.png',
      'data:image/gif;base64,R0lGODlhAQABAAAAACw=',
    ]) {
      const html = await container.renderToString(MdxImage, {
        props: {
          src,
          alt: 'Pipeline diagram',
          width: 640,
          height: 360,
          loading: 'lazy',
          class: 'diagram',
        },
      });

      expect(html).toContain(`src="${src}"`);
      expect(html).toContain('alt="Pipeline diagram"');
      expect(html).toContain('width="640" height="360" loading="lazy" class="diagram"');
    }
  });
});
