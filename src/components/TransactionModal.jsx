// src/components/TransactionModal.jsx
import React, { useEffect, useState } from "react";
import {
  Modal,
  Input,
  InputNumber,
  Button,
  Checkbox,
  DatePicker,
  Select,
  Divider,
} from "antd";
import * as Icons from "lucide-react";
import axios from "../api/axiosInstance";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { FaBrain } from "react-icons/fa";

export default function TransactionModal({
  open,
  onClose,
  categories = [],
  onSuccess,
  initialData = null,
}) {
  const [loading, setLoading] = useState(false);

  const [categoryId, setCategoryId] = useState("");
  const [categoryType, setCategoryType] = useState("expense");

  const [amount, setAmount] = useState(null);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(dayjs());

  // ⭐ AI
  const [selectedAiCategory, setSelectedAiCategory] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);

  // ⭐ RECURRING (ADDED BACK)
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringType, setRecurringType] = useState("daily");
  const [monthDay, setMonthDay] = useState(null);
  const [isLastDayOfMonth, setIsLastDayOfMonth] = useState(false);

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;

    setSelectedAiCategory(null);
    setAiSuggestions([]);

    if (initialData) {
      setCategoryId(initialData.categoryId || "");
      setCategoryType(initialData.categoryType || "expense");
      setAmount(initialData.amount ?? null);
      setDescription(initialData.description || "");
      setDate(initialData.date ? dayjs(initialData.date) : dayjs());

      // recurring restored
      setIsRecurring(!!initialData.isRecurring);
      setRecurringType(initialData.recurringType || "daily");

      setMonthDay(
        Array.isArray(initialData.recurringMonthDays) &&
          initialData.recurringMonthDays.length
          ? initialData.recurringMonthDays[0]
          : null
      );
      setIsLastDayOfMonth(!!initialData.isLastDayOfMonth);
    } else {
      resetForm();
    }

    setErrors({});
  }, [open, initialData]);

  const resetForm = () => {
    setCategoryId("");
    setCategoryType("expense");
    setAmount(null);
    setDescription("");
    setDate(dayjs());

    // Recurring reset
    setIsRecurring(false);
    setRecurringType("daily");
    setMonthDay(null);
    setIsLastDayOfMonth(false);

    // AI reset
    setSelectedAiCategory(null);
    setAiSuggestions([]);

    setErrors({});
  };

  const getIcon = (name) => {
    if (!name) return Icons.Circle;
    const formatted = name.replace(/(^\w|-\w)/g, (c) =>
      c.replace("-", "").toUpperCase()
    );
    return Icons[formatted] || Icons.Circle;
  };

  const validateFields = () => {
    const e = {};

    if (!categoryId && !selectedAiCategory) e.categoryId = "Select a category.";

    if (!amount || Number(amount) <= 0) e.amount = "Enter valid amount.";

    if (!date) e.date = "Select a date.";

    // recurring validation
    if (isRecurring && recurringType === "monthly") {
      if (!isLastDayOfMonth && !monthDay)
        e.monthDay = "Select a date of month.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildPayload = () => {
    const payload = {
      amount: Number(amount),
      description,
      date: date.toISOString(),
      categoryType,
      isRecurring,
    };

    if (selectedAiCategory) {
      payload.aiCategory = selectedAiCategory;
    } else {
      payload.categoryId = categoryId;
    }

    // Recurring payload
    if (isRecurring) {
      payload.recurringType = recurringType;

      if (recurringType === "monthly") {
        payload.recurringMonthDays = isLastDayOfMonth ? [] : [Number(monthDay)];
        payload.isLastDayOfMonth = isLastDayOfMonth;
      }
    }

    return payload;
  };

  const fetchAiSuggestions = async () => {
    if (!description.trim()) {
      toast.error("Enter description first");
      return;
    }

    setAiLoading(true);
    setSelectedAiCategory(null);
    setAiSuggestions([]);

    try {
      const res = await axios.post("/ai/suggest", { description });

      if (res.data?.success) {
        setAiSuggestions(res.data.suggestions || []);
      } else {
        toast.error("AI error");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }

    setAiLoading(false);
  };

  const handleSelectAi = (s) => {
    setSelectedAiCategory({
      name: s.name,
      icon: s.icon,
      type: s.type,
    });

    setCategoryId("");
    setCategoryType(s.type);
  };

  const handleSave = async () => {
    setErrors({});
    if (!validateFields()) return;

    const payload = buildPayload();

    try {
      setLoading(true);

      let res;
      if (initialData?._id) {
        res = await axios.put(`/transactions/${initialData._id}`, payload);
      } else {
        res = await axios.post("/transactions", payload);
      }

      if (res.data?.success) {
        toast.success(
          initialData ? "Transaction updated" : "Transaction added"
        );
        onSuccess?.();
      } else toast.error(res.data?.message || "Failed");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }

    setLoading(false);
  };
  return (
    <Modal
      title={initialData ? "Edit Transaction" : "Add Transaction"}
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={540}
      destroyOnClose
    >
      {/* Type */}
      <div style={{ marginBottom: 10, display: "flex", gap: 8 }}>
        <Button
          type={categoryType === "expense" ? "primary" : "default"}
          onClick={() => setCategoryType("expense")}
        >
          Expense
        </Button>
        <Button
          type={categoryType === "income" ? "primary" : "default"}
          onClick={() => setCategoryType("income")}
        >
          Income
        </Button>
      </div>

      {/* AI Suggest */}
      <Button
        type="dashed"
        disabled={!description.trim()}
        loading={aiLoading}
        onClick={fetchAiSuggestions}
        style={{
          width: "100%",
          marginBottom: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <FaBrain size={16} />
        Ask AI
      </Button>

      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && (
        <div
          style={{
            border: "1px solid #eee",
            padding: 10,
            borderRadius: 8,
            marginBottom: 12,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            AI Suggestions:
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {aiSuggestions.map((s, i) => {
              const Icon = getIcon(s.icon);

              const active =
                selectedAiCategory && selectedAiCategory.name === s.name;

              return (
                <div
                  key={i}
                  onClick={() => handleSelectAi(s)}
                  style={{
                    cursor: "pointer",
                    padding: 10,
                    borderRadius: 10,
                    minWidth: 120,
                    textAlign: "center",
                    border: active
                      ? "2px solid #1677ff"
                      : "1px solid rgba(0,0,0,0.15)",
                    background: active ? "rgba(22,119,255,0.06)" : "#fafafa",
                  }}
                >
                  <Icon size={24} />
                  <div style={{ fontSize: 12, marginTop: 4 }}>{s.name}</div>
                  <div style={{ fontSize: 10, color: "#888", marginTop: 4 }}>
                    {Math.round(s.confidence * 100)}% match
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Grid */}
      <div
        style={{
          maxHeight: 180,
          overflowY: "auto",
          padding: 8,
          border: "1px solid #eee",
          borderRadius: 8,
          marginBottom: 6,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))",
            gap: 8,
          }}
        >
          {categories
            .filter((c) => c.type === categoryType)
            .map((c) => {
              const cid = c._id || c.id;
              const Icon = getIcon(c.icon);

              const active =
                !selectedAiCategory && String(cid) === String(categoryId);

              return (
                <div
                  key={cid}
                  onClick={() => {
                    setSelectedAiCategory(null);
                    setCategoryId(cid);
                  }}
                  style={{
                    cursor: "pointer",
                    textAlign: "center",
                    padding: 8,
                    borderRadius: 10,
                    border: active
                      ? "2px solid #1677ff"
                      : "1px solid rgba(0,0,0,0.08)",
                    background: active ? "rgba(22,119,255,0.06)" : "#fff",
                  }}
                >
                  <Icon size={24} />
                  <div style={{ fontSize: 12, marginTop: 6 }}>{c.name}</div>
                </div>
              );
            })}
        </div>
      </div>

      {errors.categoryId && (
        <div style={{ color: "red", marginBottom: 8, fontSize: 12 }}>
          {errors.categoryId}
        </div>
      )}

      {/* Amount */}
      <InputNumber
        style={{ width: "100%", marginBottom: 12 }}
        placeholder="Amount"
        value={amount}
        min={0.01}
        onChange={setAmount}
      />

      {errors.amount && (
        <div style={{ color: "red", fontSize: 12 }}>{errors.amount}</div>
      )}

      {/* Description */}
      <Input.TextArea
        rows={2}
        placeholder="Note (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        style={{ marginBottom: 12 }}
      />

      {/* Date */}
      <DatePicker
        style={{ width: "100%", marginBottom: 12 }}
        value={date}
        onChange={setDate}
        format="DD-MM-YYYY"
      />
      {errors.date && (
        <div style={{ color: "red", fontSize: 12 }}>{errors.date}</div>
      )}

      {/* Recurring */}
      <Checkbox
        checked={isRecurring}
        onChange={(e) => setIsRecurring(e.target.checked)}
        style={{ marginBottom: 12 }}
      >
        Recurring transaction
      </Checkbox>

      {isRecurring && (
        <>
          <Select
            style={{ width: "100%", marginBottom: 12 }}
            value={recurringType}
            onChange={(v) => {
              setRecurringType(v);
              setMonthDay(null);
              setIsLastDayOfMonth(false);
            }}
          >
            <Select.Option value="daily">Daily</Select.Option>
            <Select.Option value="monthly">Monthly</Select.Option>
          </Select>

          {recurringType === "monthly" && (
            <>
              <DatePicker
                picker="date"
                format="DD"
                placeholder="Select Day (1-31)"
                value={monthDay ? dayjs().date(monthDay) : null}
                onChange={(d) => setMonthDay(d?.date())}
                disabled={isLastDayOfMonth}
                style={{ width: "50%", marginBottom: 10 }}
              />

              <Button
                style={{ marginLeft: 10 }}
                onClick={() => {
                  setIsLastDayOfMonth((p) => !p);
                  if (!isLastDayOfMonth) setMonthDay(null);
                }}
              >
                {isLastDayOfMonth ? "Unset Month End" : "Use Month End"}
              </Button>

              {errors.monthDay && (
                <div style={{ color: "red", fontSize: 12 }}>
                  {errors.monthDay}
                </div>
              )}

              <div style={{ fontSize: 12, color: "#666" }}>
                If selected day doesn’t exist in a month, month-end is used.
              </div>
            </>
          )}
        </>
      )}

      <Divider />

      {/* Footer */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="primary" loading={loading} onClick={handleSave}>
          {initialData ? "Update" : "Add"}
        </Button>
      </div>
    </Modal>
  );
}
