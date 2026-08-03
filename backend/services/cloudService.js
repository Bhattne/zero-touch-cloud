const {
  EC2Client,
  StartInstancesCommand,
  StopInstancesCommand,
  DescribeInstancesCommand,
  DescribeInstanceStatusCommand,
} = require("@aws-sdk/client-ec2");

const {
  CloudWatchClient,
  GetMetricStatisticsCommand,
} = require("@aws-sdk/client-cloudwatch");

const region = process.env.AWS_REGION || "us-east-1";
const client = new EC2Client({ region });
const cwClient = new CloudWatchClient({ region });
const INSTANCE_ID = process.env.EC2_INSTANCE_ID;

async function getCpuUtilization() {
  const endTime = new Date();
  const startTime = new Date(endTime.getTime() - 15 * 60 * 1000); // last 15 min

  const command = new GetMetricStatisticsCommand({
    Namespace: "AWS/EC2",
    MetricName: "CPUUtilization",
    Dimensions: [{ Name: "InstanceId", Value: INSTANCE_ID }],
    StartTime: startTime,
    EndTime: endTime,
    Period: 300,
    Statistics: ["Average"],
  });

  const data = await cwClient.send(command);
  if (data.Datapoints.length === 0) return null;

  const latest = data.Datapoints.sort((a, b) => b.Timestamp - a.Timestamp)[0];
  return latest.Average.toFixed(2);
}

async function getCpuHistory() {
  const endTime = new Date();
  const startTime = new Date(endTime.getTime() - 60 * 60 * 1000); // last 1 hour

  const command = new GetMetricStatisticsCommand({
    Namespace: "AWS/EC2",
    MetricName: "CPUUtilization",
    Dimensions: [{ Name: "InstanceId", Value: INSTANCE_ID }],
    StartTime: startTime,
    EndTime: endTime,
    Period: 300, // 5-min intervals
    Statistics: ["Average"],
  });

  const data = await cwClient.send(command);
  const sorted = data.Datapoints.sort((a, b) => a.Timestamp - b.Timestamp);

  return sorted.map((point) => ({
    time: new Date(point.Timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    cpu: parseFloat(point.Average.toFixed(2)),
  }));
}

async function executeAction(action, value) {
  try {
    switch (action) {
      case "start_server": {
        const command = new StartInstancesCommand({ InstanceIds: [INSTANCE_ID] });
        await client.send(command);
        return { success: true, message: "Server start command sent to AWS" };
      }

      case "stop_server": {
        const command = new StopInstancesCommand({ InstanceIds: [INSTANCE_ID] });
        await client.send(command);
        return { success: true, message: "Server stop command sent to AWS" };
      }

      case "check_status": {
        const command = new DescribeInstancesCommand({ InstanceIds: [INSTANCE_ID] });
        const data = await client.send(command);
        const instance = data.Reservations[0].Instances[0];
        const state = instance.State.Name;

        let cpu = "N/A (instance may be stopped)";
        if (state === "running") {
          const cpuValue = await getCpuUtilization();
          cpu = cpuValue ? `${cpuValue}%` : "No data yet (wait a few minutes after start)";
        }

        return {
          success: true,
          message: `Server is currently: ${state}`,
          cpu,
          storage: "Fetch via Volumes API (future step)",
          estimatedCost: "Calculate via Cost Explorer (future feature)",
        };
      }

      case "diagnose_server": {
        const statusCommand = new DescribeInstanceStatusCommand({
          InstanceIds: [INSTANCE_ID],
          IncludeAllInstances: true,
        });
        const statusData = await client.send(statusCommand);
        const status = statusData.InstanceStatuses[0];

        const instanceState = status?.InstanceState?.Name || "unknown";
        const systemStatus = status?.SystemStatus?.Status || "not-applicable";
        const instanceStatus = status?.InstanceStatus?.Status || "not-applicable";

        let cpu = "N/A";
        if (instanceState === "running") {
          const cpuValue = await getCpuUtilization();
          cpu = cpuValue ? `${cpuValue}%` : "No data available";
        }

        return {
          success: true,
          message: "Diagnostic data collected",
          diagnostics: {
            instanceState,
            systemStatus,
            instanceStatus,
            cpu,
          },
        };
      }

      case "resize_storage": {
        return {
          success: false,
          message: "Storage resize needs Volume ID setup — coming in next step",
        };
      }

      default:
        return { success: false, message: "Unknown action" };
    }
  } catch (error) {
    console.error("AWS Error:", error);
    return { success: false, message: `AWS Error: ${error.message}` };
  }
}

module.exports = { executeAction, getCpuHistory };