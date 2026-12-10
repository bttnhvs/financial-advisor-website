import { TestBed } from '@angular/core/testing';
import { Icon } from './icon';

describe('Icon', () => {
  it('renders SVG-namespaced shapes inside control flow', async () => {
    const fixture = TestBed.createComponent(Icon);
    fixture.componentRef.setInput('name', 'car');
    await fixture.whenStable();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    const circles = svg.querySelectorAll('circle');
    expect(circles.length).toBe(2);
    expect(circles[0].namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(svg.getAttribute('fill')).toBe('none');
  });

  it('fills the filled icons instead of stroking them', async () => {
    const fixture = TestBed.createComponent(Icon);
    fixture.componentRef.setInput('name', 'star');
    await fixture.whenStable();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    expect(svg.getAttribute('fill')).toBe('currentColor');
    expect(svg.hasAttribute('stroke')).toBe(false);
  });
});
