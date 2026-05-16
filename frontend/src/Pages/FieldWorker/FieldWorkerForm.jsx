import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  Badge,
  Button,
  Container,
  Group,
  NumberInput,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  Title,
} from "@mantine/core";
import { showNotification } from "@mantine/notifications";
import Service from "../../utils/http";
import { NGO_RECORDS } from "../../utils/urls";

const emptyForm = {
  beneficiaryName: "",
  age: "",
  gender: "",
  location: "",
  contactNumber: "",
  activityType: "",
  remarks: "",
  date: "",
  startDate: "",
  endDate: "",
  status: "ongoing",
};

const activityTypeOptions = [
  "Farmer Training",
  "Health Camp",
  "Education Program",
  "Women Empowerment",
  "Skill Training",
  "Awareness Campaign",
  "Food Distribution",
  "Medical Support",
];

export default function FieldWorkerForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [editingId, setEditingId] = useState("");
  const role = localStorage.getItem("ngoRole");
  const activeSection = searchParams.get("tab") === "records" ? "records" : "form";

  const fetchRecords = useCallback(async () => {
    if (role !== "field-worker") {
      return;
    }

    setRecordsLoading(true);

    try {
      const service = new Service();
      const response = await service.get(NGO_RECORDS);
      setRecords(response.data || []);
    } catch (error) {
      showNotification({
        title: "Error",
        message: error.response?.data?.message || "Could not load records",
        color: "red",
      });
    }

    setRecordsLoading(false);
  }, [role]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  if (role !== "field-worker") {
    return <Navigate to="/login" />;
  }

  const updateValue = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const service = new Service();

      if (editingId) {
        await service.put(`${NGO_RECORDS}/${editingId}`, form);
      } else {
        await service.post(NGO_RECORDS, form);
      }

      showNotification({
        title: editingId ? "Updated" : "Saved",
        message: editingId
          ? "Beneficiary data updated"
          : "Beneficiary data submitted",
        color: "green",
      });

      setForm(emptyForm);
      setEditingId("");
      fetchRecords();
    } catch (error) {
      showNotification({
        title: "Error",
        message:
          error.response?.data?.message ||
          (editingId ? "Could not update data" : "Could not submit data"),
        color: "red",
      });
    }

    setLoading(false);
  };

  const startEdit = (record) => {
    setEditingId(record._id);
    setForm({
      beneficiaryName: record.beneficiaryName || "",
      age: record.age || "",
      gender: record.gender || "",
      location: record.location || "",
      contactNumber: record.contactNumber || "",
      activityType: record.activityType || "",
      remarks: record.remarks || "",
      date: record.date ? record.date.slice(0, 10) : "",
      startDate: record.startDate ? record.startDate.slice(0, 10) : "",
      endDate: record.endDate ? record.endDate.slice(0, 10) : "",
      status: record.status || "ongoing",
    });
    navigate("/field-worker?tab=form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm(emptyForm);
  };

  const deleteRecord = async (recordId) => {
    const confirmed = window.confirm("Delete this beneficiary record?");

    if (!confirmed) {
      return;
    }

    try {
      const service = new Service();
      await service.delete(`${NGO_RECORDS}/${recordId}`);
      showNotification({
        title: "Deleted",
        message: "Beneficiary record deleted",
        color: "green",
      });

      if (editingId === recordId) {
        cancelEdit();
      }

      fetchRecords();
    } catch (error) {
      showNotification({
        title: "Error",
        message: error.response?.data?.message || "Could not delete record",
        color: "red",
      });
    }
  };

  const renderDataForm = () => (
    <Paper withBorder p="lg" radius="md">
      <Stack>
        <div>
          <Title order={2}>
            {editingId ? "Update Field Record" : "Field Data Collection Form"}
          </Title>
          <Text c="dimmed" size="sm">
            Add beneficiary activity details
          </Text>
        </div>

        <form onSubmit={submitForm}>
          <Stack>
            <TextInput
              label="Beneficiary name"
              value={form.beneficiaryName}
              onChange={(e) => updateValue("beneficiaryName", e.target.value)}
              required
            />

            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <NumberInput
                label="Age"
                min={1}
                value={form.age}
                onChange={(value) => updateValue("age", value)}
                required
              />
              <Select
                label="Gender"
                data={["Male", "Female", "Other"]}
                value={form.gender}
                onChange={(value) => updateValue("gender", value)}
                required
              />
            </SimpleGrid>

            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <TextInput
                label="Location"
                value={form.location}
                onChange={(e) => updateValue("location", e.target.value)}
                required
              />
              <TextInput
                label="Contact number"
                value={form.contactNumber}
                onChange={(e) => updateValue("contactNumber", e.target.value)}
                required
              />
            </SimpleGrid>

            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <Select
                label="Activity type"
                data={activityTypeOptions}
                value={form.activityType}
                onChange={(value) => updateValue("activityType", value || "")}
                searchable
                required
              />
              <TextInput
                label="Date"
                type="date"
                value={form.date}
                onChange={(e) => updateValue("date", e.target.value)}
                required
              />
            </SimpleGrid>

            <SimpleGrid cols={{ base: 1, sm: 3 }}>
              <TextInput
                label="Start date"
                type="date"
                value={form.startDate}
                onChange={(e) => updateValue("startDate", e.target.value)}
                required
              />
              <TextInput
                label="End date"
                type="date"
                value={form.endDate}
                onChange={(e) => updateValue("endDate", e.target.value)}
                required
              />
              <Select
                label="Status"
                data={[
                  { value: "resolved", label: "Resolved" },
                  { value: "ongoing", label: "Ongoing" },
                  { value: "failed", label: "Failed" },
                ]}
                value={form.status}
                onChange={(value) => updateValue("status", value || "ongoing")}
                required
              />
            </SimpleGrid>

            <Textarea
              label="Activity update/remarks"
              minRows={4}
              value={form.remarks}
              onChange={(e) => updateValue("remarks", e.target.value)}
              required
            />

            <Group>
              <Button type="submit" loading={loading}>
                {editingId ? "Update Data" : "Submit Data"}
              </Button>
              {editingId && (
                <Button variant="default" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
            </Group>
          </Stack>
        </form>
      </Stack>
    </Paper>
  );

  const renderSubmittedRecords = () => (
    <Paper withBorder p="lg" radius="md">
        <Stack>
          <Group justify="space-between">
            <div>
              <Title order={3}>Submitted Records</Title>
              <Text c="dimmed" size="sm">
                View, edit, or delete field records
              </Text>
            </div>
            <Button variant="default" onClick={fetchRecords} loading={recordsLoading}>
              Refresh
            </Button>
          </Group>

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
                  <Table.Th>Date</Table.Th>
                  <Table.Th>Start Date</Table.Th>
                  <Table.Th>End Date</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {records.map((record) => (
                  <Table.Tr key={record._id}>
                    <Table.Td>{record.beneficiaryName}</Table.Td>
                    <Table.Td>{record.age}</Table.Td>
                    <Table.Td>{record.gender}</Table.Td>
                    <Table.Td>{record.location}</Table.Td>
                    <Table.Td>{record.contactNumber}</Table.Td>
                    <Table.Td>
                      <Badge variant="light">{record.activityType}</Badge>
                    </Table.Td>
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
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        <Button size="xs" variant="default" onClick={() => startEdit(record)}>
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          color="red"
                          variant="light"
                          onClick={() => deleteRecord(record._id)}
                        >
                          Delete
                        </Button>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}

                {records.length === 0 && (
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
        </Stack>
      </Paper>
  );

  return (
    <Container size="lg" py="xl">
      {activeSection === "form" ? renderDataForm() : renderSubmittedRecords()}
    </Container>
  );
}
