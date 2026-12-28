import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { DEV_NOTICE } from './core/site';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows the development notice while it is set', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const notice = (fixture.nativeElement as HTMLElement).querySelector('.dev-notice');
    expect(notice?.textContent ?? null).toBe(DEV_NOTICE);
  });

  it('should render the main landmark', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('main#main')).not.toBeNull();
  });
});
