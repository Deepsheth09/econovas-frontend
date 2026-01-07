import React from "react";
import { Modal, Popconfirm } from "antd";
import dayjs from "dayjs";
import * as Icons from "lucide-react";

// universal icon resolver (works with bank-note, bus-front, wallet, etc.)
const getIcon = (iconName) => {
  if (!iconName) return Icons.Circle;

  const lower = iconName.toLowerCase();

  const match = Object.keys(Icons).find(
    (key) =>
      key.toLowerCase() === lower ||
      key.toLowerCase() === lower.replace(/-/g, "")
  );

  return Icons[match] || Icons.Circle;
};

export default function TransactionViewModal({
  open,
  onClose,
  data,
  category,
  onEdit,
  onDelete,
}) {
  if (!data) return null;

  const Icon = getIcon(data.category?.icon);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={480}
      title={
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              background: "#0e3457ff",
              padding: "5px",
              display: "flex",
              alignItemsL: "center",
              justifyContent: "center",
              borderRadius: "50%",
            }}
          >
            <Icon size={20} style={{ color: "white" }} />
          </div>
          <span style={{ fontSize: 18, fontWeight: 600 }}>
            {data.category?.name || "Transaction"}
          </span>
        </div>
      }
    >
      {/* TYPE */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: "#777" }}>Type</div>
        <div style={{ fontWeight: 600 }}>
          {data.categoryType === "expense" ? "Expense" : "Income"}
        </div>
      </div>

      {/* AMOUNT */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: "#777" }}>Amount</div>
        <div
          style={{
            fontWeight: 700,
            color: data.categoryType === "expense" ? "#d32f2f" : "#2e7d32",
            fontSize: 18,
          }}
        >
          {data.categoryType === "expense" ? "-" : "+"}
          {data.amount} {data.currency}
        </div>
      </div>

      {/* DATE */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: "#777" }}>Date</div>
        <div style={{ fontWeight: 600 }}>
          {dayjs(data.date).format("DD MMM YYYY")}
        </div>
        {/* <div style={{ fontSize: 12, color: "#aaa" }}>
          Added: {dayjs(data.createdAt).format("DD MMM YYYY")}
        </div> */}
      </div>

      {/* DESCRIPTION */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: "#777" }}>Note</div>
        <div style={{ fontWeight: 600 }}>{data.description || "—"}</div>
      </div>

      {/* RECURRING */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: "#777" }}>Recurring</div>
        <div style={{ fontWeight: 600 }}>{data.isRecurring ? "Yes" : "No"}</div>
      </div>

      {/* RECURRING DETAILS */}
      {data.isRecurring && (
        <>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 13, color: "#777" }}>Recurring Type</div>
            <div style={{ fontWeight: 600 }}>{data.recurringType}</div>
          </div>

          {data.recurringType === "monthly" && (
            <>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 13, color: "#777" }}>Month Days</div>
                <div style={{ fontWeight: 600 }}>
                  {data.recurringMonthDays?.length
                    ? data.recurringMonthDays.join(", ")
                    : "—"}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 13, color: "#777" }}>
                  Last Day of Month
                </div>
                <div style={{ fontWeight: 600 }}>
                  {data.isLastDayOfMonth ? "Yes" : "No"}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* FOOTER BUTTONS */}
      <div
        style={{
          marginTop: 25,
          display: "flex",
          justifyContent: "flex-end",
          gap: 12,
        }}
      >
        {/* <button
          onClick={onEdit}
          style={{
            padding: "6px 18px",
            borderRadius: 6,
            border: "1px solid #1677ff",
            background: "#fff",
            color: "#1677ff",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          Edit
        </button> */}

        <Popconfirm
          title="Are you sure to delete?"
          onConfirm={onDelete}
          okText="Yes"
          cancelText="No"
        >
          <button
            style={{
              padding: "6px 18px",
              borderRadius: 6,
              border: "1px solid #d32f2f",
              background: "#d32f2f",
              color: "#fff",
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Delete
          </button>
        </Popconfirm>
      </div>
    </Modal>
  );
}
