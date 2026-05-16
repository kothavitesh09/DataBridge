import {
  Button,
  Container,
  Group,
  Paper,
  Text,
  Title,
} from "@mantine/core";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem("ngoRole");

  const goToPage = () => {
    if (role === "admin") {
      navigate("/admin");
    } else if (role === "field-worker") {
      navigate("/field-worker");
    } else {
      navigate("/login");
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 60px)",
        width: "100%",
        background: "#f4f7fb",
        display: "flex",
        alignItems: "center",
        padding: "1rem",
      }}
    >
      <Container size="md">
        <Paper withBorder p="xl" radius="md">
          <Title order={1}>
            NGO Field Data Collection Dashboard
          </Title>
          <Text c="dimmed" mt="sm" mb="lg">
            A simple system for field workers to submit beneficiary activity
            data and for admins to view records.
          </Text>

          <Group>
            <Button onClick={goToPage}>Get Started</Button>
          </Group>
        </Paper>
      </Container>
    </div>
  );
};

export default Home;
