
import { ISOStandard, StandardSpecificFields } from "@/types/multi-standard";
import { ISO9001Fields } from "./specific-fields/ISO9001Fields";
import { ISO14001Fields } from "./specific-fields/ISO14001Fields";
import { ISO45001Fields } from "./specific-fields/ISO45001Fields";

interface SpecificFieldsFormProps {
  standards: ISOStandard[];
  values: StandardSpecificFields;
  onChange: (fields: StandardSpecificFields) => void;
  disabled?: boolean;
}

export function SpecificFieldsForm({
  standards,
  values,
  onChange,
  disabled = false,
}: SpecificFieldsFormProps) {
  return (
    <div className="space-y-6">
      {standards.includes('ISO_9001') && (
        <ISO9001Fields
          values={values}
          onChange={onChange}
          disabled={disabled}
        />
      )}

      {standards.includes('ISO_14001') && (
        <ISO14001Fields
          values={values}
          onChange={onChange}
          disabled={disabled}
        />
      )}

      {standards.includes('ISO_45001') && (
        <ISO45001Fields
          values={values}
          onChange={onChange}
          disabled={disabled}
        />
      )}
    </div>
  );
}
