import React from 'react';

const AddressInput = ({ value, onChange, placeholder = "Enter address" }) => {
  return (
    <input
      type="text"
      className="border rounded p-2 w-full"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
};

export default AddressInput;
