/**
 * us-east-1: TLS-tanúsítvány a CloudFronthoz (a CloudFront csak us-east-1-es ACM-tanúsítványt fogad el).
 * DNS-validációval: a deploy addig vár, amíg a .hu regisztrátornál a névszerverek a Route 53-ra nem mutatnak.
 */
import cdk from 'aws-cdk-lib';
import acm from 'aws-cdk-lib/aws-certificatemanager';
import type route53 from 'aws-cdk-lib/aws-route53';
import type { Construct } from 'constructs';

export interface CertStackProps extends cdk.StackProps {
  domain: string;
  zone: route53.IHostedZone;
}

export class CertStack extends cdk.Stack {
  readonly certificate: acm.ICertificate;

  constructor(scope: Construct, id: string, props: CertStackProps) {
    super(scope, id, props);
    this.certificate = new acm.Certificate(this, 'Certificate', {
      domainName: props.domain,
      subjectAlternativeNames: [`www.${props.domain}`],
      validation: acm.CertificateValidation.fromDns(props.zone),
    });
  }
}
