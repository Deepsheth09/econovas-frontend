import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CircularProgress,
  Grid,
  Stack,
  TextField,
  Typography,
  Divider,
  Tabs,
  Tab,
  InputAdornment,
  IconButton,
  Alert,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import UploadIcon from "@mui/icons-material/Upload";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import SecurityIcon from "@mui/icons-material/Security";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import axios from "../api/axiosInstance";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

export default function Profile() {
  const { userData } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [originalProfile, setOriginalProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [isChanged, setIsChanged] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  // Password change states
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [changingPassword, setChangingPassword] = useState(false);

  const initials = (name) =>
    name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const fetchUser = async () => {
    try {
      const res = await axios.get("/user/me");
      const formatted = {
        name: res.data.name,
        email: res.data.email,
        preferredCurrency: res.data.preferredCurrency,
        createdAt: new Date(res.data.createdAt).toLocaleDateString(),
        avatar: res.data.avatar || null,
      };
      setProfile(formatted);
      setOriginalProfile(formatted);
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const handleChange = (key, value) => {
    const updated = { ...profile, [key]: value };
    setProfile(updated);
    const changed =
      updated.name !== originalProfile.name || avatarPreview !== null;
    setIsChanged(changed);
  };

  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
    setIsChanged(false);
    setAvatarPreview(null);
    setAvatarFile(null);
  };

  const handleSave = async () => {
    if (!isChanged) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", profile.name);
      if (avatarFile) formData.append("avatar", avatarFile);

      await axios.put("/user/update-profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Profile updated successfully!");
      setOriginalProfile(profile);
      setAvatarPreview(null);
      setAvatarFile(null);
      setEditing(false);
      setIsChanged(false);
      fetchUser();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const validatePassword = () => {
    const errors = {};

    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required";
    }

    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    }

    if (!passwordData.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordChange = async () => {
    if (!validatePassword()) return;

    setChangingPassword(true);
    try {
      await axios.put("/user/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success("Password changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordErrors({});
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setChangingPassword(false);
    }
  };

  const handlePasswordInput = (field, value) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }));
    if (passwordErrors[field]) {
      setPasswordErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  if (loading)
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", p: 3 }}>
      {/* <Typography variant="h4" fontWeight="bold" gutterBottom>
        Settings
      </Typography> */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Manage your account profile and security settings
      </Typography>

      <Card elevation={0} sx={{ border: "1px solid", borderColor: "divider" }}>
        <Tabs
          value={activeTab}
          onChange={(e, val) => setActiveTab(val)}
          sx={{ borderBottom: 1, borderColor: "divider", px: 2 }}
        >
          <Tab icon={<PersonIcon />} label="Profile" iconPosition="start" />
          <Tab icon={<SecurityIcon />} label="Security" iconPosition="start" />
        </Tabs>

        <Box sx={{ p: 4 }}>
          {/* PROFILE TAB */}
          {activeTab === 0 && (
            <Grid container spacing={4}>
              {/* LEFT: Avatar */}
              <Grid item xs={12} md={4}>
                <Stack alignItems="center" spacing={2}>
                  <Avatar
                    src={
                      avatarPreview || `http://localhost:5656${profile.avatar}`
                    }
                    sx={{
                      width: 120,
                      height: 120,
                      fontSize: "2.5rem",
                      bgcolor: "primary.main",
                      border: "4px solid",
                      borderColor: "background.paper",
                      boxShadow: 2,
                    }}
                  >
                    {!profile.avatar &&
                      !avatarPreview &&
                      initials(profile.name)}
                  </Avatar>

                  {editing && (
                    <Button
                      variant="outlined"
                      startIcon={<UploadIcon />}
                      component="label"
                      size="small"
                    >
                      Change Photo
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          setAvatarFile(file);
                          setAvatarPreview(URL.createObjectURL(file));
                          setIsChanged(true);
                        }}
                      />
                    </Button>
                  )}
                </Stack>
              </Grid>

              {/* RIGHT: Fields */}
              <Grid item xs={12} md={8}>
                <Stack spacing={3}>
                  <Box>
                    <Typography
                      variant="overline"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      Personal Information
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <TextField
                      fullWidth
                      label="Full Name"
                      value={profile.name}
                      disabled={!editing}
                      onChange={(e) => handleChange("name", e.target.value)}
                      sx={{ mb: 2 }}
                    />

                    <TextField
                      fullWidth
                      label="Email Address"
                      value={profile.email}
                      disabled
                      helperText="Email cannot be changed"
                      sx={{ mb: 2 }}
                    />

                    <TextField
                      fullWidth
                      label="Preferred Currency"
                      value={profile.preferredCurrency}
                      disabled
                    />
                  </Box>

                  <Box>
                    <Typography
                      variant="overline"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      Account Details
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <TextField
                      fullWidth
                      label="Member Since"
                      value={profile.createdAt}
                      disabled
                    />
                  </Box>

                  {/* ACTIONS */}
                  <Stack direction="row" spacing={2} justifyContent="flex-end">
                    {!editing ? (
                      <Button
                        variant="contained"
                        startIcon={<EditIcon />}
                        size="large"
                        onClick={() => setEditing(true)}
                      >
                        Edit Profile
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="outlined"
                          startIcon={<CloseIcon />}
                          size="large"
                          onClick={handleCancel}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="contained"
                          startIcon={
                            saving ? (
                              <CircularProgress size={20} />
                            ) : (
                              <SaveIcon />
                            )
                          }
                          size="large"
                          disabled={!isChanged || saving}
                          onClick={handleSave}
                        >
                          {saving ? "Saving..." : "Save Changes"}
                        </Button>
                      </>
                    )}
                  </Stack>
                </Stack>
              </Grid>
            </Grid>
          )}

          {/* SECURITY TAB */}
          {activeTab === 1 && (
            <Box sx={{ maxWidth: 600 }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Change Password
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Ensure your account is using a strong password to stay secure
              </Typography>

              <Alert severity="info" sx={{ mb: 3 }}>
                Password must be at least 8 characters long
              </Alert>

              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="Current Password"
                  type={showPasswords.current ? "text" : "password"}
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    handlePasswordInput("currentPassword", e.target.value)
                  }
                  error={!!passwordErrors.currentPassword}
                  helperText={passwordErrors.currentPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowPasswords((prev) => ({
                              ...prev,
                              current: !prev.current,
                            }))
                          }
                          edge="end"
                        >
                          {showPasswords.current ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="New Password"
                  type={showPasswords.new ? "text" : "password"}
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    handlePasswordInput("newPassword", e.target.value)
                  }
                  error={!!passwordErrors.newPassword}
                  helperText={passwordErrors.newPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowPasswords((prev) => ({
                              ...prev,
                              new: !prev.new,
                            }))
                          }
                          edge="end"
                        >
                          {showPasswords.new ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label="Confirm New Password"
                  type={showPasswords.confirm ? "text" : "password"}
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    handlePasswordInput("confirmPassword", e.target.value)
                  }
                  error={!!passwordErrors.confirmPassword}
                  helperText={passwordErrors.confirmPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            setShowPasswords((prev) => ({
                              ...prev,
                              confirm: !prev.confirm,
                            }))
                          }
                          edge="end"
                        >
                          {showPasswords.confirm ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    variant="contained"
                    startIcon={
                      changingPassword ? (
                        <CircularProgress size={20} />
                      ) : (
                        <LockIcon />
                      )
                    }
                    size="large"
                    onClick={handlePasswordChange}
                    disabled={changingPassword}
                  >
                    {changingPassword ? "Updating..." : "Update Password"}
                  </Button>
                </Box>
              </Stack>
            </Box>
          )}
        </Box>
      </Card>
    </Box>
  );
}
