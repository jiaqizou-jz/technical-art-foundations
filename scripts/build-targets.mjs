import { resolve, sep } from 'node:path';

export const hasBaseBoundary = (target, base) => base === '/'
  ? target.startsWith('/') && !target.startsWith('//')
  : target === base
    || target.startsWith(`${base}/`)
    || target.startsWith(`${base}?`)
    || target.startsWith(`${base}#`);

export const isInvalidInternalTarget = (target, base) => target.startsWith('/')
  && !target.startsWith('//')
  && !hasBaseBoundary(target, base);

export const resolveBuildTarget = (dist, value, base) => {
  if (!hasBaseBoundary(value, base)) throw new Error(`target is outside base: ${value}`);

  const target = value.slice(base === '/' ? 0 : base.length).split(/[?#]/)[0] || '/';
  const segments = target.split(/[\\/]/).filter(Boolean);
  if (segments.some((segment) => segment === '.' || segment === '..')) {
    throw new Error(`unsafe path segment in build target: ${value}`);
  }

  const relative = target === '/'
    ? 'index.html'
    : /\.[a-z0-9]+$/i.test(target)
      ? target.replace(/^\//, '')
      : `${target.replace(/^\/+|\/+$/g, '')}/index.html`;
  const root = resolve(dist);
  const candidate = resolve(root, relative);
  if (candidate !== root && !candidate.startsWith(`${root}${sep}`)) {
    throw new Error(`build target escapes dist: ${value}`);
  }

  return candidate;
};
