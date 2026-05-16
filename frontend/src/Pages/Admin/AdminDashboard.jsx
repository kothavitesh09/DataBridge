import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import {
  Badge,
  Box,
  Button,
  Container,
  Group,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { showNotification } from "@mantine/notifications";
import {
  IconChartBar,
  IconDashboard,
  IconMapPin,
  IconUsers,
} from "@tabler/icons-react";
import Service from "../../utils/http";
import { AI_SUMMARY, NGO_RECORDS } from "../../utils/urls";

const countByField = (records, field) => {
  return records.reduce((total, record) => {
    const value = record[field] || "Not specified";
    total[value] = (total[value] || 0) + 1;
    return total;
  }, {});
};

const CHART_COLORS = [
  "#1c7ed6",
  "#0ca678",
  "#f08c00",
  "#ae3ec9",
  "#e03131",
  "#15aabf",
  "#2f9e44",
  "#7048e8",
];

const getPointOnCircle = (center, radius, angle) => {
  const radians = ((angle - 90) * Math.PI) / 180;

  return {
    x: center + radius * Math.cos(radians),
    y: center + radius * Math.sin(radians),
  };
};

const getSlicePath = (center, radius, startAngle, endAngle) => {
  const start = getPointOnCircle(center, radius, startAngle);
  const end = getPointOnCircle(center, radius, endAngle);
  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${center} ${center}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
};

const getRecentSubmissionCount = (records) => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  return records.filter((record) => {
    const submittedDate = new Date(record.createdAt || record.date);
    return submittedDate >= sevenDaysAgo;
  }).length;
};

export default function AdminDashboard() {
  const [searchParams] = useSearchParams();
  const [records, setRecords] = useState([]);
  const [totals, setTotals] = useState({ beneficiaries: 0, activities: 0 });
  const [search, setSearch] = useState("");
  const [activityFilter, setActivityFilter] = useState("All");
  const [aiSummary, setAiSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const role = localStorage.getItem("ngoRole");
  const activeSection = searchParams.get("tab") === "analytics" ? "analytics" : "dashboard";

  useEffect(() => {
    const getRecords = async () => {
      if (role !== "admin") {
        return;
      }

      const service = new Service();
      const response = await service.get(NGO_RECORDS);
      setRecords(response.data || []);
      setTotals({
        beneficiaries: response.totalBeneficiaries || 0,
        activities: response.totalActivities || 0,
      });
    };

    getRecords();
  }, [role]);

  if (role !== "admin") {
    return <Navigate to="/login" />;
  }

  const searchText = search.toLowerCase();
  const activityOptions = [
    "All",
    ...new Set(records.map((record) => record.activityType).filter(Boolean)),
  ];

  const filteredRecords = records.filter((record) => {
    const recordDate = record.date ? record.date.slice(0, 10) : "";
    const startDate = record.startDate ? record.startDate.slice(0, 10) : "";
    const endDate = record.endDate ? record.endDate.slice(0, 10) : "";
    const matchesActivity =
      activityFilter === "All" || record.activityType === activityFilter;
    const matchesSearch =
      (record.beneficiaryName || "").toLowerCase().includes(searchText) ||
      (record.location || "").toLowerCase().includes(searchText) ||
      (record.activityType || "").toLowerCase().includes(searchText) ||
      (record.status || "").toLowerCase().includes(searchText) ||
      recordDate.includes(searchText) ||
      startDate.includes(searchText) ||
      endDate.includes(searchText);

    return matchesActivity && matchesSearch;
  });

  const activityCounts = countByField(records, "activityType");
  const locationCounts = countByField(records, "location");
  const activityChartData = Object.entries(activityCounts).map(
    ([name, value], index) => ({
      name,
      value,
      color: CHART_COLORS[index % CHART_COLORS.length],
    })
  );
  const recentSubmissionCount = getRecentSubmissionCount(records);

  const generateAiSummary = async () => {
    if (records.length === 0) {
      showNotification({
        title: "No records",
        message: "No submitted records available for summary",
        color: "yellow",
      });
      return;
    }

    setSummaryLoading(true);
    setAiSummary("");

    try {
      const service = new Service();
      const response = await service.post(AI_SUMMARY, { records });
      setAiSummary(response.summary || "");
    } catch (error) {
      showNotification({
        title: "Error",
        message:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Could not generate AI summary",
        color: "red",
      });
    }

    setSummaryLoading(false);
  };

  const renderSummaryCards = () => (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} mb="md">
      <Paper withBorder p="md" radius="md">
        <Group justify="space-between">
          <div>
            <Text size="sm" c="dimmed">
              Total beneficiaries
            </Text>
            <Title order={2}>{totals.beneficiaries}</Title>
          </div>
          <IconUsers size={30} color="#0ca678" />
        </Group>
      </Paper>

      <Paper withBorder p="md" radius="md">
        <Group justify="space-between">
          <div>
            <Text size="sm" c="dimmed">
              Total activities
            </Text>
            <Title order={2}>{totals.activities}</Title>
          </div>
          <IconChartBar size={30} color="#1c7ed6" />
        </Group>
      </Paper>

      <Paper withBorder p="md" radius="md">
        <Group justify="space-between">
          <div>
            <Text size="sm" c="dimmed">
              Recent submissions
            </Text>
            <Title order={2}>{recentSubmissionCount}</Title>
          </div>
          <IconDashboard size={30} color="#f08c00" />
        </Group>
      </Paper>
    </SimpleGrid>
  );

  const renderRecordsTable = () => (
    <Paper withBorder p="md" radius="md">
      <Group justify="space-between" mb="md">
        <div>
          <Title order={4}>Submitted Records</Title>
          <Text c="dimmed" size="sm">
            Generate a short AI summary from submitted field data
          </Text>
        </div>
        <Button onClick={generateAiSummary} loading={summaryLoading}>
          Generate AI Summary
        </Button>
      </Group>

      {summaryLoading && (
        <Text c="dimmed" mb="md">
          Generating summary...
        </Text>
      )}

      {aiSummary && (
        <Paper withBorder p="sm" radius="md" mb="md" bg="#f8f9fa">
          <Text size="sm">{aiSummary}</Text>
        </Paper>
      )}

      <SimpleGrid cols={{ base: 1, sm: 2 }} mb="md">
        <TextInput
          label="Search records"
          placeholder="Search by name, location, activity type, or date"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          label="Activity type"
          data={activityOptions}
          value={activityFilter}
          onChange={(value) => setActivityFilter(value || "All")}
        />
      </SimpleGrid>

      <div className="table-wrap">
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Age</Table.Th>
              <Table.Th>Gender</Table.Th>
              <Table.Th>Location</Table.Th>
              <Table.Th>Contact</Table.Th>
              <Table.Th>Activity</Table.Th>
              <Table.Th>Remarks</Table.Th>
              <Table.Th>Date</Table.Th>
              <Table.Th>Start Date</Table.Th>
              <Table.Th>End Date</Table.Th>
              <Table.Th>Status</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {filteredRecords.map((record) => (
              <Table.Tr key={record._id}>
                <Table.Td>{record.beneficiaryName}</Table.Td>
                <Table.Td>{record.age}</Table.Td>
                <Table.Td>{record.gender}</Table.Td>
                <Table.Td>{record.location}</Table.Td>
                <Table.Td>{record.contactNumber}</Table.Td>
                <Table.Td>
                  <Badge variant="light">{record.activityType}</Badge>
                </Table.Td>
                <Table.Td>{record.remarks}</Table.Td>
                <Table.Td>{record.date?.slice(0, 10)}</Table.Td>
                <Table.Td>{record.startDate?.slice(0, 10) || "-"}</Table.Td>
                <Table.Td>{record.endDate?.slice(0, 10) || "-"}</Table.Td>
                <Table.Td>
                  <Badge
                    color={
                      record.status === "resolved"
                        ? "green"
                        : record.status === "failed"
                          ? "red"
                          : "yellow"
                    }
                    variant="light"
                  >
                    {record.status || "ongoing"}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}

            {filteredRecords.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={11}>
                  <Text ta="center" c="dimmed" py="md">
                    No records found
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </div>
    </Paper>
  );

  const renderCountTable = (title, counts, icon) => (
    <Paper withBorder p="md" radius="md" h="100%">
      <Group mb="md">
        {icon}
        <Title order={4}>{title}</Title>
      </Group>

      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th ta="right">Records</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {Object.entries(counts).map(([name, count]) => (
            <Table.Tr key={name}>
              <Table.Td>{name}</Table.Td>
              <Table.Td ta="right">
                <Badge>{count}</Badge>
              </Table.Td>
            </Table.Tr>
          ))}

          {Object.keys(counts).length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={2}>
                <Text ta="center" c="dimmed" py="md">
                  No data available
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Paper>
  );

  const renderActivityPieChart = () => {
    const total = activityChartData.reduce((sum, item) => sum + item.value, 0);
    let runningAngle = 0;

    return (
      <Paper withBorder p="md" radius="md" h="100%">
        <Group mb="md">
          <IconChartBar size={22} color="#1c7ed6" />
          <Title order={4}>Activity pie chart</Title>
        </Group>

        {total === 0 ? (
          <Text ta="center" c="dimmed" py="xl">
            No activity data available
          </Text>
        ) : (
          <Stack align="center" gap="md">
            <Box component="svg" w={300} h={300} viewBox="0 0 300 300">
              {activityChartData.map((item) => {
                const sliceAngle = (item.value / total) * 360;
                const startAngle = runningAngle;
                const endAngle = runningAngle + sliceAngle;
                runningAngle = endAngle;

                return (
                  <g key={item.name}>
                    <title>
                      {item.name}: {item.value}
                    </title>
                    {sliceAngle === 360 ? (
                      <circle cx="150" cy="150" r="100" fill={item.color} />
                    ) : (
                      <path
                        d={getSlicePath(150, 100, startAngle, endAngle)}
                        fill={item.color}
                      />
                    )}
                  </g>
                );
              })}
            </Box>

            <SimpleGrid cols={{ base: 1, sm: 2 }} w="100%">
              {activityChartData.map((item) => (
                <Group key={item.name} gap="xs" wrap="nowrap">
                  <Box
                    w={12}
                    h={12}
                    bg={item.color}
                    style={{ borderRadius: 2, flex: "0 0 auto" }}
                  />
                  <Text size="sm" lineClamp={1} title={item.name}>
                    {item.name}
                  </Text>
                  <Badge ml="auto" variant="light">
                    {item.value}
                  </Badge>
                </Group>
              ))}
            </SimpleGrid>
          </Stack>
        )}
      </Paper>
    );
  };

  const renderActivityBarChart = () => {
    const maxValue = Math.max(...activityChartData.map((item) => item.value), 1);

    return (
      <Paper withBorder p="md" radius="md" h="100%">
        <Group mb="md">
          <IconChartBar size={22} color="#1c7ed6" />
          <Title order={4}>Records by activity type</Title>
        </Group>

        {activityChartData.length === 0 ? (
          <Text ta="center" c="dimmed" py="xl">
            No activity data available
          </Text>
        ) : (
          <Stack gap="md">
            <Box h={300} style={{ overflowX: "auto" }}>
              <Group align="end" gap="sm" h="100%" wrap="nowrap" px="xs">
                {activityChartData.map((item) => (
                  <Stack
                    key={item.name}
                    align="center"
                    justify="end"
                    gap={8}
                    h="100%"
                    miw={72}
                  >
                    <Text size="sm" fw={600}>
                      {item.value}
                    </Text>
                    <Box
                      w={42}
                      h={`${Math.max((item.value / maxValue) * 210, 10)}px`}
                      bg={item.color}
                      title={`${item.name}: ${item.value}`}
                      style={{ borderRadius: "6px 6px 0 0" }}
                    />
                    <Text size="xs" ta="center" lineClamp={2} title={item.name}>
                      {item.name}
                    </Text>
                  </Stack>
                ))}
              </Group>
            </Box>

            <Group gap="md">
              {activityChartData.map((item) => (
                <Group key={item.name} gap={6}>
                  <Box
                    w={12}
                    h={12}
                    bg={item.color}
                    style={{ borderRadius: 2 }}
                  />
                  <Text size="sm">{item.name}</Text>
                </Group>
              ))}
            </Group>
          </Stack>
        )}
      </Paper>
    );
  };

  return (
    <Box bg="#f4f7fb" mih="calc(100vh - 60px)">
      <Container size="xl" py="xl">
          <Stack>
            <div>
              <Title order={2}>
                {activeSection === "dashboard" ? "Dashboard" : "Analytics"}
              </Title>
              <Text c="dimmed" size="sm">
                {activeSection === "dashboard"
                  ? "Submitted NGO field records"
                  : "Simple overview of NGO field data"}
              </Text>
            </div>

            {activeSection === "dashboard" && (
              <>
                {renderSummaryCards()}
                {renderRecordsTable()}
              </>
            )}

            {activeSection === "analytics" && (
              <>
                <SimpleGrid cols={1} spacing="md" verticalSpacing="md">
                  {renderActivityPieChart()}
                  {renderActivityBarChart()}
                  {renderCountTable(
                    "Records by location",
                    locationCounts,
                    <IconMapPin size={22} color="#0ca678" />
                  )}
                </SimpleGrid>
              </>
            )}
          </Stack>
      </Container>
    </Box>
  );
}
