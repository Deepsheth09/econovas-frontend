import React, { useState } from "react";
import { Modal, Input, Select, Button } from "antd";
import { useDispatch } from "react-redux";
import { addCategory } from "../features/categorySlice";
import IconPicker from "./IconPicker";

export default function AddCategoryModal({ open, onClose }) {
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [type, setType] = useState("expense");
  const [icon, setIcon] = useState("Circle");
  const [error, setError] = useState(""); // 🔥 added

  const save = () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setError("");
    dispatch(addCategory({ name, type, icon }));
    onClose();
    setName("");
    setIcon("Circle");
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      onOk={save}
      okText="Add"
      title="Add Category"
    >
      <div style={{ marginBottom: 10 }}>
        <label>Name</label>
        <Input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(""); // clear error on typing
          }}
          status={error ? "error" : ""}
        />
        {error && (
          <div style={{ color: "red", fontSize: 12, marginTop: 4 }}>
            {error}
          </div>
        )}
      </div>

      <div style={{ marginBottom: 10 }}>
        <label>Type</label>
        <Select
          value={type}
          style={{ width: "100%" }}
          onChange={(v) => setType(v)}
          options={[
            { value: "income", label: "Income" },
            { value: "expense", label: "Expense" },
          ]}
        />
      </div>

      <div style={{ marginBottom: 10 }}>
        <label>Select Icon</label>
        <IconPicker value={icon} onSelect={(i) => setIcon(i)} />
      </div>
    </Modal>
  );
}
