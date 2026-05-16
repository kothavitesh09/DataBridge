import {
  Anchor,
  Center,
  Container,
  Divider,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { GoogleLogin } from "@react-oauth/google";
import { showNotification } from "@mantine/notifications";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Service from "../../utils/http";
import { GOOGLE_AUTH_LOGIN } from "../../utils/urls";
import { setUser } from "../../redux/slices/User";

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const service = new Service();

  const saveUserAndRedirect = (data) => {
    dispatch(
      setUser({
        name: data.name,
        avatar: data.avatar,
        token: data.token,
        email: data.email,
        role: data.role,
        isLoggedIn: true,
      })
    );

    localStorage.setItem("ngoRole", data.role);

    showNotification({
      title: "Success",
      message: "Login successful",
      color: "green",
    });

    if (data.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/field-worker");
    }
  };

  const loginWithGoogle = async (res) => {
    try {
      const token = res.credential;

      if (!token) {
        showNotification({
          title: "Error",
          message: "Invalid response from Google",
          color: "red",
        });
        return;
      }

      const response = await service.post(GOOGLE_AUTH_LOGIN, { token });
      saveUserAndRedirect(response.data);
    } catch (error) {
      const message =
        error.response?.data?.message || "Google login failed";

      showNotification({
        title: "Error",
        message,
        color: "red",
      });

      if (error.response?.status === 404) {
        navigate("/create-account");
      }
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 60px)",
        display: "flex",
        background: "#f8f9fa",
      }}
    >
      <div
        className="login-left"
        style={{
          flex: 1,
          background: "linear-gradient(135deg,#0ca678,#087f5b)",
          color: "white",
          padding: "80px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <Title order={1} size={54}>
          DataBridge
        </Title>

        <Text size="xl" mt="lg">
          Smart NGO Field Data Collection & Analytics Platform
        </Text>

        <Text mt="md">
          Empower field workers, centralize operations, and replace Excel
          workflows with one simple dashboard.
        </Text>
      </div>

      <Container
        size={460}
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
        }}
      >
        <Paper radius="lg" shadow="lg" p={40} w="100%" bg="white">
          <Title order={2} mb="xs">
            Login
          </Title>

          <Text c="dimmed" mb="xl">
            Continue with your registered Google account
          </Text>

          <Stack>
            <Divider label="Google Login" labelPosition="center" />

            <Center>
              <GoogleLogin
                width={300}
                theme="filled_black"
                useOneTap={false}
                onSuccess={loginWithGoogle}
              />
            </Center>

            <Text size="sm" c="dimmed" ta="center">
              New here?{" "}
              <Anchor component={Link} to="/create-account">
                Create an account
              </Anchor>
            </Text>
          </Stack>
        </Paper>
      </Container>
    </div>
  );
}
