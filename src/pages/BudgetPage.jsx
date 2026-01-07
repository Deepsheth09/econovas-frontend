// src/pages/BudgetPage.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  Button,
  Progress,
  Modal,
  Form,
  InputNumber,
  Select,
  Radio,
  Empty,
  message,
  Col,
  Row,
  Dropdown,
  Popconfirm,
  Card,
  Typography,
  Spin,
} from "antd";
import dayjs from "dayjs";
import axios from "../api/axiosInstance";
import * as Icons from "lucide-react";
import { BsFilter } from "react-icons/bs";
import { useSelector } from "react-redux";
import { currencies } from "../constants/currencies";

const { Title, Text } = Typography;

const monthFormat = "YYYY-MM";

// ---------- ICON HANDLING ----------
const getIcon = (name) => {
  if (!name) return Icons.Circle;
  if (Icons[name]) return Icons[name];

  const formatted = name
    .toLowerCase()
    .replace(/[-_\s]+(.)/g, (_, c) => c.toUpperCase())
    .replace(/^(.)/, (c) => c.toUpperCase());

  return Icons[formatted] || Icons.Circle;
};

// ---------- CARD COLORS ----------
const colors = [
  "#FFE7BA",
  "#FFD6E7",
  "#E0F7FA",
  "#E8EAF6",
  "#F3E5F5",
  "#FFF9C4",
  "#D1C4E9",
  "#C8E6C9",
  "#FFECB3",
  "#B3E5FC",
];
const randomColor = () => colors[Math.floor(Math.random() * colors.length)];

export default function BudgetPage() {
  const [month, setMonth] = useState(dayjs());
  const [loading, setLoading] = useState(false);
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState("active");
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();

  const [editMode, setEditMode] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const [showDurationConfirm, setShowDurationConfirm] = useState(false);
  const [pendingValues, setPendingValues] = useState(null);

  const colorMap = useRef({});
  const getColor = (id) => (colorMap.current[id] ??= randomColor());

  // ---------------- FETCH DATA ----------------
  const fetchBudgets = async () => {
    try {
      setLoading(true);

      let url = `/budgets/summary?view=${filter}`;
      if (filter !== "deleted") {
        url += `&month=${month.format(monthFormat)}`;
      }

      const res = await axios.get(url);
      setBudgets(res.data.budgets || []);
    } catch (err) {
      message.error("Failed to fetch budgets");
    }
    setLoading(false);
  };

  const { userData } = useSelector((state) => state.auth);
  const userCurrency = userData?.preferredCurrency || "INR";

  const currencySymbol =
    currencies.find((c) => c.code === userCurrency)?.symbol || "₹";

  const fetchCategories = async () => {
    const res = await axios.get("/categories");
    setCategories(res.data.categories.filter((c) => c.type === "expense"));
  };

  useEffect(() => {
    fetchBudgets();
    fetchCategories();
  }, [month, filter]);

  // ---------------- SAVE ----------------
  const handleSave = async () => {
    const values = await form.validateFields();

    if (
      editMode &&
      editingBudget &&
      editingBudget.duration === "1-month" &&
      values.duration === "1-week"
    ) {
      setPendingValues(values);
      setShowDurationConfirm(true);
      return;
    }

    await finalizeSave(values);
  };

  const finalizeSave = async (values) => {
    if (editMode && editingBudget?._id) {
      await axios.put(`/budgets/${editingBudget._id}`, values);
      message.success("Budget updated");
    } else {
      await axios.post("/budgets", values);
      message.success("Budget created");
    }

    form.resetFields();
    setOpen(false);
    setEditMode(false);
    setEditingBudget(null);
    setPendingValues(null);
    fetchBudgets();
  };

  // ---------------- DELETE ----------------
  const deleteBudget = async (id) => {
    await axios.delete(`/budgets/${id}`);
    message.success("Budget archived");
    fetchBudgets();
  };

  const filterItems = [
    { key: "active", label: "Active Budgets" },
    { key: "previous", label: "Previous Budgets" },
    { key: "deleted", label: "Deleted Budgets" },
  ];

  // ---------------- OPTIONS ----------------
  const categoryOptions = categories.map((c) => {
    const IconTag = getIcon(c.icon);
    const bg = getColor(c.id);

    return {
      value: c.id,
      searchText: `${c.name} ${c.icon}`.toLowerCase(),
      label: (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: bg,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <IconTag size={14} />
          </div>
          {c.name}
        </div>
      ),
    };
  });

  // ---------------- CARD UI ----------------
  const renderBudgetCard = (b) => {
    const category = categories.find(
      (c) => c._id === b.categoryId || c.id === b.categoryId
    );

    const IconTag = getIcon(category?.icon);
    const bg = getColor(b.categoryId);

    return (
      <Card
        key={b._id}
        className="mb-3"
        style={{
          borderRadius: 14,
          opacity: filter === "deleted" ? 0.5 : 1,
        }}
      >
        {/* Actions */}
        <div
          style={{
            position: "absolute",
            right: 16,
            top: 16,
            display: "flex",
            gap: 8,
          }}
        >
          {filter !== "deleted" && (
            <>
              <Button
                size="small"
                icon={<Icons.Edit size={14} />}
                onClick={() => {
                  setEditMode(true);
                  setEditingBudget(b);
                  form.setFieldsValue({
                    amount: b.amount,
                    categoryId: b.categoryId,
                    duration: b.duration,
                  });
                  setOpen(true);
                }}
              />
              <Popconfirm
                title="Delete Budget?"
                okText="Delete"
                cancelText="Cancel"
                onConfirm={() => deleteBudget(b._id)}
              >
                <Button size="small" danger icon={<Icons.Trash size={14} />} />
              </Popconfirm>
            </>
          )}
        </div>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: bg,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <IconTag size={28} />
          </div>

          <div>
            <Title level={5} style={{ margin: 0 }}>
              {category?.name || "Unnamed"}
            </Title>

            <Text type="secondary">
              {b.duration === "1-week" && b.startDate && b.endDate && (
                <>
                  {dayjs(b.startDate).format("DD MMM")} →{" "}
                  {dayjs(b.endDate).format("DD MMM")}
                </>
              )}

              {b.duration === "1-month" && b.month && (
                <>
                  {dayjs(b.month, "YYYY-MM").startOf("month").format("DD MMM")}{" "}
                  → {dayjs(b.month, "YYYY-MM").endOf("month").format("DD MMM")}
                </>
              )}
            </Text>
          </div>
        </div>

        {/* Progress */}
        <div style={{ marginTop: 16 }}>
          <Progress
            percent={b.usedPercent}
            status={b.remaining < 0 ? "exception" : "active"}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 6,
            }}
          >
            <Text>
              {currencySymbol}
              {b.spent}
            </Text>
            <Text>
              {currencySymbol}
              {b.budget}
            </Text>
          </div>

          <Text type="secondary">
            Remaining: {currencySymbol}
            {b.remaining}
          </Text>
        </div>
      </Card>
    );
  };

  return (
    <div style={{ maxWidth: 1100, margin: "auto", padding: 24 }}>
      <Title level={3}>Budgets</Title>
      <Text type="secondary">Set and track your spending limits</Text>

      {/* Controls */}
      <Card className="mt-3 mb-4">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <Dropdown
            menu={{ items: filterItems, onClick: (e) => setFilter(e.key) }}
          >
            <Button icon={<BsFilter />} />
          </Dropdown>

          <Button
            type="primary"
            onClick={() => {
              form.resetFields();
              setEditMode(false);
              setEditingBudget(null);
              setOpen(true);
            }}
            disabled={filter !== "active"}
          >
            + Set Budget
          </Button>
        </div>
      </Card>

      {/* List */}
      {loading && (
        <Spin size="large" style={{ display: "block", margin: "30px auto" }} />
      )}
      {!loading && budgets.length === 0 && (
        <Empty description="No budgets found" />
      )}

      {budgets.map(renderBudgetCard)}

      {/* MODAL */}
      <Modal
        title={editMode ? "Edit Budget" : "Set Budget"}
        open={open}
        onCancel={() => {
          setOpen(false);
          setEditMode(false);
          setEditingBudget(null);
        }}
        onOk={handleSave}
        okText={editMode ? "Update" : "Set"}
      >
        <Form layout="vertical" form={form}>
          <Form.Item label="Amount" name="amount" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label="Category"
                name="categoryId"
                rules={[{ required: true }]}
              >
                <Select
                  showSearch
                  placeholder="Select category"
                  filterOption={(input, option) =>
                    option.searchText.includes(input.toLowerCase())
                  }
                  options={categoryOptions}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                label="Duration"
                name="duration"
                rules={[{ required: true }]}
              >
                <Radio.Group>
                  <Radio.Button value="1-month">Monthly</Radio.Button>
                  <Radio.Button value="1-week">Weekly</Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* DURATION CONFIRMATION MODAL */}
      <Modal
        open={showDurationConfirm}
        title="Confirm Duration Change"
        onCancel={() => setShowDurationConfirm(false)}
        onOk={async () => {
          setShowDurationConfirm(false);
          await finalizeSave(pendingValues);
        }}
        okText="Confirm"
        cancelText="Cancel"
      >
        <p>
          If you change this budget to weekly, it will start <b>today</b> and
          apply for the next <b>7 days</b>.
        </p>
        <p>Do you want to continue?</p>
      </Modal>
    </div>
  );
}
