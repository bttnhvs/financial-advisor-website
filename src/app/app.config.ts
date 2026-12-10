import { IMAGE_CONFIG, IMAGE_LOADER } from '@angular/common';
import { IMAGE_BREAKPOINTS, webpImageLoader } from './core/image-loader';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { TitleStrategy, provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { SeoTitleStrategy } from './core/seo-title-strategy';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: TitleStrategy, useClass: SeoTitleStrategy },
    { provide: IMAGE_LOADER, useValue: webpImageLoader },
    { provide: IMAGE_CONFIG, useValue: { breakpoints: IMAGE_BREAKPOINTS } },
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    provideClientHydration(withEventReplay()),
  ],
};
