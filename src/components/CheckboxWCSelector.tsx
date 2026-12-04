'use client';

import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';

export interface CheckboxOption {
  id: number;
  label: string;
}

interface CheckboxRowProps {
  options: CheckboxOption[];
  selectedIds: number[];
  onChange: (updatedIds: number[]) => void;
}

export default function CheckboxWCForm({
  options,
  selectedIds,
  onChange,
}: CheckboxRowProps) {
  const handleToggle = (id: number) => {
    const updated = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];

    onChange(updated);
  };

  return (
    <Row>
      {options.map((option) => (
        <Col key={option.id} md="auto">
          <Form.Check
            type="checkbox"
            id={`row-option-${option.id}`}
            label={option.label}
            checked={selectedIds.includes(option.id)}
            onChange={() => handleToggle(option.id)}
          />
        </Col>
      ))}
    </Row>
  );
}
