import {
  Box,
  Burger,
  Button,
  Divider,
  Drawer,
  Group,
  ScrollArea,
  Text,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconLogin } from '@tabler/icons-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { removeUser } from '../../redux/slices/User';
import classes from './HeaderMegaMenu.module.css';

export function HeaderMegaMenu() {
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const role = localStorage.getItem("ngoRole");
  const isLoggedIn = Boolean(role);
  const homePath = role === "admin" ? "/admin?tab=dashboard" : "/field-worker?tab=form";

  const navLinks =
    role === 'admin'
      ? [
          { to: '/admin?tab=dashboard', label: 'Dashboard' },
          { to: '/admin?tab=analytics', label: 'Analytics' },
        ]
      : [
          { to: '/field-worker?tab=form', label: 'Data Form' },
          { to: '/field-worker?tab=records', label: 'Submitted Records' },
        ];

  const logout = () => {
    localStorage.removeItem("ngoRole");
    dispatch(removeUser());
    closeDrawer();
    navigate("/login");
  };

  const currentPath = `${location.pathname}${location.search}`;

  const navItems = navLinks.map((link) => {
    const isActive =
      currentPath === link.to ||
          (link.to === "/admin?tab=dashboard" && location.pathname === "/admin" && !location.search) ||
          (link.to === "/field-worker?tab=form" && location.pathname === "/field-worker" && !location.search);

    return (
    <Link
      key={`${link.to}-${currentPath}`}
      to={link.to}
      className={`${classes.link} ${isActive ? classes.activeLink : ''}`}
      onClick={closeDrawer}
    >
      {link.label}
    </Link>
    );
  });

  return (
    <Box pb={0}>
      <header className={classes.header}>
        <Group justify="space-between" h="100%">
          <Text component={Link} to={isLoggedIn ? homePath : "/login"} className={classes.logo}>
            DataBridge
          </Text>

          <Group h="100%" gap={0} visibleFrom="sm">
            {isLoggedIn && navItems}
          </Group>

          <Group visibleFrom="sm">
            {isLoggedIn ? (
              <Button variant="default" onClick={logout}>
                Logout
              </Button>
            ) : (
              <Button
                variant="default"
                component={Link}
                to="/login"
                leftSection={<IconLogin />}
              >
                Log in
              </Button>
            )}
          </Group>

          <Burger opened={drawerOpened} onClick={toggleDrawer} hiddenFrom="sm" />
        </Group>
      </header>

      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        size="100%"
        padding="md"
        title="Navigation"
        hiddenFrom="sm"
        zIndex={1000000}
      >
        <ScrollArea h="calc(100vh - 80px)" mx="-md">
          <Divider my="sm" />
          {isLoggedIn && (
            <Box className={classes.drawerLinks}>
              {navItems}
            </Box>
          )}
          <Divider my="sm" />
          <Group justify="center" grow pb="xl" px="md">
            {isLoggedIn ? (
              <Button fullWidth onClick={logout}>
                Logout
              </Button>
            ) : (
              <Button component={Link} to="/login" fullWidth onClick={closeDrawer}>
                Login
              </Button>
            )}
          </Group>
        </ScrollArea>
      </Drawer>
    </Box>
  );
}
