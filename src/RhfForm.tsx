import Autocomplete from "./autocomplete/Autocomplete";
import { PROGRAMMING_LANGUAGES } from "./data/programmingLanguages";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import "./RhfForm.css";

type FormValues = {
  label: string;
};

export default function RhfForm() {
  const [submitted, hasSubmitted] = useState("");
  const {
    control,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: { label: "" },
    mode: "onBlur",
    reValidateMode: "onChange",
  });
  const onSubmit = (data: FormValues) => {
    hasSubmitted("Submitted:" + data.label);
    reset();
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit(onSubmit)}>
        {submitted && <p>{submitted}</p>}
        <button type="submit">Try It!</button>
        <Controller
          name="label"
          control={control}
          rules={{ required: "Programming Language is required" }}
          render={({ field }) => (
            <Autocomplete
              {...field}
              options={PROGRAMMING_LANGUAGES}
              label="Autocomplete"
              onChange={(v) => {
                field.onChange(v ?? "");
                clearErrors("label");
              }}
              error={errors.label?.message}
            />
          )}
        />
      </form>
    </div>
  );
}
