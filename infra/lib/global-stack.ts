/**
 * us-east-1: a régiófüggetlen (globális) erőforrások.
 * - Route 53 hosted zone (a .hu regisztrátornál erre kell állítani a névszervereket),
 * - AWS Budgets riasztás,
 * - GitHub Actions deploy-szerepkör (OIDC, tárolt AWS-kulcs nélkül).
 */
import cdk from 'aws-cdk-lib';
import budgets from 'aws-cdk-lib/aws-budgets';
import iam from 'aws-cdk-lib/aws-iam';
import route53 from 'aws-cdk-lib/aws-route53';
import type { Construct } from 'constructs';

export interface GlobalStackProps extends cdk.StackProps {
  domain: string;
  /** Ide megy a költségriasztás. */
  alertEmail: string;
  /** Havi keret USD-ben; 80%-nál és a várható túllépésnél szól. */
  monthlyBudgetUsd: number;
  /** „tulajdonos/repó” – csak ennek a main ága deployolhat. */
  githubRepo: string;
  /** Ha a fiókban már van GitHub OIDC provider (másik projektből), annak ARN-je – fiókonként csak egy lehet. */
  existingGithubOidcProviderArn?: string;
}

export class GlobalStack extends cdk.Stack {
  readonly zone: route53.IPublicHostedZone;

  constructor(scope: Construct, id: string, props: GlobalStackProps) {
    super(scope, id, props);

    this.zone = new route53.PublicHostedZone(this, 'Zone', { zoneName: props.domain });
    new cdk.CfnOutput(this, 'NameServers', {
      value: cdk.Fn.join(', ', this.zone.hostedZoneNameServers!),
      description: 'Ezeket a névszervereket kell beállítani a .hu domainregisztrátornál.',
    });

    new budgets.CfnBudget(this, 'Budget', {
      budget: {
        budgetName: 'babarczibalazs-havi',
        budgetType: 'COST',
        timeUnit: 'MONTHLY',
        budgetLimit: { amount: props.monthlyBudgetUsd, unit: 'USD' },
      },
      notificationsWithSubscribers: [
        { comparisonOperator: 'GREATER_THAN', notificationType: 'ACTUAL', threshold: 80, thresholdType: 'PERCENTAGE' },
        { comparisonOperator: 'GREATER_THAN', notificationType: 'FORECASTED', threshold: 100, thresholdType: 'PERCENTAGE' },
      ].map((notification) => ({
        notification,
        subscribers: [{ subscriptionType: 'EMAIL', address: props.alertEmail }],
      })),
    });

    const provider = props.existingGithubOidcProviderArn
      ? iam.OidcProviderNative.fromOidcProviderArn(this, 'GitHubOidc', props.existingGithubOidcProviderArn)
      : new iam.OidcProviderNative(this, 'GitHubOidc', {
          url: 'https://token.actions.githubusercontent.com',
          clientIds: ['sts.amazonaws.com'],
        });

    // A deploy-szerepkör csak a CDK bootstrap szerepköreit veheti fel (azok végzik a tényleges telepítést).
    const role = new iam.Role(this, 'GitHubDeployRole', {
      roleName: 'babarczibalazs-github-deploy',
      maxSessionDuration: cdk.Duration.hours(1),
      assumedBy: new iam.WebIdentityPrincipal(provider.oidcProviderArn, {
        StringEquals: { 'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com' },
        StringLike: { 'token.actions.githubusercontent.com:sub': `repo:${props.githubRepo}:ref:refs/heads/main` },
      }),
    });
    role.addToPolicy(
      new iam.PolicyStatement({
        actions: ['sts:AssumeRole'],
        resources: [`arn:${this.partition}:iam::${this.account}:role/cdk-hnb659fds-*`],
      }),
    );
    new cdk.CfnOutput(this, 'GitHubDeployRoleArn', {
      value: role.roleArn,
      description: 'GitHub → Settings → Variables: AWS_DEPLOY_ROLE_ARN',
    });
  }
}
