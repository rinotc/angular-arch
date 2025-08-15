# Project Guidelines (angular-arch)

This document captures project-specific knowledge to streamline development and testing for this repository.

## Build and Configuration

- Tooling
  - Angular CLI 20 (`@angular/cli` ^20.0.5) with the new builders under `@angular/build`.
  - Standalone components (no NgModules). Example: tests import the `App` component directly into `TestBed.imports`.
  - Styles: SCSS by default; Angular Material prebuilt theme `azure-blue` is included via `angular.json`.
  - Polyfills: `zone.js` (and `zone.js/testing` for unit tests) configured in `angular.json`.
- Commands (npm scripts)
  - Dev server: `npm start` → `ng serve`
  - Production build: `npm run build` → `ng build`
  - Watch build: `npm run watch`
  - Unit tests: `npm test` → `ng test`
- Setup notes
  - Use Node.js compatible with Angular v20 (Node 18.19+ or 20+ recommended). Use npm (package-lock.json present).
  - Install deps with `npm ci` (preferred for reproducibility) or `npm i`.
  - No `karma.conf.js` is present by design. Karma is configured by the Angular builder. Customizations are passed via CLI flags or `angular.json` under `projects.angular-arch.architect.test.options`.
- Application providers
  - `HttpClientInMemoryWebApiModule` is enabled in `app.config.ts` for dev/testing, with `passThruUnknownUrl: true`. Be aware this intercepts HTTP; in production you typically remove/guard it.

## Testing

- Stack
  - Test runner: Karma (builder: `@angular/build:karma`)
  - Framework: Jasmine (types configured in `tsconfig.spec.json`)
  - Browser: Chrome via `karma-chrome-launcher`; headless execution supported
- Running tests
  - Interactive: `npm test`
  - CI/headless (verified): `npm test -- --watch=false --browsers=ChromeHeadless`
    - If Chrome is not auto-detected, set `CHROME_BIN` to the Chrome/Chromium executable path in CI.
- Including subsets of specs
  - You can target specific files using the `--include` option provided by the Angular test builder, e.g.:
    - `ng test --watch=false --browsers=ChromeHeadless --include='src/app/**/user*.spec.ts'`
  - Alternatively, use Jasmine's `fdescribe`/`fit` for focused runs during development.
- File patterns and TS config
  - `tsconfig.spec.json` includes `src/**/*.ts`; any `*.spec.ts` under `src` will be picked up automatically.
  - Jasmine globals are available via `types: ["jasmine"]`.
- Adding a new test (example that was validated locally)
  1. Create a spec file, e.g. `src/app/smoke.spec.ts`:
     ```ts
     describe('Smoke', () => {
       it('true is true', () => {
         expect(true).toBeTrue();
       });
     });
     ```
  2. Run tests headless once:
     ```bash
     npm test -- --watch=false --browsers=ChromeHeadless
     ```
     Expected: All tests pass. This command has been verified in this repository.
  3. Remove the temporary spec when done (to keep the suite clean).
- Angular-specific testing tips
  - Standalone components: import the component under test in `TestBed.configureTestingModule({ imports: [YourComponent] })` rather than declaring it.
  - Providers: use `TestBed.overrideProvider` to stub HTTP or other providers. If the in-memory web API interferes with tests, omit/import a custom provider set in your test module rather than using the global `appConfig`.
  - Async: prefer `fakeAsync`/`tick` for zone-stable logic, 
    or `await fixture.whenStable()` when components trigger async tasks.

## Additional Development Notes

- TypeScript/Angular strictness
  - `tsconfig.json` enables strict mode, `noImplicitReturns`, `noFallthroughCasesInSwitch`, etc. Expect the codebase to enforce narrow typings.
  - `module: "preserve"` is used; rely on the builder to finalize output format.
- Code style
  - Prettier is configured with an HTML override using the Angular parser. Keep templates formatted accordingly. TS/SCSS follow standard Angular CLI defaults.
- Domain modeling
  - Branded string types are used for domain IDs and names (e.g., `UserId`, `FirstName`, `LastName` in `src/app/models/user/user.brands.ts`). Use the provided `.of(value)` constructors to brand raw strings when assembling domain models to maintain type-safety.
- Material theming
  - The prebuilt `azure-blue` theme is added globally in `angular.json`. If you switch to a custom theme, update the styles array and ensure component tests that depend on theme tokens still render as expected.
- In-memory API
  - `InMemoryDataService` supplies mock data during development. For integration against a real backend, remove or conditionally provide this module and adjust tests to use HTTP testing utilities (`HttpClientTestingModule`, `HttpTestingController`).

## Troubleshooting

- Tests fail to start due to browser: ensure Chrome is installed and accessible. In CI, set `CHROME_BIN` and run headless.
- Flaky async tests: check for missing `fixture.detectChanges()`, `await fixture.whenStable()`, or proper use of `fakeAsync`/`tick`.
- Unexpected HTTP interception: the in-memory web API may be capturing requests; disable it for that test by setting up `TestBed` without importing the in-memory module.
