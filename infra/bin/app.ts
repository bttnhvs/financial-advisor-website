/**
 * CDK-alkalmazás: npx cdk <parancs> (az infra/ mappából). Leírás: infra/README.md.
 *
 * Beállítások környezeti változóból (GitHub Actionsben secret/variable, helyben a terminálban):
 *   ALERT_EMAIL     – költségriasztás címzettje
 *   FORWARD_TO      – Balázs Gmail-címe (ide megy az info@ posta)
 *   ORIGIN_SECRET   – hosszú véletlen szöveg (CloudFront → API titkos fejléc)
 *   GITHUB_REPO     – „tulajdonos/repó”
 *   GITHUB_OIDC_PROVIDER_ARN – csak ha a fiókban már van GitHub OIDC provider
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import cdk from 'aws-cdk-lib';
import { CertStack } from '../lib/cert-stack.ts';
import { GlobalStack } from '../lib/global-stack.ts';
import { SiteStack } from '../lib/site-stack.ts';

const DOMAIN = 'babarczibalazs.hu';
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const deploying = process.argv.includes('deploy') || process.env['CI'] === 'true';
function setting(name: string, placeholder: string): string {
  const value = process.env[name];
  if (value) return value;
  if (deploying) throw new Error(`Hiányzó beállítás: ${name} (infra/README.md)`);
  return placeholder; // csak synth/diff: helyőrző
}

const account = process.env['CDK_DEFAULT_ACCOUNT'];
const app = new cdk.App();
cdk.Tags.of(app).add('project', 'babarczibalazs');

const global = new GlobalStack(app, 'BabarcziGlobal', {
  env: { account, region: 'us-east-1' },
  domain: DOMAIN,
  alertEmail: setting('ALERT_EMAIL', 'riasztas@example.com'),
  monthlyBudgetUsd: 10,
  githubRepo: setting('GITHUB_REPO', 'tulajdonos/repo'),
  existingGithubOidcProviderArn: process.env['GITHUB_OIDC_PROVIDER_ARN'] || undefined,
});

const cert = new CertStack(app, 'BabarcziCert', {
  env: { account, region: 'us-east-1' },
  crossRegionReferences: true,
  domain: DOMAIN,
  zone: global.zone,
});

new SiteStack(app, 'BabarcziSite', {
  env: { account, region: 'eu-central-1' },
  crossRegionReferences: true,
  domain: DOMAIN,
  zone: global.zone,
  certificate: cert.certificate,
  forwardTo: setting('FORWARD_TO', 'balazs@example.com'),
  originSecret: setting('ORIGIN_SECRET', 'csak-synth-helyorzo'),
  repoRoot,
});
