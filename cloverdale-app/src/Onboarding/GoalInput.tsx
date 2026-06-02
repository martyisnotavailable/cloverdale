import Input from '../Components/Input';

function GoalInput({ label, value, onChange }: { label: string; value: number; onChange: (v: string) => void }) {
  return <Input label={label} value={String(value)} onChangeText={onChange} keyboardType="number-pad" />;
}

export default GoalInput;