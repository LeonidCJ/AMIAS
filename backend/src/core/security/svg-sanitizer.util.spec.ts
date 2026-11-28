import { BadRequestException } from '@nestjs/common';
import {
  hasMaliciousSvgConstructs,
  sanitizeSvgBuffer,
  sanitizeSvgMarkup,
} from './svg-sanitizer.util';

describe('SVG Security Sanitizer', () => {
  it('strips script tags, event handlers, foreignObject, and external links', () => {
    const dirty = `
      <!DOCTYPE svg [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>
      <svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)">
        <script>fetch('https://evil.test')</script>
        <foreignObject width="100" height="100"><body xmlns="http://www.w3.org/1999/xhtml"><img src="x" onerror="alert(2)"/></body></foreignObject>
        <a xlink:href="https://evil.test/phish"><rect width="10" height="10" fill="#121212" onclick="steal()" /></a>
        <use href="#icon-safe" />
      </svg>
    `;

    expect(hasMaliciousSvgConstructs(dirty)).toBe(true);
    const clean = sanitizeSvgMarkup(dirty);

    expect(clean.startsWith('<svg')).toBe(true);
    expect(clean.endsWith('</svg>')).toBe(true);
    expect(clean).not.toMatch(/<script|<!DOCTYPE|<!ENTITY|foreignObject|onload|onerror|onclick|https:\/\/evil\.test/i);
    expect(clean).toContain('<rect width="10" height="10" fill="#121212" />');
    expect(clean).toContain('<use href="#icon-safe" />');
  });

  it('rejects non-SVG buffers with BadRequestException', () => {
    expect(() => sanitizeSvgBuffer(Buffer.from('<html><body>not svg</body></html>'))).toThrow(
      BadRequestException,
    );
  });
});
