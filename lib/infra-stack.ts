import { Duration, PhysicalName, RemovalPolicy, Stack, StackProps } from "aws-cdk-lib";
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cw_actions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import { Construct } from "constructs";

export interface InfraStackProps extends StackProps {
  alarmEmail: string
}

export class InfraStack extends Stack {
  public readonly accessLogBucket: s3.Bucket
  public readonly alarmActions: cloudwatch.IAlarmAction[]

  constructor(scope: Construct, id: string, props: InfraStackProps) {
    super(scope, id, props)

    //Logging bucket retains only for limited number of days
    this.accessLogBucket = new s3.Bucket(this, `access-logs-bucket`, {
      bucketName: `personalwebsitestack-access-logs`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      lifecycleRules: [{ expiration: Duration.days(30) }],
      removalPolicy: RemovalPolicy.RETAIN,
    })

    // Alarm email mechanism
    const alarmTopic = new sns.Topic(this, 'AlarmTopic', {
      displayName: 'Personal Website Alarms',
    });
    alarmTopic.applyRemovalPolicy(RemovalPolicy.RETAIN)
    const subscription = alarmTopic.addSubscription(new subscriptions.EmailSubscription(props.alarmEmail));
    subscription.applyRemovalPolicy(RemovalPolicy.RETAIN)
    this.alarmActions = [new cw_actions.SnsAction(alarmTopic)]
  }

}