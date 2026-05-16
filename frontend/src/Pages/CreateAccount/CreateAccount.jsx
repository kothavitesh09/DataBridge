import {
  Anchor,
  Avatar,
  Button,
  Center,
  Container,
  Divider,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { GoogleLogin } from "@react-oauth/google";
import { showNotification } from "@mantine/notifications";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useState } from "react";
import Service from "../../utils/http";
import { GOOGLE_AUTH_SIGNUP } from "../../utils/urls";
import { setUser } from "../../redux/slices/User";

const decodeGoogleUser = (token) => {
  const payload = token.split(".")[1];
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const paddedBase64 = base64.padEnd(base64.length + (4 - base64.length % 4) % 4, "=");
  const decodedPayload = atob(paddedBase64);
  return JSON.parse(decodedPayload);
};

export default function CreateAccount() {
  const [googleToken, setGoogleToken] = useState("");
  const [googleUser, setGoogleUser] = useState(null);
  const [role, setRole] = useState("field-worker");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const service = new Service();

  const handleGoogleSignup = (res) => {
    const token = res.credential;

    if (!token) {
      showNotification({
        title: "Error",
        message: "Invalid response from Google",
        color: "red",
      });
      return;
    }

    try {
      const user = decodeGoogleUser(token);
      setGoogleToken(token);
      setGoogleUser({
        name: user.name,
        email: user.email,
        avatar: user.picture,
      });
    } catch {
      showNotification({
        title: "Error",
        message: "Could not read Google account details",
        color: "red",
      });
    }
  };

  const createAccount = async (event) => {
    event.preventDefault();

    if (!googleToken) {
      showNotification({
        title: "Error",
        message: "Please continue with Google first",
        color: "red",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await service.post(GOOGLE_AUTH_SIGNUP, {
        token: googleToken,
        role,
      });
      const data = response.data;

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
        message: "Account created successfully",
        color: "green",
      });

      if (data.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/field-worker");
      }
    } catch (error) {
      showNotification({
        title: "Error",
        message: error.response?.data?.message || "Could not create account",
        color: "red",
      });

      if (error.response?.status === 409) {
        navigate("/login");
      }
    }

    setLoading(false);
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
          Create your NGO dashboard account
        </Text>

        <Text mt="md">
          Choose your role once. Future logins use this saved role automatically.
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
            Create Account
          </Title>

          <Text c="dimmed" mb="xl">
            Sign up with Google, then select your role
          </Text>

          <Stack component="form" onSubmit={createAccount}>
            {!googleUser && (
              <>
                <Divider label="Google Signup" labelPosition="center" />
                <Center>
                  <GoogleLogin
                    width={300}
                    theme="filled_black"
                    useOneTap={false}
                    onSuccess={handleGoogleSignup}
                  />
                </Center>
              </>
            )}

            {googleUser && (
              <>
                <Group>
                  <Avatar src={googleUser.avatar} radius="xl" />
                  <div>
                    <Text fw={600}>{googleUser.name}</Text>
                    <Text size="sm" c="dimmed">
                      {googleUser.email}
                    </Text>
                  </div>
                </Group>

                <Select
                  label="Select role"
                  data={[
                    { value: "field-worker", label: "Field Worker" },
                    { value: "admin", label: "Admin" },
                  ]}
                  value={role}
                  onChange={(value) => setRole(value || "field-worker")}
                  required
                />

                <Button type="submit" loading={loading}>
                  Create Account
                </Button>
              </>
            )}

            <Text size="sm" c="dimmed" ta="center">
              Already have an account?{" "}
              <Anchor component={Link} to="/login">
                Login
              </Anchor>
            </Text>
          </Stack>
        </Paper>
      </Container>
    </div>
  );
}
