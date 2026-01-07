import React, { useState } from "react";
import { Card } from "react-bootstrap";
import { Select, Modal, Button, Typography } from "antd";
import { currencies } from "../constants/currencies";
import axios from "../api/axiosInstance";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../features/authSlice";
import { toast } from "react-toastify";

const { Title, Text } = Typography;

const CurrencySettings = () => {
  const dispatch = useDispatch();
  const { userData, accessToken, refreshToken } = useSelector((s) => s.auth);

  // ------------------ NEW LOGIC ------------------
  const [originalCurrency, setOriginalCurrency] = useState(
    userData?.preferredCurrency || "INR"
  );
  // ------------------------------------------------

  const [selected, setSelected] = useState(
    userData?.preferredCurrency || "INR"
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const onSelectCurrency = (value) => {
    if (value !== selected) {
      setSelected(value);
      setConfirmOpen(true);
    }
  };

  const onConfirmChange = async () => {
    setSaving(true);

    try {
      const res = await axios.put("/user/update-currency", {
        preferredCurrency: selected,
      });

      toast.success("Currency updated successfully!");

      // Update redux
      dispatch(
        login({
          userData: { ...userData, preferredCurrency: selected },
          accessToken,
          refreshToken,
        })
      );

      // ------------------ NEW LOGIC ------------------
      setOriginalCurrency(selected); // update base currency after save
      // ------------------------------------------------

      setConfirmOpen(false);
    } catch (error) {
      toast.error("Failed to update currency");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4">
      <Title level={4}>Default Currency</Title>
      <Text type="secondary">
        Choose how amounts are displayed across the Econova app.
      </Text>

      <div style={{ marginTop: 20, maxWidth: 400 }}>
        <Select
          showSearch
          size="large"
          style={{ width: "100%" }}
          placeholder="Select your default currency"
          optionFilterProp="label"
          value={selected}
          onChange={onSelectCurrency}
          options={currencies.map((c) => ({
            value: c.code,
            label: `${c.code} — ${c.symbol} ${c.name}`,
          }))}
        />
      </div>

      <Modal
        open={confirmOpen}
        title="Confirm Currency Change"
        onCancel={() => {
          // ------------------ NEW LOGIC ------------------
          setSelected(originalCurrency); // REVERT to backend currency
          // ------------------------------------------------
          setConfirmOpen(false);
        }}
        onOk={onConfirmChange}
        okButtonProps={{ loading: saving }}
        okText="Confirm"
        cancelText="Cancel"
      >
        <Text>
          You are changing your default currency to{" "}
          <b>
            {currencies.find((c) => c.code === selected)?.symbol} {selected}
          </b>
          .
        </Text>
        <br />
        <br />
        <Text type="secondary">
          When you change the default currency, <b>historical</b> data will not
          get converted based on any exchange rates!
        </Text>
        {/* <br />
        <Text type="secondary">
          This change affects how amounts are <b>displayed</b> but does not
          modify existing stored values in your account.
        </Text> */}
      </Modal>
    </div>
  );
};

export default CurrencySettings;
