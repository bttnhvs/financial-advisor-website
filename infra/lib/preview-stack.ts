/**
 * Bemutató változat: csak a statikus oldal S3 + CloudFront-on, a CloudFront saját címén
 * (https://dxxxx.cloudfront.net) – domain, tanúsítvány, e-mail és backend nélkül.
 *
 * A „npm run build:demo” build kerül fel: abban az űrlapok csak szimulálják a küldést.
 * A keresők nem indexelik (X-Robots-Tag: noindex). Törlés: npx cdk destroy (minden törlődik).
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import cdk from 'aws-cdk-lib';
import cloudfront from 'aws-cdk-lib/aws-cloudfront';
import origins from 'aws-cdk-lib/aws-cloudfront-origins';
import s3 from 'aws-cdk-lib/aws-s3';
import s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import type { Construct } from 'constructs';

export interface PreviewStackProps extends cdk.StackProps {
  /** A repó gyökere (dist/demo/). */
  repoRoot: string;
}

export class PreviewStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: PreviewStackProps) {
    super(scope, id, props);

    const bucket = new s3.Bucket(this, 'Site', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Tiszta URL-ek: /hitel → /hitel/index.html
    const rewrite = new cloudfront.Function(this, 'Rewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var req = event.request;
  if (req.uri.endsWith('/')) req.uri += 'index.html';
  else if (!req.uri.split('/').pop().includes('.')) req.uri += '/index.html';
  return req;
}`),
    });

    const headers = new cloudfront.ResponseHeadersPolicy(this, 'Headers', {
      securityHeadersBehavior: {
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: cloudfront.HeadersFrameOption.DENY, override: true },
        referrerPolicy: { referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN, override: true },
      },
      customHeadersBehavior: {
        customHeaders: [{ header: 'X-Robots-Tag', value: 'noindex, nofollow', override: true }],
      },
    });

    const distribution = new cloudfront.Distribution(this, 'Cdn', {
      comment: 'babarczibalazs – bemutató',
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        responseHeadersPolicy: headers,
        functionAssociations: [{ function: rewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
      },
      errorResponses: [
        { httpStatus: 403, responseHttpStatus: 404, responsePagePath: '/index.html', ttl: cdk.Duration.minutes(5) },
      ],
    });

    const dist = join(props.repoRoot, 'dist', 'demo', 'browser');
    if (!existsSync(dist)) {
      throw new Error(`Nincs bemutató build (${dist}). Előbb a gyökérmappában: npm run build:demo`);
    }
    new s3deploy.BucketDeployment(this, 'Upload', {
      sources: [s3deploy.Source.asset(dist)],
      destinationBucket: bucket,
      memoryLimit: 512,
      // Bemutatónál nem cél a gyorsítótár: minden módosítás azonnal látszódjon.
      cacheControl: [s3deploy.CacheControl.fromString('no-cache')],
      distribution,
      distributionPaths: ['/*'],
    });

    new cdk.CfnOutput(this, 'Url', { value: `https://${distribution.distributionDomainName}` });
  }
}
