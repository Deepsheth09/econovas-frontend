import React, { useEffect, useState } from "react";
import {
  Button,
  Modal,
  Form,
  InputNumber,
  DatePicker,
  Empty,
  Popconfirm,
  Input,
  Spin,
} from "antd";
import dayjs from "dayjs";
import axios from "../api/axiosInstance";
import * as Icons from "lucide-react";
import { useSelector } from "react-redux";
import { currencies } from "../constants/currencies";
import { toast } from "react-toastify";

export default function SavingsGoalPage() {
  const [goals, setGoals] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const { userData } = useSelector((state) => state.auth);
  const userCurrency = userData?.preferredCurrency || "INR";

  const currencySymbol =
    currencies.find((c) => c.code === userCurrency)?.symbol || "₹";

  // ----------- API -----------

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/savings/history");

      const all = res.data.goals || [];
      const now = dayjs();

      // Only current or future goals shown
      const active = all.filter((g) =>
        dayjs(g.month).endOf("month").isAfter(now)
      );

      setGoals(active);
    } catch (err) {
      toast.error("Failed to load saving goals");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // ----------- FORM -----------

  const disabledPastMonths = (date) => {
    return date < dayjs().startOf("month");
  };

  const openAddModal = () => {
    setIsEdit(false);
    form.resetFields();
    setOpenModal(true);
  };

  const openEditModal = (goal) => {
    setIsEdit(true);
    setCurrentId(goal._id);
    form.setFieldsValue({
      targetAmount: goal.targetAmount,
      label: goal.label,
      month: dayjs(goal.month),
    });
    setOpenModal(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    const month = dayjs(values.month).format("YYYY-MM");

    try {
      await axios.post("/savings", {
        targetAmount: values.targetAmount,
        label: values.label,
        month,
      });

      toast.success(isEdit ? "Goal updated" : "Goal created");
      setOpenModal(false);
      fetchGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save goal");
    }
  };

  const deleteGoal = async (id) => {
    try {
      await axios.delete(`/savings/${id}`);
      toast.success("Goal deleted");
      fetchGoals();
    } catch {
      toast.error("Failed to delete");
    }
  };

  // ----------- UI -----------

  const renderGoalCard = (g) => {
    return (
      <div
        key={g._id}
        style={{
          background: "#fff",
          borderRadius: 14,
          padding: 18,
          marginBottom: 16,
          border: "1px solid #e9e9e9",
          boxShadow: "0 3px 10px rgba(0,0,0,0.05)",
          position: "relative",
        }}
      >
        {/* ACTION BUTTONS */}
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            display: "flex",
            gap: 8,
          }}
        >
          <Button
            size="small"
            icon={<Icons.Pencil size={15} />}
            onClick={() => openEditModal(g)}
          />

          <Popconfirm
            title="Delete goal?"
            okText="Delete"
            cancelText="Cancel"
            onConfirm={() => deleteGoal(g._id)}
          >
            <Button size="small" danger icon={<Icons.Trash size={15} />} />
          </Popconfirm>
        </div>

        <h3 style={{ margin: 0 }}>{g.label || "Your Savings Goal"}</h3>
        <br />
        <div style={{ opacity: 0.7 }}>Month - {g.month}</div>

        <div style={{ marginTop: 12, fontSize: 16 }}>
          <b>Target:</b> {currencySymbol}
          {g.targetAmount}
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: "95%", margin: "auto", padding: 20 }}>
      <h2 style={{ marginBottom: 20 }}>Savings Goal</h2>

      <Button type="primary" onClick={openAddModal}>
        Add Goal
      </Button>

      {/* Current/Future Goals */}
      <div style={{ marginTop: 30 }}>
        {loading ? (
          <Spin />
        ) : goals.length === 0 ? (
          <Empty description="No active goals" />
        ) : (
          goals.map((g) => renderGoalCard(g))
        )}
      </div>

      {/* Modal */}
      <Modal
        title={isEdit ? "Edit Savings Goal" : "Set Savings Goal"}
        open={openModal}
        onCancel={() => setOpenModal(false)}
        onOk={handleSave}
        okText={isEdit ? "Save Changes" : "Set Goal"}
      >
        <Form layout="vertical" form={form}>
          <Form.Item
            label="Target Amount"
            name="targetAmount"
            rules={[{ required: true }]}
          >
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="Month" name="month" rules={[{ required: true }]}>
            <DatePicker
              picker="month"
              disabledDate={disabledPastMonths}
              style={{ width: "100%" }}
            />
          </Form.Item>

          <Form.Item label="Label" name="label">
            <Input placeholder="e.g New Laptop (optional)" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
