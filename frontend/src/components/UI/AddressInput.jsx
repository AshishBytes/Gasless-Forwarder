export default function AddressInput({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium">{label}</label>
      <input
        type="text"
        className="mt-1 block w-full rounded-md border p-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}